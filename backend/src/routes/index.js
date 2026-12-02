"use strict";

const express = require("express");

const { authenticate } = require("../middlewares/auth.middleware");

const authRouter = require("./auth.router");
const categoriesRouter = require("./categories.router");
const sitesRouter = require("./sites.router");
const zonesRouter = require("./zones.router");
const eventsRouter = require("./events.router");
const reviewsRouter = require("./reviews.router");

/* Registro de todas las rutas de la API bajo el prefijo /api.

   El orden importa:
     1. /api/auth va primero y SIN authenticate, porque registrarse e iniciar
        sesión son justo las dos cosas que se hacen sin tener token todavia.
     2. Todo lo demás pasa primero por authenticate. Al colgarlo del
        apiRouter con use(), se aplica a los cinco grupos de rutas de abajo
        sin tener que repetirlo en cada endpoint. */
function routerApi(app) {
    const apiRouter = express.Router();

    app.use("/api", apiRouter);

    // Público
    apiRouter.use("/auth", authRouter);

    // A partir de aquí, todo exige un token valido
    apiRouter.use(authenticate);

    apiRouter.use("/categories", categoriesRouter);
    apiRouter.use("/sites", sitesRouter);
    apiRouter.use("/zones", zonesRouter);
    apiRouter.use("/events", eventsRouter);
    apiRouter.use("/reviews", reviewsRouter);
}

module.exports = routerApi;
