"use strict";

const express = require("express");

const reviewsService = require("../services/reviews.service");

const { validateReviewPayload } = require("../middlewares/review.validator");

const router = express.Router();

// GET /api/reviews            -> listado (?site=)
router.get("/", async (req, res, next) => {
    try {
        const reviews = await reviewsService.getAll(req.query);

        res.status(200).json({
            count: reviews.length,
            data: reviews
        });
    } catch (error) {
        next(error);
    }
});

// GET /api/reviews/:id        -> detalle
router.get("/:id", async (req, res, next) => {
    try {
        const review = await reviewsService.getById(req.params.id);

        res.status(200).json({ data: review });
    } catch (error) {
        next(error);
    }
});

// POST /api/reviews           -> crear (el autor sale del token)
router.post("/", validateReviewPayload(), async (req, res, next) => {
    try {
        const review = await reviewsService.create(req.body, req.user.id);

        res.status(201).json({
            message: "Reseña publicada correctamente",
            data: review
        });
    } catch (error) {
        next(error);
    }
});

// PATCH /api/reviews/:id      -> solo el autor o un admin
router.patch("/:id", validateReviewPayload({ partial: true }), async (req, res, next) => {
    try {
        const review = await reviewsService.update(req.params.id, req.body, req.user);

        res.status(200).json({
            message: "Reseña actualizada correctamente",
            data: review
        });
    } catch (error) {
        next(error);
    }
});

// DELETE /api/reviews/:id     -> solo el autor o un admin
router.delete("/:id", async (req, res, next) => {
    try {
        const review = await reviewsService.delete(req.params.id, req.user);

        res.status(200).json({
            message: "Reseña eliminada correctamente",
            data: review
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
