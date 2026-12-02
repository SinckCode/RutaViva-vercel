"use strict";

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const routerApi = require("./routes");
const AppError = require("./utils/appError");

const {
    notFoundHandler,
    logErrors,
    errorHandler
} = require("./middlewares/error.handler");

const { ensureDatabaseConnection } = require("./middlewares/database.middleware");

const app = express();

/* Origenes permitidos para el frontend, declarados en el .env.
   En produccion aquí va el dominio público del frontend; si la lista viene
   vacía se permite todo, lo cual solo es aceptable en desarrollo. */
const allowedOrigins = (process.env.FRONTEND_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

/* ¿La petición viene del mismo sitio que la atiende?

   El navegador manda la cabecera Origin en TODA petición cuyo método no sea
   GET ni HEAD, aunque sea del mismo origen. En el servidor propio eso daba
   igual, porque el frontend y la API viven en dominios distintos y la lista
   blanca tenia que autorizar de verdad. En Vercel comparten dominio, y sin
   esta comprobación pasaba algo desconcertante: /api/health funcionaba y el
   login no. El primero es un GET y viaja sin Origin; el segundo es un POST,
   llegaba con Origin y la lista blanca lo rechazaba con un 403 contra el
   propio sitio que servia la pagina.

   Una petición del mismo origen no es lo que CORS vigila: la lista blanca
   existe para decidir que OTROS sitios pueden llamar a la API. Así que se
   acepta siempre, comparando el Origin con el host al que llego la petición.

   Ninguna de las dos cabeceras se puede falsificar desde JavaScript en el
   navegador —las dos estan en la lista de cabeceras prohibidas—, y un
   cliente que no sea navegador ya entra por la rama de "sin Origin". */
function esMismoOrigen(req, origin) {
    // Detrás de un proxy el host público viene en x-forwarded-host
    const host = req.headers["x-forwarded-host"] || req.headers.host;

    if (!host) {
        return false;
    }

    try {
        return new URL(origin).host === host;
    } catch {
        // Origin malformado: que lo resuelva la lista blanca
        return false;
    }
}

app.use(cors((req, callback) => {
    const origin = req.headers.origin;

    const permitido =
        // Postman, REST Client y curl no siempre envian el header Origin
        !origin ||
        allowedOrigins.length === 0 ||
        esMismoOrigen(req, origin) ||
        allowedOrigins.includes(origin);

    if (permitido) {
        return callback(null, { origin: true });
    }

    callback(new AppError(403, `El origen ${origin} no esta permitido por CORS.`));
}));

// Procesar JSON (máximo 100kb por petición)
app.use(express.json({ limit: "100kb" }));

/* Bitacora de peticiones: metodo, ruta, código y cuanto tardo. */
app.use((req, res, next) => {
    const startTime = Date.now();

    res.on("finish", () => {
        console.log(
            `${req.method} ${req.originalUrl} ${res.statusCode} - ${Date.now() - startTime}ms`
        );
    });

    next();
});

/* Indice de endpoints: util para abrir la raiz y ver que expone la API. */
app.get("/", (req, res) => {
    res.status(200).json({
        name: "RutaViva API",
        description: "Guía cultural georreferenciada de León, Guanajuato",
        versión: "1.0.0",
        storage: "MongoDB (Mongoose)",
        health: "/api/health",
        endpoints: {
            auth: {
                register: "POST /api/auth/register",
                login: "POST /api/auth/login",
                profile: "GET /api/auth/me  (token)"
            },
            categories: {
                list: "GET /api/categories?search=",
                detail: "GET /api/categories/:id",
                create: "POST /api/categories",
                update: "PATCH /api/categories/:id",
                remove: "DELETE /api/categories/:id"
            },
            sites: {
                list: "GET /api/sites?search=&category=&cost=&zone=",
                geojson: "GET /api/sites/geojson?search=&category=&cost=&zone=",
                stats: "GET /api/sites/stats",
                detail: "GET /api/sites/:id",
                create: "POST /api/sites",
                update: "PATCH /api/sites/:id",
                remove: "DELETE /api/sites/:id"
            },
            zones: {
                list: "GET /api/zones?search=",
                geojson: "GET /api/zones/geojson",
                detail: "GET /api/zones/:id",
                create: "POST /api/zones",
                update: "PATCH /api/zones/:id",
                remove: "DELETE /api/zones/:id"
            },
            events: {
                list: "GET /api/events?search=&site=",
                detail: "GET /api/events/:id",
                create: "POST /api/events",
                update: "PATCH /api/events/:id",
                remove: "DELETE /api/events/:id"
            },
            reviews: {
                list: "GET /api/reviews?site=",
                detail: "GET /api/reviews/:id",
                create: "POST /api/reviews",
                update: "PATCH /api/reviews/:id",
                remove: "DELETE /api/reviews/:id"
            }
        },
        note: "Todo lo que no sea /api/auth exige la cabecera Authorization: Bearer <token>"
    });
});

/* Cuantos documentos hay en cada colección registrada en Mongoose.
   estimatedDocumentCount() lee los metadatos de la colección en vez de
   recorrerla: es instantaneo, y para un chequeo de salud basta con saber si
   hay 0 o hay datos. Si un conteo falla se informa null en lugar de tumbar
   el endpoint, porque /api/health tiene que contestar siempre. */
async function countCollections() {
    const entries = await Promise.all(
        Object.values(mongoose.models).map(async (model) => {
            const name = model.collection.collectionName;

            try {
                return [name, await model.estimatedDocumentCount()];
            } catch {
                return [name, null];
            }
        })
    );

    return Object.fromEntries(entries.sort(([a], [b]) => a.localeCompare(b)));
}

/* Todo lo que cuelga de /api necesita la base, así que la conexión se
   garantiza aquí, una sola vez y para todas esas rutas. Va ANTES de
   /api/health a propósito: así la salud informa del estado real después de
   haber intentado conectar, y no de un "desconectado" que nadie intentó
   resolver.

   Quedan fuera / y /favicon.ico, que no consultan nada y no tienen por qué
   caerse si la base no responde. */
app.use("/api", ensureDatabaseConnection);

/* Estado del servidor y de la conexión con MongoDB.
   Con la conexión viva añade el conteo por colección: así una revisión a
   distancia confirma que los datos están cargados y no solo que la base
   responde. Una base vacía contestaria OK, pero con todos los conteos en 0. */
app.get("/api/health", async (req, res) => {
    const readyStates = {
        0: "desconectado",
        1: "conectado",
        2: "conectando",
        3: "desconectando"
    };

    const connected = mongoose.connection.readyState === 1;

    const database = {
        name: mongoose.connection.name || null,
        state: readyStates[mongoose.connection.readyState] || "desconocido"
    };

    // El conteo solo tiene sentido con la conexión viva; sin ella la
    // consulta se quedaria esperando en el buffer de Mongoose.
    if (connected) {
        database.collections = await countCollections();
    }

    res.status(connected ? 200 : 503).json({
        status: connected ? "OK" : "DEGRADADO",
        database,
        timestamp: new Date().toISOString()
    });
});

app.get("/favicon.ico", (req, res) => res.status(204).end());

routerApi(app);

/* El orden de estos tres es obligatorio y va al final:
   si no coincidio ninguna ruta -> 404; luego se registra el error; luego se
   responde. Express reconoce los dos últimos como manejadores de error
   porque reciben cuatro argumentos (err, req, res, next). */
app.use(notFoundHandler);
app.use(logErrors);
app.use(errorHandler);

module.exports = app;
