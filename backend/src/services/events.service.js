"use strict";

const mongoose = require("mongoose");

const EventModel = require("../models/event.model");
const SiteModel = require("../models/site.model");
const AppError = require("../utils/appError");
const escapeRegex = require("../utils/escapeRegex");

/* El evento trae el sitio resuelto, y del sitio se trae además su categoría:
   populate anidado con la propiedad populate dentro del objeto. */
const POPULATE = [
    {
        path: "site",
        select: "name location category",
        populate: { path: "category", select: "name color icon" }
    },
    { path: "createdBy", select: "name email" }
];

class EventsService {
    /* Filtros: ?search= (título o descripción) y ?site= (id del sitio). */
    async getAll(filters = {}) {
        const { search = "", site = "all" } = filters;

        const query = {};

        if (site && site !== "all") {
            if (!mongoose.isValidObjectId(site)) {
                throw new AppError(400, 'El filtro site debe ser "all" o un id valido.');
            }

            query.site = site;
        }

        const text = String(search).trim();

        if (text) {
            const regex = new RegExp(escapeRegex(text), "i");

            query.$or = [{ title: regex }, { description: regex }];
        }

        // Los próximos primero
        return EventModel.find(query).populate(POPULATE).sort({ startDate: 1 });
    }

    async getById(id) {
        if (!mongoose.isValidObjectId(id)) {
            throw new AppError(404, `No se encontro el evento con id: ${id}`);
        }

        const event = await EventModel.findById(id).populate(POPULATE);

        if (!event) {
            throw new AppError(404, `No se encontro el evento con id: ${id}`);
        }

        return event;
    }

    async assertSiteExists(siteId) {
        const exists = await SiteModel.exists({ _id: siteId });

        if (!exists) {
            throw new AppError(404, `No se encontro el sitio con id: ${siteId}`);
        }
    }

    async create(data, userId) {
        await this.assertSiteExists(data.site);

        const event = await EventModel.create({
            title: data.title.trim(),
            description: data.description?.trim() ?? "",
            site: data.site,
            startDate: new Date(data.startDate),
            price: data.price ?? 0,
            createdBy: userId
        });

        return this.getById(event.id);
    }

    async update(id, changes) {
        const event = await this.getById(id);

        if (changes.site !== undefined) {
            await this.assertSiteExists(changes.site);
            event.site = changes.site;
        }

        if (changes.title !== undefined) {
            event.title = changes.title.trim();
        }

        if (changes.description !== undefined) {
            event.description = changes.description.trim();
        }

        if (changes.startDate !== undefined) {
            event.startDate = new Date(changes.startDate);
        }

        if (changes.price !== undefined) {
            event.price = Number(changes.price);
        }

        await event.save();

        return this.getById(event.id);
    }

    async delete(id) {
        const event = await this.getById(id);

        await event.deleteOne();

        return event;
    }
}

module.exports = new EventsService();
