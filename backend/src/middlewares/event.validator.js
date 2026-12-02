"use strict";

const mongoose = require("mongoose");

const AppError = require("../utils/appError");

const ALLOWED_FIELDS = ["title", "description", "site", "startDate", "price"];
const REQUIRED_FIELDS = ["title", "site", "startDate"];

/* partial = false -> POST  : exige los campos obligatorios.
   partial = true  -> PATCH : exige al menos uno y valida solo lo enviado. */
function validateEventPayload(options = {}) {
    const { partial = false } = options;

    return function eventPayloadValidator(req, res, next) {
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

        if (body.title !== undefined) {
            if (typeof body.title !== "string" || body.title.trim().length < 4) {
                errors.push("El título debe ser texto de al menos 4 caracteres.");
            } else if (body.title.trim().length > 100) {
                errors.push("El título no debe superar los 100 caracteres.");
            }
        }

        if (body.description !== undefined) {
            if (typeof body.description !== "string") {
                errors.push("La descripción debe ser texto.");
            } else if (body.description.trim().length > 300) {
                errors.push("La descripción no debe superar los 300 caracteres.");
            }
        }

        if (body.site !== undefined && !mongoose.isValidObjectId(body.site)) {
            errors.push("El sitio debe ser un identificador valido de MongoDB.");
        }

        if (body.startDate !== undefined) {
            // new Date("texto raro") produce Invalid Date, y su getTime() es NaN
            const date = new Date(body.startDate);

            if (Number.isNaN(date.getTime())) {
                errors.push("La fecha de inicio no es una fecha valida.");
            }
        }

        if (body.price !== undefined) {
            const price = Number(body.price);

            if (body.price === "" || !Number.isFinite(price)) {
                errors.push("El precio debe ser numerico.");
            } else if (price < 0 || price > 10000) {
                errors.push("El precio debe estar entre 0 y 10000.");
            } else {
                req.body.price = price;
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

module.exports = { validateEventPayload };
