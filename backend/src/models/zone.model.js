"use strict";

const mongoose = require("mongoose");

/* Zona turística: un polígono dibujado sobre el mapa.

   GeoJSON Polygon guarda las coordenadas en TRES niveles de arreglo:
       [ anillo1, anillo2, ... ]  -> cada anillo es [ [lng,lat], [lng,lat], ...]
   El primer anillo es el contorno exterior; los siguientes serian huecos.
   Aquí solo se usa el primero.

   Dos reglas que MongoDB exige y que se validan en el middleware:
     1. El orden de cada par es [longitud, latitud] (al reves que en Leaflet).
     2. El anillo debe estar CERRADO: el último punto es igual al primero. */
const zoneSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "El nombre de la zona es obligatorio."],
            trim: true,
            minlength: [3, "El nombre debe tener al menos 3 caracteres."],
            maxlength: [60, "El nombre no debe superar los 60 caracteres."]
        },
        description: {
            type: String,
            default: "",
            trim: true,
            maxlength: [200, "La descripción no debe superar los 200 caracteres."]
        },
        color: {
            type: String,
            default: "#7a5af8",
            trim: true,
            match: [/^#[0-9a-fA-F]{6}$/, "El color debe ser hexadecimal, por ejemplo #7a5af8."]
        },
        area: {
            type: {
                type: String,
                enum: ["Polygon"],
                default: "Polygon"
            },
            coordinates: {
                // [ [ [lng, lat], [lng, lat], ... , [lng, lat] ] ]
                type: [[[Number]]],
                required: [true, "La zona necesita sus vértices."]
            }
        },
        createdBy: {
            // Relación por referencia: quien dibujo la zona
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

// Sin este indice MongoDB no puede resolver $geoWithin sobre el polígono
zoneSchema.index({ area: "2dsphere" });

module.exports = mongoose.model("Zone", zoneSchema);
