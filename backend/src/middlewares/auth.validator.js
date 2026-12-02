"use strict";

const AppError = require("../utils/appError");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const REGISTER_FIELDS = ["name", "email", "password"];
const LOGIN_FIELDS = ["email", "password"];

/* Valida el cuerpo de POST /api/auth/register */
function validateRegister(req, res, next) {
    const body = req.body || {};
    const errors = [];

    if (typeof body.name !== "string" || body.name.trim().length < 3) {
        errors.push("El nombre debe ser texto de al menos 3 caracteres.");
    } else if (body.name.trim().length > 60) {
        errors.push("El nombre no debe superar los 60 caracteres.");
    }

    if (typeof body.email !== "string" || !EMAIL_REGEX.test(body.email.trim())) {
        errors.push("El correo no tiene un formato valido.");
    }

    if (typeof body.password !== "string" || body.password.length < 8) {
        errors.push("La contraseña debe tener al menos 8 caracteres.");
    } else if (body.password.length > 72) {
        // bcrypt ignora todo lo que pase de 72 bytes: mejor avisar
        errors.push("La contraseña no debe superar los 72 caracteres.");
    }

    const unknownFields = Object.keys(body).filter(
        (field) => !REGISTER_FIELDS.includes(field)
    );

    if (unknownFields.length > 0) {
        errors.push(`Campos no permitidos: ${unknownFields.join(", ")}.`);
    }

    if (errors.length > 0) {
        return next(new AppError(400, "La información enviada no es valida.", errors));
    }

    next();
}

/* Valida el cuerpo de POST /api/auth/login */
function validateLogin(req, res, next) {
    const body = req.body || {};
    const errors = [];

    if (typeof body.email !== "string" || body.email.trim() === "") {
        errors.push("Debes enviar el correo.");
    }

    if (typeof body.password !== "string" || body.password === "") {
        errors.push("Debes enviar la contraseña.");
    }

    const unknownFields = Object.keys(body).filter(
        (field) => !LOGIN_FIELDS.includes(field)
    );

    if (unknownFields.length > 0) {
        errors.push(`Campos no permitidos: ${unknownFields.join(", ")}.`);
    }

    if (errors.length > 0) {
        return next(new AppError(400, "La información enviada no es valida.", errors));
    }

    next();
}

module.exports = {
    validateRegister,
    validateLogin
};
