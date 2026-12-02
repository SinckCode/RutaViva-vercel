"use strict";

const mongoose = require("mongoose");

const SiteModel = require("../models/site.model");
const CategoryModel = require("../models/category.model");
const ZoneModel = require("../models/zone.model");
const EventModel = require("../models/event.model");
const ReviewModel = require("../models/review.model");
const AppError = require("../utils/appError");
const escapeRegex = require("../utils/escapeRegex");

/* Campos que se traen de las entidades relacionadas al hacer populate.
   Sin este segundo argumento vendria el documento completo del usuario
   (incluido todo lo demás que tenga) y de la categoría. */
const POPULATE = [
    { path: "category", select: "name color icon" },
    { path: "createdBy", select: "name email" }
];

class SitesService {
    /* Traduce los parametros de la URL a un objeto de consulta de MongoDB.

       Los cuatro filtros se combinan entre si con AND implicito:
         ?search=   texto libre sobre nombre, descripción y horario
         ?category= id de categoría
         ?cost=     gratuito | de_pago
         ?zone=     id de zona -> se resuelve con $geoWithin sobre el polígono

       El valor "all" (o la ausencia del parametro) no filtra. */
    async buildQuery(filters = {}) {
        const {
            search = "",
            category = "all",
            cost = "all",
            zone = "all"
        } = filters;

        const query = {};

        if (category && category !== "all") {
            query.category = category;
        }

        if (cost && cost !== "all") {
            query.cost = cost;
        }

        const text = String(search).trim();

        if (text) {
            const regex = new RegExp(escapeRegex(text), "i");

            query.$or = [
                { name: regex },
                { description: regex },
                { schedule: regex }
            ];
        }

        /* Tercer filtro del equipo: "los sitios que caen dentro de esta zona".
           No se guarda ninguna referencia entre Site y Zone: la pertenencia
           se calcula con geometría. Se lee el polígono de la zona y se le
           pide a MongoDB los puntos contenidos en el, usando el indice
           2dsphere de location. */
        if (zone && zone !== "all") {
            const zoneDocument = await ZoneModel.findById(zone);

            if (!zoneDocument) {
                throw new AppError(404, `No se encontro la zona con id: ${zone}`);
            }

            query.location = {
                $geoWithin: {
                    $geometry: zoneDocument.area
                }
            };
        }

        return query;
    }

    /* Listado con los filtros aplicados y la categoría ya resuelta.
       El frontend recibe category como objeto {id, name, color, icon},
       nunca como un ObjectId suelto: por eso la tabla puede mostrar el
       nombre de la categoría sin pedir nada mas. */
    async getAll(filters = {}) {
        const query = await this.buildQuery(filters);

        return SiteModel.find(query)
            .populate(POPULATE)
            .sort({ createdAt: -1 });
    }

    async getById(id) {
        if (!mongoose.isValidObjectId(id)) {
            throw new AppError(404, `No se encontro el sitio con id: ${id}`);
        }

        const site = await SiteModel.findById(id).populate(POPULATE);

        if (!site) {
            throw new AppError(404, `No se encontro el sitio con id: ${id}`);
        }

        return site;
    }

    /* El mismo listado, pero con la forma que Leaflet entiende de un trago:
       un FeatureCollection de GeoJSON. */
    async getGeoJSON(filters = {}) {
        const sites = await this.getAll(filters);

        return {
            type: "FeatureCollection",
            features: sites.map((site) => ({
                type: "Feature",
                properties: {
                    id: site.id,
                    name: site.name,
                    description: site.description,
                    cost: site.cost,
                    schedule: site.schedule,
                    category: site.category
                        ? {
                            id: site.category.id,
                            name: site.category.name,
                            color: site.category.color,
                            icon: site.category.icon
                        }
                        : null,
                    createdBy: site.createdBy ? site.createdBy.name : null,
                    createdAt: site.createdAt,
                    updatedAt: site.updatedAt
                },
                geometry: {
                    type: "Point",
                    coordinates: site.location.coordinates
                }
            }))
        };
    }

