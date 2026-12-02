"use strict";

const mongoose = require("mongoose");

const ROLES = ["admin", "visitante"];

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "El nombre es obligatorio."],
            trim: true,
            minlength: [3, "El nombre debe tener al menos 3 caracteres."],
            maxlength: [60, "El nombre no debe superar los 60 caracteres."]
        },
        email: {
            type: String,
            required: [true, "El correo es obligatorio."],
            // unique crea un indice único: MongoDB rechaza un segundo documento
            // con el mismo correo y lanza el error 11000 (lo traduce el handler)
            unique: true,
            trim: true,
            lowercase: true,
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "El correo no tiene un formato valido."]
        },
        password: {
            type: String,
            required: [true, "La contraseña es obligatoria."],
            // Aquí NUNCA se guarda la contraseña en claro: se guarda el hash
            // de bcrypt, que mide 60 caracteres.
            // select: false -> las consultas no la traen salvo que se pida.
            select: false
        },
        role: {
            type: String,
            enum: ROLES,
            default: "visitante"
        },
        // Fecha del último inicio de sesión correcto. null = nunca ha entrado.
        lastLoginAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true,

        toJSON: {
            versionKey: false,
            transform(doc, ret) {
                ret.id = ret._id.toString();
                delete ret._id;
                // Cinturon y tirantes: aunque alguien pida el campo,
                // el hash jamas sale en una respuesta JSON.
                delete ret.password;
                return ret;
            }
        }
    }
);

module.exports = mongoose.model("User", userSchema);
module.exports.ROLES = ROLES;
