"use strict";

const express = require("express");

const eventsService = require("../services/events.service");

const { validateEventPayload } = require("../middlewares/event.validator");

const router = express.Router();

// GET /api/events             -> listado (?search= &site=)
router.get("/", async (req, res, next) => {
    try {
        const events = await eventsService.getAll(req.query);

        res.status(200).json({
            count: events.length,
            data: events
        });
    } catch (error) {
        next(error);
    }
});

// GET /api/events/:id         -> detalle
router.get("/:id", async (req, res, next) => {
    try {
        const event = await eventsService.getById(req.params.id);

        res.status(200).json({ data: event });
    } catch (error) {
        next(error);
    }
});

// POST /api/events            -> crear
router.post("/", validateEventPayload(), async (req, res, next) => {
    try {
        const event = await eventsService.create(req.body, req.user.id);

        res.status(201).json({
            message: "Evento creado correctamente",
            data: event
        });
    } catch (error) {
        next(error);
    }
});

// PATCH /api/events/:id       -> actualizacion parcial
router.patch("/:id", validateEventPayload({ partial: true }), async (req, res, next) => {
    try {
        const event = await eventsService.update(req.params.id, req.body);

        res.status(200).json({
            message: "Evento actualizado correctamente",
            data: event
        });
    } catch (error) {
        next(error);
    }
});

// DELETE /api/events/:id      -> eliminar
router.delete("/:id", async (req, res, next) => {
    try {
        const event = await eventsService.delete(req.params.id);

        res.status(200).json({
            message: "Evento eliminado correctamente",
            data: event
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
