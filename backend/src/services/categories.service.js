"use strict";

const mongoose = require("mongoose");

const CategoryModel = require("../models/category.model");
const SiteModel = require("../models/site.model");
const AppError = require("../utils/appError");
const escapeRegex = require("../utils/escapeRegex");

class CategoriesService {
    /* Listado, con busqueda opcional por nombre o descripción. */
    async getAll(filters = {}) {
        const { search = "" } = filters;

        const query = {};
        const text = String(search).trim();

        if (text) {
            const regex = new RegExp(escapeRegex(text), "i");

            query.$or = [{ name: regex }, { description: regex }];
        }

        return CategoryModel.find(query).sort({ name: 1 });
    }

    async getById(id) {
        if (!mongoose.isValidObjectId(id)) {
            throw new AppError(404, `No se encontro la categoría con id: ${id}`);
        }

        const category = await CategoryModel.findById(id);

        if (!category) {
            throw new AppError(404, `No se encontro la categoría con id: ${id}`);
        }

        return category;
    }

    async create(data) {
        return CategoryModel.create({
            name: data.name.trim(),
            description: data.description?.trim() ?? "",
            color: data.color.trim(),
            icon: data.icon?.trim() || "📍"
        });
    }

    async update(id, changes) {
        const category = await this.getById(id);

        if (changes.name !== undefined) {
            category.name = changes.name.trim();
        }

        if (changes.description !== undefined) {
            category.description = changes.description.trim();
        }

        if (changes.color !== undefined) {
            category.color = changes.color.trim();
        }

        if (changes.icon !== undefined) {
            category.icon = changes.icon.trim();
        }

        // save() dispara las validaciones del esquema y actualiza updatedAt
        await category.save();

        return category;
    }

    /* Borrar una categoría que todavia tiene sitios dejaria esos sitios
       apuntando a un ObjectId inexistente: populate devolveria null y la
       tabla se quedaria sin el nombre de la categoría.
       Por eso se bloquea y se avisa cuantos sitios la estan usando. */
    async delete(id) {
        const category = await this.getById(id);

        const sitesUsing = await SiteModel.countDocuments({ category: category._id });

        if (sitesUsing > 0) {
            throw new AppError(
                409,
                `No se puede eliminar la categoría "${category.name}" porque ${sitesUsing} sitio(s) la estan usando.`,
                ["Cambia esos sitios de categoría o eliminalos primero."]
            );
        }

        await category.deleteOne();

        return category;
    }
}

module.exports = new CategoriesService();
