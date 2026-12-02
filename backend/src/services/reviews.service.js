"use strict";

const mongoose = require("mongoose");

const ReviewModel = require("../models/review.model");
const SiteModel = require("../models/site.model");
const AppError = require("../utils/appError");

const POPULATE = [
    { path: "site", select: "name" },
    { path: "user", select: "name email" }
];

class ReviewsService {
    /* Filtro: ?site= (id del sitio) o "all". */
    async getAll(filters = {}) {
        const { site = "all" } = filters;

        const query = {};

        if (site && site !== "all") {
            if (!mongoose.isValidObjectId(site)) {
                throw new AppError(400, 'El filtro site debe ser "all" o un id valido.');
            }

            query.site = site;
        }

        return ReviewModel.find(query).populate(POPULATE).sort({ createdAt: -1 });
    }

    async getById(id) {
        if (!mongoose.isValidObjectId(id)) {
            throw new AppError(404, `No se encontro la reseña con id: ${id}`);
        }

        const review = await ReviewModel.findById(id).populate(POPULATE);

        if (!review) {
            throw new AppError(404, `No se encontro la reseña con id: ${id}`);
        }

        return review;
    }

    async assertSiteExists(siteId) {
        const exists = await SiteModel.exists({ _id: siteId });

        if (!exists) {
            throw new AppError(404, `No se encontro el sitio con id: ${siteId}`);
        }
    }

    /* El autor sale del token, no del cuerpo de la petición. */
    async create(data, userId) {
        await this.assertSiteExists(data.site);

        const review = await ReviewModel.create({
            site: data.site,
            user: userId,
            rating: Number(data.rating),
            comment: data.comment?.trim() ?? ""
        });

        return this.getById(review.id);
    }

    /* Una reseña solo la puede editar o borrar quien la escribio, salvo que
       el que pide sea administrador. El id del autor se compara en texto
       porque uno es ObjectId y el otro viene del token como cadena. */
    assertCanModify(review, user) {
        const isOwner = review.user && review.user.id === user.id;
        const isAdmin = user.role === "admin";

        if (!isOwner && !isAdmin) {
            throw new AppError(403, "Solo puedes modificar tus propias reseñas.");
        }
    }

    async update(id, changes, user) {
        const review = await this.getById(id);

        this.assertCanModify(review, user);

        if (changes.site !== undefined) {
            await this.assertSiteExists(changes.site);
            review.site = changes.site;
        }

        if (changes.rating !== undefined) {
            review.rating = Number(changes.rating);
        }

        if (changes.comment !== undefined) {
            review.comment = changes.comment.trim();
        }

        await review.save();

        return this.getById(review.id);
    }

    async delete(id, user) {
        const review = await this.getById(id);

        this.assertCanModify(review, user);

        await review.deleteOne();

        return review;
    }
}

module.exports = new ReviewsService();
