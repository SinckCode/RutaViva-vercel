"use strict";

const express = require("express");

const zonesService = require("../services/zones.service");

const { validateZonePayload } = require("../middlewares/zone.validator");

const router = express.Router();

// GET /api/zones              -> listado (?search=)
router.get("/", async (req, res, next) => {
    try {
        const zones = await zonesService.getAll(req.query);

        res.status(200).json({
            count: zones.length,
            data: zones
        });
    } catch (error) {
        next(error);
    }
});

// GET /api/zones/geojson      -> va antes de "/:id"
router.get("/geojson", async (req, res, next) => {
    try {
        const geoJSON = await zonesService.getGeoJSON(req.query);

        res.status(200).json(geoJSON);
    } catch (error) {
        next(error);
    }
});

// GET /api/zones/:id          -> detalle
router.get("/:id", async (req, res, next) => {
    try {
        const zone = await zonesService.getById(req.params.id);

        res.status(200).json({ data: zone });
    } catch (error) {
        next(error);
    }
});

// POST /api/zones             -> crear (la dibuja el usuario con Geoman)
router.post("/", validateZonePayload(), async (req, res, next) => {
    try {
        const zone = await zonesService.create(req.body, req.user.id);

        res.status(201).json({
            message: "Zona guardada correctamente",
            data: zone
        });
    } catch (error) {
        next(error);
    }
});

// PATCH /api/zones/:id        -> actualizacion parcial
router.patch("/:id", validateZonePayload({ partial: true }), async (req, res, next) => {
    try {
        const zone = await zonesService.update(req.params.id, req.body);

        res.status(200).json({
            message: "Zona actualizada correctamente",
            data: zone
        });
    } catch (error) {
        next(error);
    }
});

// DELETE /api/zones/:id       -> eliminar
router.delete("/:id", async (req, res, next) => {
    try {
        const zone = await zonesService.delete(req.params.id);

        res.status(200).json({
            message: "Zona eliminada correctamente",
            data: zone
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
