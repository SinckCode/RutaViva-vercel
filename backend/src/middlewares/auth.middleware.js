"use strict";

const jwt = require("jsonwebtoken");

const AppError = require("../utils/appError");

/* Portero de la API.

   Lee la cabecera  Authorization: Bearer <token>, verifica la firma del token
   con JWT_SECRET y, si todo cuadra, deja el usuario en req.user para que los
   routers y services sepan quien esta pidiendo.

   Si no hay token o el token no sirve, responde 401 y la petición no avanza.
   Esto es lo que hace que "sin iniciar sesión no se puede entrar". */
function authenticate(req, res, next) {
    const header = req.headers.authorization || "";

    if (!header.startsWith("Bearer ")) {
        return next(
            new AppError(401, "Falta el token de sesión. Inicia sesión para continuar.")
        );
    }

    // "Bearer eyJhbGciOi..." -> nos quedamos con lo que va después del espacio
    const token = header.slice(7).trim();

    if (!token) {
        return next(new AppError(401, "El token de sesión viene vacío."));
    }

    try {
        // Si la firma no coincide o el token caduco, verify() lanza.
        // El error.handler traduce ese error a un 401 legible.
        const payload = jwt.verify(token, process.env.JWT_SECRET);

        req.user = {
            id: payload.sub,
            name: payload.name,
            email: payload.email,
            role: payload.role
        };

        next();
    } catch (error) {
        next(error);
    }
}

module.exports = { authenticate };
