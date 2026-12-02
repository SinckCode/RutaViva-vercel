"use strict";

const express = require("express");

const sitesService = require("../services/sites.service");

const {
    validateSitePayload,
    validateSiteQuery,
    validateRadiusQuery
} = require("../middlewares/site.validator");

const router = express.Router();

/* El router no sabe nada de MongoDB: recibe la petición, llama al service y
   arma la respuesta. Cualquier error se manda al errorHandler con next(). */

// GET /api/sites              -> listado con filtros
router.get("/", validateSiteQuery, async (req, res, next) => {
    try {
        const sites = await sitesService.getAll(req.query);

        res.status(200).json({
            count: sites.length,
            data: sites
        });
    } catch (error) {
        next(error);
    }
});

// GET /api/sites/stats        -> va antes de "/:id" o esa ruta lo capturaria
router.get("/stats", async (req, res, next) => {
    try {
        const stats = await sitesService.getStats();

        res.status(200).json({ data: stats });
    } catch (error) {
        next(error);
    }
});

// GET /api/sites/geojson      -> también va antes de "/:id"
router.get("/geojson", validateSiteQuery, async (req, res, next) => {
    try {
        const geoJSON = await sitesService.getGeoJSON(req.query);

        res.status(200).json(geoJSON);
    } catch (error) {
        next(error);
    }
});

// GET /api/sites/radius?lat=&lon=&radiusInMeters=
//                             -> sitios cercanos, del mas cercano al mas lejano.
//                                También va antes de "/:id": si no, Express
//                                tomaria "radius" como un id y responderia 404.
router.get("/radius", validateRadiusQuery, async (req, res, next) => {
    try {
        const { lat, lon, radiusInMeters } = req.query;
        const sites = await sitesService.getByRadius(lat, lon, radiusInMeters);

        res.status(200).json({
            count: sites.length,
            data: sites
        });
    } catch (error) {
        next(error);
    }
});

// GET /api/sites/:id          -> detalle
router.get("/:id", async (req, res, next) => {
    try {
        const site = await sitesService.getById(req.params.id);

        res.status(200).json({ data: site });
    } catch (error) {
        next(error);
    }
});

// POST /api/sites             -> crear
router.post("/", validateSitePayload(), async (req, res, next) => {
    try {
        // req.user lo dejo el middleware authenticate al verificar el token
        const site = await sitesService.create(req.body, req.user.id);

        res.status(201).json({
            message: "Sitio registrado correctamente",
            data: site
        });
    } catch (error) {
        next(error);
    }
});

// PATCH /api/sites/:id        -> actualizacion parcial
router.patch("/:id", validateSitePayload({ partial: true }), async (req, res, next) => {
    try {
        const site = await sitesService.update(req.params.id, req.body);

        res.status(200).json({
            message: "Sitio actualizado correctamente",
            data: site
        });
    } catch (error) {
        next(error);
    }
});

// DELETE /api/sites/:id       -> eliminar
router.delete("/:id", async (req, res, next) => {
    try {
        const site = await sitesService.delete(req.params.id);

        res.status(200).json({
            message: "Sitio eliminado correctamente",
            data: site
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
