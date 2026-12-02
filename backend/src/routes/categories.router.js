"use strict";

const express = require("express");

const categoriesService = require("../services/categories.service");

const { validateCategoryPayload } = require("../middlewares/category.validator");

const router = express.Router();

// GET /api/categories           -> listado (?search=)
router.get("/", async (req, res, next) => {
    try {
        const categories = await categoriesService.getAll(req.query);

        res.status(200).json({
            count: categories.length,
            data: categories
        });
    } catch (error) {
        next(error);
    }
});

// GET /api/categories/:id       -> detalle
router.get("/:id", async (req, res, next) => {
    try {
        const category = await categoriesService.getById(req.params.id);

        res.status(200).json({ data: category });
    } catch (error) {
        next(error);
    }
});

// POST /api/categories          -> crear
router.post("/", validateCategoryPayload(), async (req, res, next) => {
    try {
        const category = await categoriesService.create(req.body);

        res.status(201).json({
            message: "Categoría creada correctamente",
            data: category
        });
    } catch (error) {
        next(error);
    }
});

// PATCH /api/categories/:id     -> actualizacion parcial
router.patch("/:id", validateCategoryPayload({ partial: true }), async (req, res, next) => {
    try {
        const category = await categoriesService.update(req.params.id, req.body);

        res.status(200).json({
            message: "Categoría actualizada correctamente",
            data: category
        });
    } catch (error) {
        next(error);
    }
});

// DELETE /api/categories/:id    -> eliminar
router.delete("/:id", async (req, res, next) => {
    try {
        const category = await categoriesService.delete(req.params.id);

        res.status(200).json({
            message: "Categoría eliminada correctamente",
            data: category
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
