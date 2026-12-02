"use strict";

const mongoose = require("mongoose");

const AppError = require("../utils/appError");

/* El usuario NO viaja en el cuerpo: se toma de req.user, que puso el
   middleware de autenticación al verificar el token. Así nadie puede
   publicar una reseña a nombre de otra persona. */
const ALLOWED_FIELDS = ["site", "rating", "comment"];
const REQUIRED_FIELDS = ["site", "rating"];

function validateReviewPayload(options = {}) {
    const { partial = false } = options;

    return function reviewPayloadValidator(req, res, next) {
        const body = req.body || {};
        const errors = [];

        const providedFields = ALLOWED_FIELDS.filter(
            (field) => body[field] !== undefined
        );

        if (partial && providedFields.length === 0) {
            errors.push("Debes enviar al menos un campo para actualizar.");
        }

        if (!partial) {
            REQUIRED_FIELDS.forEach((field) => {
                if (body[field] === undefined) {
                    errors.push(`El campo "${field}" es obligatorio.`);
                }
            });
        }

        if (body.site !== undefined && !mongoose.isValidObjectId(body.site)) {
            errors.push("El sitio debe ser un identificador valido de MongoDB.");
        }

        if (body.rating !== undefined) {
            const rating = Number(body.rating);

            if (body.rating === "" || !Number.isInteger(rating)) {
                errors.push("La calificacion debe ser un número entero.");
            } else if (rating < 1 || rating > 5) {
                errors.push("La calificacion debe estar entre 1 y 5.");
            } else {
                req.body.rating = rating;
            }
        }

        if (body.comment !== undefined) {
            if (typeof body.comment !== "string") {
                errors.push("El comentario debe ser texto.");
            } else if (body.comment.trim().length > 300) {
                errors.push("El comentario no debe superar los 300 caracteres.");
            }
        }

        const unknownFields = Object.keys(body).filter(
            (field) => !ALLOWED_FIELDS.includes(field)
        );

        if (unknownFields.length > 0) {
            errors.push(`Campos no permitidos: ${unknownFields.join(", ")}.`);
        }

        if (errors.length > 0) {
            return next(new AppError(400, "La información enviada no es valida.", errors));
        }

        next();
    };
}

module.exports = { validateReviewPayload };
