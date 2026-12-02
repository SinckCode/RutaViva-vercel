"use strict";

const mongoose = require("mongoose");

const AppError = require("../utils/appError");
const { connectDatabase } = require("../config/database");

/* Garantiza que haya conexión con MongoDB antes de atender una petición.

   Este middleware existe por una diferencia entre los dos despliegues:

     - En el servidor propio manda src/index.js: conecta la base y solo
       entonces abre el puerto. Cuando llega una petición la conexión lleva
       rato abierta, así que aquí no hay nada que hacer.

     - En Vercel la aplicación no es un proceso permanente, sino una Function
       que se despierta con cada petición. Vercel busca el punto de entrada
       por nombre, en este orden: app.js, index.js, server.js, src/app.js,
       src/index.js, src/server.js. Como este proyecto tiene los dos, se queda
       con src/app.js —que solo exporta la aplicación— y src/index.js NUNCA se
       ejecuta. Es decir: connectDatabase() no se llama nadie, y las consultas
       de Mongoose se quedan esperando hasta agotar el tiempo.

   La solución es no depender de quién arranca la aplicación: la conexión se
   abre desde la propia petición, la primera vez que hace falta.

   Se guarda la PROMESA y no la conexión. Si dos peticiones entran a la vez en
   un contenedor recién creado, las dos esperan la misma promesa en lugar de
   abrir una conexión cada una. Las siguientes la encuentran ya resuelta y
   pasan de largo sin coste. */
let conexion = null;

async function ensureDatabaseConnection(req, res, next) {
    // 1 = conectado. Es el caso del servidor propio y el de los contenedores
    // de Vercel que ya atendieron una petición antes.
    if (mongoose.connection.readyState === 1) {
        return next();
    }

    if (!conexion) {
        conexion = connectDatabase().catch((error) => {
            /* Si falla hay que borrar la promesa. Una promesa rechazada se
               queda rechazada para siempre, así que sin esto el primer fallo
               condenaría al contenedor entero: todas las peticiones
               siguientes reutilizarían el rechazo sin volver a intentarlo. */
            conexion = null;
            throw error;
        });
    }

    try {
        await conexion;
        next();
    } catch (error) {
        console.error("No se pudo conectar con MongoDB:", error.message);

        next(
            new AppError(
                503,
                "La base de datos no está disponible en este momento. Inténtalo de nuevo."
            )
        );
    }
}

module.exports = { ensureDatabaseConnection };