    /* Sitios ordenados por distancia a un punto. A diferencia de $geoWithin,
       que responde "está dentro o no", $geoNear devuelve la distancia real en
       metros y la escribe en cada documento.

       $geoNear tiene que ser la PRIMERA etapa del pipeline y necesita el
       indice 2dsphere de location (definido en site.model.js).

       aggregate() devuelve objetos planos, no documentos de Mongoose: no
       pasan por el toJSON del modelo ni traen la categoría resuelta. Por eso
       se hace el populate a mano y se cambia _id por id, para que el
       frontend reciba la misma forma que en GET /api/sites. */
    async getByRadius(latitude, longitude, radiusInMeters) {
        const results = await SiteModel.aggregate([
            {
                $geoNear: {
                    // GeoJSON: [longitud, latitud]
                    near: { type: "Point", coordinates: [Number(longitude), Number(latitude)] },
                    distanceField: "distanceInMeters",
                    maxDistance: Number(radiusInMeters),
                    spherical: true
                }
            }
        ]);

        const populated = await SiteModel.populate(results, POPULATE);

        return populated.map(({ _id, __v, category, createdBy, distanceInMeters, ...site }) => ({
            id: _id.toString(),
            ...site,
            category: category
                ? { id: category._id.toString(), name: category.name, color: category.color, icon: category.icon }
                : null,
            createdBy: createdBy
                ? { id: createdBy._id.toString(), name: createdBy.name, email: createdBy.email }
                : null,
            distanceInMeters: Math.round(distanceInMeters)
        }));
    }

    /* La categoría se comprueba a mano porque Mongoose solo valida que el
       ObjectId tenga la forma correcta, no que exista de verdad. Sin esto
       se podrían crear sitios apuntando a una categoría inventada. */
    async assertCategoryExists(categoryId) {
        const exists = await CategoryModel.exists({ _id: categoryId });

        if (!exists) {
            throw new AppError(404, `No se encontro la categoría con id: ${categoryId}`);
        }
    }

    async create(data, userId) {
        await this.assertCategoryExists(data.category);

        const site = await SiteModel.create({
            name: data.name.trim(),
            description: data.description?.trim() ?? "",
            category: data.category,
            cost: data.cost ?? "gratuito",
            schedule: data.schedule?.trim() ?? "",
            location: {
                type: "Point",
                // GeoJSON siempre guarda [longitud, latitud]
                coordinates: [Number(data.longitude), Number(data.latitude)]
            },
            createdBy: userId
        });

        // Se vuelve a leer para devolverlo con la categoría resuelta
        return this.getById(site.id);
    }

    /* Actualizacion parcial: solo se tocan los campos que llegaron. */
    async update(id, changes) {
        const site = await this.getById(id);

        if (changes.category !== undefined) {
            await this.assertCategoryExists(changes.category);
            site.category = changes.category;
        }

        if (changes.name !== undefined) {
            site.name = changes.name.trim();
        }

        if (changes.description !== undefined) {
            site.description = changes.description.trim();
        }

        if (changes.cost !== undefined) {
            site.cost = changes.cost;
        }

        if (changes.schedule !== undefined) {
            site.schedule = changes.schedule.trim();
        }

        // Si solo llega una de las dos coordenadas, la otra se conserva
        if (changes.latitude !== undefined || changes.longitude !== undefined) {
            const [currentLongitude, currentLatitude] = site.location.coordinates;

            site.location.coordinates = [
                changes.longitude !== undefined
                    ? Number(changes.longitude)
                    : currentLongitude,
                changes.latitude !== undefined
                    ? Number(changes.latitude)
                    : currentLatitude
            ];
        }

        await site.save();

        return this.getById(site.id);
    }

    /* Al borrar un sitio se arrastran sus eventos y sus reseñas: si se
       quedaran, apuntarian a un sitio que ya no existe. */
    async delete(id) {
        const site = await this.getById(id);

        await EventModel.deleteMany({ site: site._id });
        await ReviewModel.deleteMany({ site: site._id });

        await site.deleteOne();

        return site;
    }

    /* Numeros para la vista de estadísticas.
       countDocuments() cuenta en la base; no trae los documentos. */
    async getStats() {
        const [totalSites, totalZones, totalEvents, totalReviews, categories] =
            await Promise.all([
                SiteModel.countDocuments({}),
                ZoneModel.countDocuments({}),
                EventModel.countDocuments({}),
                ReviewModel.countDocuments({}),
                CategoryModel.find({}).sort({ name: 1 })
            ]);

        // Un conteo de sitios por categoría, resuelto con una consulta por
        // categoría. Con pocas categorías es mas legible que un $group.
        const byCategory = await Promise.all(
            categories.map(async (category) => ({
                id: category.id,
                name: category.name,
                color: category.color,
                icon: category.icon,
                total: await SiteModel.countDocuments({ category: category._id })
            }))
        );

        const [free, paid] = await Promise.all([
            SiteModel.countDocuments({ cost: "gratuito" }),
            SiteModel.countDocuments({ cost: "de_pago" })
        ]);

        return {
            totals: {
                sites: totalSites,
                zones: totalZones,
                events: totalEvents,
                reviews: totalReviews,
                categories: categories.length
            },
            byCategory,
            byCost: { gratuito: free, de_pago: paid }
        };
    }
}

module.exports = new SitesService();
