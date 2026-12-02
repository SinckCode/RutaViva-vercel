"use strict";

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const UserModel = require("../models/user.model");
const AppError = require("../utils/appError");

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;

class AuthService {
    /* Firma el token que el frontend guardará y mandara en cada petición.

       El payload es público (cualquiera puede decodificarlo en jwt.io), así
       que ahi solo va información no sensible: id, nombre, correo y rol.
       Lo que NADIE puede falsificar es la firma, porque depende de
       JWT_SECRET, que solo conoce el servidor. */
    signToken(user) {
        return jwt.sign(
            {
                sub: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || "8h" }
        );
    }

    /* Registro de una cuenta nueva.

       La contraseña NUNCA se guarda tal cual: bcrypt.hash() genera una sal
       aleatoria, la mezcla con la contraseña y aplica el algoritmo 2^10 veces.
       El resultado es una cadena de 60 caracteres que no se puede revertir.
       Dos usuarios con la misma contraseña terminan con hashes distintos,
       porque la sal es distinta. */
    async register(data) {
        const email = String(data.email).trim().toLowerCase();

        // Se comprueba antes para dar un mensaje claro en vez del error 11000
        const existing = await UserModel.findOne({ email });

        if (existing) {
            throw new AppError(409, "Ya existe una cuenta registrada con ese correo.");
        }

        const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);

        const user = await UserModel.create({
            name: String(data.name).trim(),
            email,
            password: passwordHash,
            role: "visitante"
        });

        return {
            user,
            token: this.signToken(user)
        };
    }

    /* Inicio de sesión.

       El esquema tiene password con select: false, así que hay que pedirlo
       explicitamente con .select("+password") para poder compararlo.

       bcrypt.compare() vuelve a aplicar el algoritmo a la contraseña que
       escribio el usuario usando la sal que viene dentro del hash guardado,
       y compara los resultados. En ningun momento se descifra nada.

       El mensaje de error es el mismo si el correo no existe o si la
       contraseña esta mal: si fueran distintos, cualquiera podría averiguar
       que correos estan registrados. */
    async login(data) {
        const email = String(data.email).trim().toLowerCase();

        const user = await UserModel.findOne({ email }).select("+password");

        if (!user) {
            throw new AppError(401, "Correo o contraseña incorrectos.");
        }

        const passwordMatches = await bcrypt.compare(data.password, user.password);

        if (!passwordMatches) {
            throw new AppError(401, "Correo o contraseña incorrectos.");
        }

        /* Se registra el acceso solo cuando la contraseña ya fue validada.
           user trae el hash por el .select("+password"), pero save() no lo
           vuelve a cifrar: no hay hook pre("save") y ese campo no cambió,
           así que Mongoose solo escribe lastLoginAt (y updatedAt). */
        user.lastLoginAt = new Date();
        await user.save();

        return {
            user,
            token: this.signToken(user)
        };
    }

    /* Devuelve el perfil del usuario que trae el token.
       El frontend lo usa al recargar la página para saber si la sesión
       guardada en localStorage sigue siendo valida. */
    async getProfile(userId) {
        const user = await UserModel.findById(userId);

        if (!user) {
            throw new AppError(401, "La cuenta de esta sesión ya no existe.");
        }

        return user;
    }
}

module.exports = new AuthService();
