"use strict";

const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");

const AppError = require("../utils/appError");

/* Se ejecuta cuando ninguna ruta coincidio con la petición. */
function notFoundHandler(req, res, next) {
    next(
        new AppError(404, `No existe la ruta: ${req.method} ${req.originalUrl}`)
    );
}

/* Deja constancia del error en la consola del servidor. */
function logErrors(err, req, res, next) {
    console.error("---------- E R R O R ----------");
    console.error("FECHA:    ", new Date().toISOString());
    console.error("RUTA:     ", req.method, req.originalUrl);
    console.error("ESTATUS:  ", err.statusCode || 500);
    console.error("MENSAJE:  ", err.message);
    console.error("DETALLES: ", err.details || "No hay detalles");

    if (err.stack) {
        console.error("STACK:    ", err.stack);
    }

    console.error("-------------------------------\n");

    next(err);
}

/* Traduce los errores de Mongoose y de JWT a un AppError con código correcto.
   Devuelve null si el error no es de ninguno de los dos. */
function translateKnownError(err) {
    // El esquema rechazo el documento (enum, required, min/max, longitud...)
    if (err instanceof mongoose.Error.ValidationError) {
        const details = Object.values(err.errors).map(
            (fieldError) => fieldError.message
        );

        return new AppError(
            400,
            "La información enviada no cumple con el esquema de la base de datos.",
            details
        );
    }

    // Un valor no se pudo convertir al tipo esperado (texto donde va número...)
    if (err instanceof mongoose.Error.CastError) {
        return new AppError(
            400,
            `El valor enviado en el campo "${err.path}" no es valido.`
        );
    }

    // Indice único duplicado: correo o nombre de categoría repetido
    if (err.code === 11000) {
        const campos = Object.keys(err.keyValue || {});

        return new AppError(
            409,
            "Ya existe un registro con esos datos.",
            campos.length ? campos.map((c) => `El campo "${c}" ya esta en uso.`) : null
        );
    }

    // Token manipulado o mal formado
    if (err instanceof jwt.JsonWebTokenError) {
        return new AppError(401, "El token de sesión no es valido.");
    }

    // Token caducado
    if (err instanceof jwt.TokenExpiredError) {
        return new AppError(401, "La sesión expiro. Vuelve a iniciar sesión.");
    }

    return null;
}

/* Unico lugar donde se arma la respuesta de error que ve el cliente. */
function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    // JSON mal formado en el cuerpo de la petición
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({
            error: {
                status: 400,
                message: "El cuerpo JSON tiene un error de sintaxis",
                details: null,
                path: req.originalUrl,
                timestamp: new Date().toISOString()
            }
        });
    }

    const error = err instanceof AppError
        ? err
        : (translateKnownError(err) || err);

    const statusCode = error.statusCode || 500;

    // Un 500 nunca expone el detalle interno hacia afuera
    const message = statusCode === 500
        ? "Error interno del servidor"
        : error.message;

    res.status(statusCode).json({
        error: {
            status: statusCode,
            message,
            details: statusCode === 500 ? null : (error.details || null),
            path: req.originalUrl,
            timestamp: new Date().toISOString()
        }
    });
}

module.exports = {
    notFoundHandler,
    logErrors,
    errorHandler
};
