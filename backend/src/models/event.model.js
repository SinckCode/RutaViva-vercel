"use strict";

const mongoose = require("mongoose");

/* CRUD interno 2 de 3.
   Un evento cultural ocurre en un sitio: relación Event -> Site por ObjectId.
   Además guarda quien lo registro: Event -> User. */
const eventSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "El título del evento es obligatorio."],
            trim: true,
            minlength: [4, "El título debe tener al menos 4 caracteres."],
            maxlength: [100, "El título no debe superar los 100 caracteres."]
        },
        description: {
            type: String,
            default: "",
            trim: true,
            maxlength: [300, "La descripción no debe superar los 300 caracteres."]
        },
        site: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Site",
            required: [true, "El evento debe estar ligado a un sitio."]
        },
        startDate: {
            type: Date,
            required: [true, "La fecha de inicio es obligatoria."]
        },
        price: {
            type: Number,
            default: 0,
            min: [0, "El precio no puede ser negativo."],
            max: [10000, "El precio no puede superar los 10000."]
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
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

module.exports = mongoose.model("Event", eventSchema);
