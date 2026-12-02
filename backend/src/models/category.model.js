"use strict";

const mongoose = require("mongoose");

/* CRUD interno 1 de 3.
   Una categoría agrupa sitios culturales (Museo, Templo, Teatro...).
   Es el lado "uno" de la relación: cada Site guarda un ObjectId que apunta
   a una Category, y el service lo resuelve con populate(). */
const categorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "El nombre de la categoría es obligatorio."],
            unique: true,
            trim: true,
            minlength: [3, "El nombre debe tener al menos 3 caracteres."],
            maxlength: [40, "El nombre no debe superar los 40 caracteres."]
        },
        description: {
            type: String,
            default: "",
            trim: true,
            maxlength: [200, "La descripción no debe superar los 200 caracteres."]
        },
        color: {
            type: String,
            required: [true, "El color es obligatorio."],
            trim: true,
            // Color hexadecimal: se usa tal cual para pintar el marcador
            match: [/^#[0-9a-fA-F]{6}$/, "El color debe ser hexadecimal, por ejemplo #1570ef."]
        },
        icon: {
            type: String,
            default: "📍",
            trim: true,
            maxlength: [4, "El icono debe ser un solo emoji."]
        }
    },
    {
        timestamps: true,

        toJSON: {
            versionKey: false,
            transform(doc, ret) {
                ret.id = ret._id.toString();
                delete ret._id;
                return ret;
            }
        }
    }
);

module.exports = mongoose.model("Category", categorySchema);
