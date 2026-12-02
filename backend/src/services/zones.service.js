"use strict";

const mongoose = require("mongoose");

const ZoneModel = require("../models/zone.model");
const AppError = require("../utils/appError");
const escapeRegex = require("../utils/escapeRegex");

const POPULATE = [{ path: "createdBy", select: "name email" }];

class ZonesService {
    async getAll(filters = {}) {
        const { search = "" } = filters;

        const query = {};
        const text = String(search).trim();

        if (text) {
            const regex = new RegExp(escapeRegex(text), "i");

            query.$or = [{ name: regex }, { description: regex }];
        }

        return ZoneModel.find(query).populate(POPULATE).sort({ createdAt: -1 });
    }

    async getById(id) {
        if (!mongoose.isValidObjectId(id)) {
            throw new AppError(404, `No se encontro la zona con id: ${id}`);
        }

        const zone = await ZoneModel.findById(id).populate(POPULATE);

        if (!zone) {
            throw new AppError(404, `No se encontro la zona con id: ${id}`);
        }

        return zone;
    }

    /* Las zonas en formato GeoJSON para dibujarlas de un trago con
       L.geoJSON(). Leaflet se encarga de voltear cada [lng, lat]. */
    async getGeoJSON(filters = {}) {
        const zones = await this.getAll(filters);

        return {
            type: "FeatureCollection",
            features: zones.map((zone) => ({
                type: "Feature",
                properties: {
                    id: zone.id,
                    name: zone.name,
                    description: zone.description,
                    color: zone.color,
                    createdBy: zone.createdBy ? zone.createdBy.name : null,
                    createdAt: zone.createdAt,
                    updatedAt: zone.updatedAt
                },
                geometry: {
                    type: "Polygon",
                    coordinates: zone.area.coordinates
                }
            }))
        };
    }

    /* El validador ya comprobo que el anillo esta bien formado y cerrado.
       Aquí solo se envuelve en el nivel extra de arreglo que exige GeoJSON:
       coordinates es una LISTA de anillos, y nosotros mandamos uno solo. */
    async create(data, userId) {
        const ring = data.coordinates.map((point) => [
            Number(point[0]),
            Number(point[1])
        ]);

        const zone = await ZoneModel.create({
            name: data.name.trim(),
            description: data.description?.trim() ?? "",
            color: data.color?.trim() || "#7a5af8",
            area: {
                type: "Polygon",
                coordinates: [ring]
            },
            createdBy: userId
        });

        return this.getById(zone.id);
    }

    async update(id, changes) {
        const zone = await this.getById(id);

        if (changes.name !== undefined) {
            zone.name = changes.name.trim();
        }

        if (changes.description !== undefined) {
            zone.description = changes.description.trim();
        }

        if (changes.color !== undefined) {
            zone.color = changes.color.trim();
        }

        if (changes.coordinates !== undefined) {
            const ring = changes.coordinates.map((point) => [
                Number(point[0]),
                Number(point[1])
            ]);

            zone.area.coordinates = [ring];
            // Mongoose no detecta cambios dentro de arreglos anidados por si
            // solo: hay que avisarle o el save() no escribiria nada.
            zone.markModified("area");
        }

        await zone.save();

        return this.getById(zone.id);
    }

    async delete(id) {
        const zone = await this.getById(id);

        await zone.deleteOne();

        return zone;
    }
}

module.exports = new ZonesService();
