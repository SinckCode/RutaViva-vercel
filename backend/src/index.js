"use strict";

const app = require("./app");

const { connectDatabase, disconnectDatabase } = require("./config/database");

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "localhost";
const BASE_URL = `http://${HOST}:${PORT}`;

/* ─────────────────────────── Paleta ANSI ───────────────────────────
   Se apaga sola si la salida no es una terminal o si existe NO_COLOR,
   para que el log de PM2 o de systemd no se llene de basura. */
const USE_COLOR = Boolean(process.stdout.isTTY) && !process.env.NO_COLOR;
const ink = (code) => (text) => (USE_COLOR ? `\x1b[${code}m${text}\x1b[0m` : String(text));

const paint = {
    plain: (t) => String(t),
    dim: ink("2"),
    red: ink("1;31"),
    green: ink("1;32"),
    yellow: ink("1;33"),
    blue: ink("1;34"),
    magenta: ink("1;35"),
    cyan: ink("1;36"),
    white: ink("1;97"),
    gold: ink("1;93")
};

/* ─────────────────────── Mapa de rutas de la API ─────────────────────── */
const GROUPS = [
    {
        label: "AUTENTICACION",
        color: paint.gold,
        note: "público",
        routes: [
            ["POST  ", "/api/auth/register", "crear cuenta (bcrypt)"],
            ["POST  ", "/api/auth/login", "iniciar sesión -> token JWT"],
            ["GET   ", "/api/auth/me", "perfil del token"]
        ]
    },
    {
        label: "CATEGORIAS",
        color: paint.cyan,
        note: "CRUD interno 1",
        routes: [
            ["GET   ", "/api/categories", "listado  ?search"],
            ["POST  ", "/api/categories", "crear"],
            ["PATCH ", "/api/categories/:id", "actualizar"],
            ["DELETE", "/api/categories/:id", "eliminar"]
        ]
    },
    {
        label: "SITIOS",
        color: paint.green,
        note: "ubicaciones GeoJSON Point",
        routes: [
            ["GET   ", "/api/sites", "?search &category &cost &zone"],
            ["GET   ", "/api/sites/geojson", "FeatureCollection"],
            ["GET   ", "/api/sites/stats", "numeros del panel"],
            ["POST  ", "/api/sites", "crear"],
            ["PATCH ", "/api/sites/:id", "actualizar"],
            ["DELETE", "/api/sites/:id", "eliminar"]
        ]
    },
    {
        label: "ZONAS",
        color: paint.magenta,
        note: "GeoJSON Polygon",
        routes: [
            ["GET   ", "/api/zones", "listado  ?search"],
            ["GET   ", "/api/zones/geojson", "FeatureCollection"],
            ["POST  ", "/api/zones", "guardar polígono dibujado"],
            ["PATCH ", "/api/zones/:id", "actualizar"],
            ["DELETE", "/api/zones/:id", "eliminar"]
        ]
    },
    {
        label: "EVENTOS",
        color: paint.yellow,
        note: "CRUD interno 2",
        routes: [
            ["GET   ", "/api/events", "listado  ?search &site"],
            ["POST  ", "/api/events", "crear"],
            ["PATCH ", "/api/events/:id", "actualizar"],
            ["DELETE", "/api/events/:id", "eliminar"]
        ]
    },
    {
        label: "RESENAS",
        color: paint.white,
        note: "CRUD interno 3",
        routes: [
            ["GET   ", "/api/reviews", "listado  ?site"],
            ["POST  ", "/api/reviews", "crear"],
            ["PATCH ", "/api/reviews/:id", "actualizar (autor o admin)"],
            ["DELETE", "/api/reviews/:id", "eliminar (autor o admin)"]
        ]
    }
];

const WIDTH = 72;
const PATH_COL = 26;

const pad = (text, len) => text + " ".repeat(Math.max(0, len - text.length));

/** Imprime una linea dentro del marco. segments = [[texto, color], ...] */
function boxLine(segments = []) {
    const visible = segments.reduce((total, [text]) => total + text.length, 0);
    const painted = segments.map(([text, color = paint.plain]) => color(text)).join("");

    console.log(
        paint.blue("║ ") + painted + " ".repeat(Math.max(0, WIDTH - visible)) + paint.blue(" ║")
    );
}

