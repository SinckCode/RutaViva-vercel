"use strict";

const mongoose = require("mongoose");

const COSTS = ["gratuito", "de_pago"];

/* Sitio cultural: la "ubicación exacta" que pide la rúbrica.

   Se guarda como GeoJSON Point con las coordenadas en orden
   [longitud, latitud]. Leaflet trabaja al reves ([lat, lng]), así que el
   cambio de orden se hace en un solo lugar: al entrar, en el service;
   al salir, en el frontend. */
const siteSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "El nombre del sitio es obligatorio."],
            trim: true,
            minlength: [4, "El nombre debe tener al menos 4 caracteres."],
            maxlength: [90, "El nombre no debe superar los 90 caracteres."]
        },
        description: {
            type: String,
            default: "",
            trim: true,
            maxlength: [300, "La descripción no debe superar los 300 caracteres."]
        },
        category: {
            // Relación por referencia (ObjectId + populate)
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            required: [true, "El sitio debe pertenecer a una categoría."]
        },
        cost: {
            type: String,
            enum: COSTS,
            default: "gratuito"
        },
        schedule: {
            type: String,
            default: "",
            trim: true,
            maxlength: [80, "El horario no debe superar los 80 caracteres."]
        },
        location: {
            type: {
                type: String,
                enum: ["Point"],
                default: "Point"
            },
            coordinates: {
                // GeoJSON siempre guarda [longitud, latitud]
                type: [Number],
                required: [true, "El sitio necesita sus coordenadas."]
            }
        },
        createdBy: {
            // Relación por referencia: quien registro el sitio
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

// Indice geoespacial: habilita $geoWithin (filtro por zona) y $geoNear
siteSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("Site", siteSchema);
module.exports.COSTS = COSTS;
