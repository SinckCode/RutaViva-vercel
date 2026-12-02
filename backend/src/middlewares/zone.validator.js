"use strict";

const AppError = require("../utils/appError");

const ALLOWED_FIELDS = ["name", "description", "color", "coordinates"];
const REQUIRED_FIELDS = ["name", "coordinates"];

const HEX_REGEX = /^#[0-9a-fA-F]{6}$/;

/* Revisa que el arreglo de vértices sea un anillo valido de GeoJSON Polygon.

   Espera:  [ [lng, lat], [lng, lat], [lng, lat], ..., [lng, lat] ]
   es decir, el ANILLO EXTERIOR y no el arreglo de anillos. El service es
   quien lo envuelve en el nivel extra que pide MongoDB.

   Reglas:
     - mínimo 4 puntos (3 vértices mas el de cierre)
     - cada punto es un par de numeros dentro de rango
     - el último punto debe ser igual al primero (anillo cerrado) */
function validateRing(ring) {
    const errors = [];

    if (!Array.isArray(ring)) {
        return ["Las coordenadas deben ser un arreglo de puntos [longitud, latitud]."];
    }

    if (ring.length < 4) {
        errors.push(
            "El polígono necesita al menos 4 puntos: 3 vértices mas el punto de cierre."
        );

        return errors;
    }

    ring.forEach((point, index) => {
        if (!Array.isArray(point) || point.length !== 2) {
            errors.push(`El punto ${index + 1} debe ser un par [longitud, latitud].`);
            return;
        }

        const longitude = Number(point[0]);
        const latitude = Number(point[1]);

        if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
            errors.push(`La longitud del punto ${index + 1} debe estar entre -180 y 180.`);
        }

        if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
            errors.push(`La latitud del punto ${index + 1} debe estar entre -90 y 90.`);
        }
    });

    if (errors.length > 0) {
        return errors;
    }

    const first = ring[0];
    const last = ring[ring.length - 1];

    if (Number(first[0]) !== Number(last[0]) || Number(first[1]) !== Number(last[1])) {
        errors.push(
            "El polígono debe estar cerrado: el último punto tiene que ser igual al primero."
        );
    }

    return errors;
}

/* partial = false -> POST  : exige los campos obligatorios.
   partial = true  -> PATCH : exige al menos uno y valida solo lo enviado. */
function validateZonePayload(options = {}) {
    const { partial = false } = options;

    return function zonePayloadValidator(req, res, next) {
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
            } else if (body.name.trim().length > 60) {
                errors.push("El nombre no debe superar los 60 caracteres.");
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
            errors.push("El color debe ser hexadecimal de 6 digitos, por ejemplo #7a5af8.");
        }

        if (body.coordinates !== undefined) {
            errors.push(...validateRing(body.coordinates));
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

module.exports = { validateZonePayload };