const boxTop = () => console.log(paint.blue("╔" + "═".repeat(WIDTH + 2) + "╗"));
const boxBottom = () => console.log(paint.blue("╚" + "═".repeat(WIDTH + 2) + "╝"));
const boxSep = () => console.log(paint.blue("╟" + "─".repeat(WIDTH + 2) + "╢"));

function printBanner(databaseName) {
    const env = process.env.NODE_ENV || "development";

    console.log("");
    boxTop();
    boxLine([["  R U T A   V I V A", paint.gold]]);
    boxLine([["  Guía cultural georreferenciada de León, Guanajuato", paint.dim]]);
    boxSep();
    boxLine([["  SERVIDOR ", paint.dim], [BASE_URL, paint.cyan]]);
    boxLine([["  ENTORNO  ", paint.dim], [`${env}  ·  node ${process.versión}  ·  pid ${process.pid}`, paint.plain]]);
    boxLine([["  ESTADO   ", paint.dim], ["● ONLINE", paint.green], ["   ", paint.plain], [`${BASE_URL}/api/health`, paint.dim]]);
    boxLine([["  DATOS    ", paint.dim], ["● MONGODB", paint.green], ["   ", paint.plain], [`base "${databaseName}"  ·  mongoose`, paint.dim]]);
    boxSep();

    GROUPS.forEach((group, index) => {
        boxLine([
            ["  ▸ ", paint.dim],
            [pad(group.label, 16), group.color],
            [group.note, paint.dim]
        ]);

        group.routes.forEach(([method, path, note]) => {
            boxLine([
                ["      ", paint.plain],
                [method + " ", paint.dim],
                [pad(path, PATH_COL), group.color],
                [note, paint.dim]
            ]);
        });

        if (index < GROUPS.length - 1) boxLine([]);
    });

    boxSep();
    boxLine([["  Todo fuera de /api/auth exige  Authorization: Bearer <token>", paint.dim]]);
    boxLine([["  Ctrl+C para detener el servidor", paint.dim]]);
    boxBottom();
    console.log("");
}

/* ─────────────────────────── Arranque ───────────────────────────
   Primero se conecta MongoDB. Si la base no responde no se abre el puerto:
   mas vale no arrancar que atender peticiones sin datos detras. */
let server;

async function startServer() {
    let databaseName;

    try {
        databaseName = await connectDatabase();
    } catch (error) {
        console.log("");
        console.error(paint.red("  ✖  No se pudo conectar a MongoDB."));
        console.error(paint.dim(`     ${error.message}`));
        console.error(paint.dim("     Revisa MONGODB_URI en el .env y que la base este accesible."));
        console.log("");
        process.exit(1);
    }

    /* Express 5 invoca el callback de listen aunque el bind falle, así que el
       banner se imprime desde el evento "listening", que solo ocurre de verdad. */
    server = app.listen(PORT);

    server.on("listening", () => printBanner(databaseName));
    server.on("error", onServerError);
}

function onServerError(error) {
    console.log("");

    if (error.code === "EADDRINUSE") {
        console.error(paint.red(`  ✖  El puerto ${PORT} ya esta ocupado.`));
        console.error(paint.dim("     Libera el puerto o arranca con  PORT=3001 npm run dev"));
    } else {
        console.error(paint.red(`  ✖  No se pudo iniciar el servidor: ${error.message}`));
    }

    console.log("");
    process.exit(1);
}

/* Cierre ordenado: termina de atender lo que esta en vuelo y se despide. */
let shuttingDown = false;

function shutdown(signal) {
    if (shuttingDown) return;
    shuttingDown = true;

    console.log("");
    console.log(paint.yellow("  Senal recibida: ") + paint.dim(`${signal} — cerrando el servidor...`));

    server.close(async () => {
        await disconnectDatabase();
        console.log(paint.gold("  Servidor y MongoDB cerrados limpiamente."));
        console.log("");
        process.exit(0);
    });

    // Si alguna conexión se niega a soltar, se fuerza la salida
    setTimeout(() => process.exit(1), 5000).unref();
}

["SIGINT", "SIGTERM"].forEach((signal) => process.on(signal, () => shutdown(signal)));

startServer();
