"use strict";

const mongoose = require("mongoose");

/* CRUD interno 3 de 3.
   Reseña de un visitante sobre un sitio.
   Dos relaciones por referencia: Review -> Site  y  Review -> User. */
const reviewSchema = new mongoose.Schema(
    {
        site: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Site",
            required: [true, "La reseña debe estar ligada a un sitio."]
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        rating: {
            type: Number,
            required: [true, "La calificacion es obligatoria."],
            min: [1, "La calificacion minima es 1."],
            max: [5, "La calificacion maxima es 5."]
        },
        comment: {
            type: String,
            default: "",
            trim: true,
            maxlength: [300, "El comentario no debe superar los 300 caracteres."]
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

// Un usuario solo puede reseñar una vez cada sitio. El indice unico
// compuesto lo impone en la base; si se intenta repetir, MongoDB lanza
// el error 11000 y el errorHandler ya lo traduce a un 409.
reviewSchema.index({ site: 1, user: 1 }, { unique: true });

module.exports = mongoose.model("Review", reviewSchema);
