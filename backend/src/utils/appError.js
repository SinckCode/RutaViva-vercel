"use strict";

/* Error de la aplicación: además del mensaje carga el código HTTP con el que
   se debe responder y, opcionalmente, una lista de detalles.
   Todo lo que se lanza a propósito en services y middlewares es un AppError;
   cualquier otra cosa que llegue al errorHandler se trata como un 500. */
class AppError extends Error {
    constructor(statusCode, message, details = null) {
        super(message);

        this.name = "AppError";
        this.statusCode = statusCode;
        this.details = details;
        this.isOperational = true;

        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = AppError;
