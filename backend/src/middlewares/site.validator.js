"use strict";

const mongoose = require("mongoose");

const AppError = require("../utils/appError");
const { COSTS } = require("../models/site.model");

const ALLOWED_FIELDS = [
    "name",
    "description",
    "category",
    "cost",
    "schedule",
    "latitude",
    "longitude"
];

const REQUIRED_FIELDS = ["name", "category", "latitude", "longitude"];

/* Valida el cuerpo de POST y PATCH de /api/sites.

   Ojo con las coordenadas: el cliente las manda como latitude/longitude
   porque es como piensa Leaflet. El service es quien las voltea a
   [longitud, latitud] antes de escribirlas en MongoDB. */
function validateSitePayload(options = {}) {
    const { partial = false } = options;

    return function sitePayloadValidator(req, res, next) {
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
            if (typeof body.name !== "string" || body.name.trim().length < 4) {
                errors.push("El nombre debe ser texto de al menos 4 caracteres.");
            } else if (body.name.trim().length > 90) {
                errors.push("El nombre no debe superar los 90 caracteres.");
            }
        }

        if (body.description !== undefined) {
            if (typeof body.description !== "string") {
                errors.push("La descripción debe ser texto.");
            } else if (body.description.trim().length > 300) {
                errors.push("La descripción no debe superar los 300 caracteres.");
            }
        }

        if (body.category !== undefined && !mongoose.isValidObjectId(body.category)) {
            errors.push("La categoría debe ser un identificador valido de MongoDB.");
        }

        if (body.cost !== undefined && !COSTS.includes(body.cost)) {
            errors.push(`El costo debe ser uno de estos: ${COSTS.join(", ")}.`);
        }

        if (body.schedule !== undefined) {
            if (typeof body.schedule !== "string") {
                errors.push("El horario debe ser texto.");
            } else if (body.schedule.trim().length > 80) {
                errors.push("El horario no debe superar los 80 caracteres.");
            }
        }

        if (body.latitude !== undefined) {
            const latitude = Number(body.latitude);

            if (body.latitude === "" || !Number.isFinite(latitude)) {
                errors.push("La latitud debe ser numerica.");
            } else if (latitude < -90 || latitude > 90) {
                errors.push("La latitud debe estar entre -90 y 90.");
            } else {
                req.body.latitude = latitude;
            }
        }

        if (body.longitude !== undefined) {
            const longitude = Number(body.longitude);

            if (body.longitude === "" || !Number.isFinite(longitude)) {
                errors.push("La longitud debe ser numerica.");
            } else if (longitude < -180 || longitude > 180) {
                errors.push("La longitud debe estar entre -180 y 180.");
            } else {
                req.body.longitude = longitude;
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

/* Valida los parametros de filtrado de GET /api/sites y GET /api/sites/geojson
       ?search=   texto libre
       ?category= ObjectId de una categoría, o "all"
       ?cost=     gratuito | de_pago | all
       ?zone=     ObjectId de una zona, o "all"   <- tercer filtro del equipo */
function validateSiteQuery(req, res, next) {
    const { search, category, cost, zone } = req.query;
    const errors = [];

    if (search !== undefined && typeof search !== "string") {
        errors.push("El parametro search debe ser texto.");
    }

    if (
        category !== undefined &&
        category !== "all" &&
        category !== "" &&
        !mongoose.isValidObjectId(category)
    ) {
        errors.push('El filtro category debe ser "all" o un id valido de categoría.');
    }

    if (
        cost !== undefined &&
        cost !== "all" &&
        cost !== "" &&
        !COSTS.includes(cost)
    ) {
        errors.push(`El filtro cost debe ser "all" o uno de estos: ${COSTS.join(", ")}.`);
    }

    if (
        zone !== undefined &&
        zone !== "all" &&
        zone !== "" &&
        !mongoose.isValidObjectId(zone)
    ) {
        errors.push('El filtro zone debe ser "all" o un id valido de zona.');
    }

    if (errors.length > 0) {
        return next(new AppError(400, "Los parametros de filtrado no son validos.", errors));
    }

    next();
}

/* Valida GET /api/sites/radius?lat=&lon=&radiusInMeters=
   Los tres son obligatorios. El radio se limita a 50 km: la app es de una
   ciudad, y un radio enorme solo serviria para traer la coleccion entera. */
const MAX_RADIUS_IN_METERS = 50000;

function validateRadiusQuery(req, res, next) {
    const { lat, lon, radiusInMeters } = req.query;
    const errors = [];

    const latitude = Number(lat);
    const longitude = Number(lon);
    const radius = Number(radiusInMeters);

    if (lat === undefined || lat === "" || !Number.isFinite(latitude)) {
        errors.push("El parametro lat es obligatorio y debe ser numerico.");
    } else if (latitude < -90 || latitude > 90) {
        errors.push("La latitud debe estar entre -90 y 90.");
    }

    if (lon === undefined || lon === "" || !Number.isFinite(longitude)) {
        errors.push("El parametro lon es obligatorio y debe ser numerico.");
    } else if (longitude < -180 || longitude > 180) {
        errors.push("La longitud debe estar entre -180 y 180.");
    }

    if (radiusInMeters === undefined || radiusInMeters === "" || !Number.isFinite(radius)) {
        errors.push("El parametro radiusInMeters es obligatorio y debe ser numerico.");
    } else if (radius <= 0 || radius > MAX_RADIUS_IN_METERS) {
        errors.push(`El radio debe ser mayor que 0 y no superar ${MAX_RADIUS_IN_METERS} metros.`);
    }

    if (errors.length > 0) {
        return next(new AppError(400, "Los parametros de busqueda por cercania no son validos.", errors));
    }

    next();
}

module.exports = {
    validateSitePayload,
    validateSiteQuery,
    validateRadiusQuery
};
