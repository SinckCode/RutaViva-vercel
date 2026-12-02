"use strict";

const express = require("express");

const authService = require("../services/auth.service");

const { validateRegister, validateLogin } = require("../middlewares/auth.validator");
const { authenticate } = require("../middlewares/auth.middleware");

const router = express.Router();

/* Estas dos rutas son las UNICAS públicas de toda la API: si estuvieran
   detras del middleware de autenticación, nadie podría entrar nunca. */

// POST /api/auth/register   -> crear cuenta
router.post("/register", validateRegister, async (req, res, next) => {
    try {
        const { user, token } = await authService.register(req.body);

        res.status(201).json({
            message: "Cuenta creada correctamente",
            data: { user, token }
        });
    } catch (error) {
        next(error);
    }
});

// POST /api/auth/login      -> iniciar sesión
router.post("/login", validateLogin, async (req, res, next) => {
    try {
        const { user, token } = await authService.login(req.body);

        res.status(200).json({
            message: "Sesión iniciada correctamente",
            data: { user, token }
        });
    } catch (error) {
        next(error);
    }
});

// GET /api/auth/me          -> perfil del token (ruta protegida)
router.get("/me", authenticate, async (req, res, next) => {
    try {
        const user = await authService.getProfile(req.user.id);

        res.status(200).json({ data: user });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
