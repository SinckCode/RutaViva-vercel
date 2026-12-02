"use strict";

const mongoose = require("mongoose");

/* Abre la conexión con MongoDB usando la URI del archivo .env.
   Se llama una sola vez, antes de levantar el servidor. */
async function connectDatabase() {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
        throw new Error("Falta la variable MONGODB_URI en el archivo .env");
    }

    // Si el servidor no responde, falla en 10 s en vez de quedarse colgado.
    await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 10000
    });

    return mongoose.connection.name;
}

/* Cierra la conexión. Se usa al apagar el servidor y al terminar el seed. */
async function disconnectDatabase() {
    await mongoose.disconnect();
}

module.exports = {
    connectDatabase,
    disconnectDatabase
};
