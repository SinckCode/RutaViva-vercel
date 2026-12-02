"use strict";

const AppError = require("../utils/appError");

const ALLOWED_FIELDS = ["name", "description", "color", "icon"];
const REQUIRED_FIELDS = ["name", "color"];

const HEX_REGEX = /^#[0-9a-fA-F]{6}$/;

/* partial = false -> POST  : exige los campos obligatorios.
   partial = true  -> PATCH : exige al menos uno y valida solo lo enviado. */
function validateCategoryPayload(options = {}) {
    const { partial = false } = options;

    return function categoryPayloadValidator(req, res, next) {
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

        if (body.name !== undefined) {
            if (typeof body.name !== "string" || body.name.trim().length < 3) {
                errors.push("El nombre debe ser texto de al menos 3 caracteres.");
            } else if (body.name.trim().length > 40) {
                errors.push("El nombre no debe superar los 40 caracteres.");
            }
        }

        if (body.description !== undefined) {
            if (typeof body.description !== "string") {
                errors.push("La descripción debe ser texto.");
            } else if (body.description.trim().length > 200) {
                errors.push("La descripción no debe superar los 200 caracteres.");
            }
        }

        if (body.color !== undefined && !HEX_REGEX.test(String(body.color).trim())) {
            errors.push("El color debe ser hexadecimal de 6 digitos, por ejemplo #1570ef.");
        }

        if (body.icon !== undefined) {
            if (typeof body.icon !== "string" || body.icon.trim() === "") {
                errors.push("El icono debe ser texto.");
            } else if ([...body.icon.trim()].length > 2) {
                errors.push("El icono debe ser un solo emoji.");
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

module.exports = { validateCategoryPayload };
