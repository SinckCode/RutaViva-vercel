"use strict";

/* Categorías de arranque.

   La propiedad "key" no se guarda en MongoDB: sirve para que los otros seeds
   puedan decir  category: "museo"  en vez de escribir un ObjectId que
   todavia no existe. El script seed.js traduce esas llaves a los _id reales
   después de insertar las categorías. */
const categories = [
    {
        key: "museo",
        name: "Museo",
        description: "Recintos con acervo permanente o exposiciones temporales",
        color: "#7a5af8",
        icon: "🏛️"
    },
    {
        key: "templo",
        name: "Templo",
        description: "Arquitectura religiosa de valor histórico",
        color: "#f79009",
        icon: "⛪"
    },
    {
        key: "teatro",
        name: "Teatro y escena",
        description: "Foros, teatros y espacios de artes escénicas",
        color: "#d92d20",
        icon: "🎭"
    },
    {
        key: "parque",
        name: "Parque y plaza",
        description: "Espacios públicos abiertos y áreas verdes",
        color: "#12b76a",
        icon: "🌳"
    },
    {
        key: "monumento",
        name: "Monumento",
        description: "Hitos urbanos, esculturas y arquitectura emblemática",
        color: "#1570ef",
        icon: "🗿"
    },
    {
        key: "gastronomía",
        name: "Gastronomía",
        description: "Mercados y puntos de cocina tradicional leonesa",
        color: "#ee46bc",
        icon: "🍽️"
    }
];

module.exports = categories;
