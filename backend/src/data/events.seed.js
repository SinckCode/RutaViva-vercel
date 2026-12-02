"use strict";

/* Eventos culturales de arranque.

   "site" es el NOMBRE del sitio tal como aparece en sites.seed.js, y
   "createdBy" la llave del usuario. seed.js traduce los dos a ObjectId. */
const events = [
    {
        title: "Temporada de Ópera de León",
        description: "Funciones de opera con la Orquesta Sinfónica del Bajío y solistas invitados.",
        site: "Teatro Manuel Doblado",
        startDate: "2026-02-14T20:00:00.000Z",
        price: 450,
        createdBy: "giorgio"
    },
    {
        title: "Noche de Museos",
        description: "Apertura nocturna gratuita con visitas guiadas y música en vivo en el vestibulo.",
        site: "Museo de Arte e Historia de Guanajuato",
        startDate: "2026-03-07T01:00:00.000Z",
        price: 0,
        createdBy: "guillermo"
    },
    {
        title: "Festival Internacional del Globo - Sede urbana",
        description: "Actividades de divulgación y talleres para público infantil durante el festival.",
        site: "Parque Explora",
        startDate: "2026-11-14T15:00:00.000Z",
        price: 120,
        createdBy: "guillermo"
    },
    {
        title: "Feria Estatal de León",
        description: "Palenque, teatro del pueblo y exposición ganadera en el recinto ferial.",
        site: "Poliforum León",
        startDate: "2027-01-09T18:00:00.000Z",
        price: 80,
        createdBy: "angel"
    },
    {
        title: "Vía Recreativa Dominical",
        description: "Cierre vial para ciclistas y corredores, con modulos de prestamo de bicicleta.",
        site: "Parque Metropolitano de León",
        startDate: "2026-12-06T14:00:00.000Z",
        price: 0,
        createdBy: "samuel"
    },
    {
        title: "Ruta guiada por el Centro Histórico",
        description: "Recorrido a pie de dos horas por la catedral, los portales y el Barrio Arriba.",
        site: "Plaza de los Mártires del 2 de Enero",
        startDate: "2026-12-13T17:00:00.000Z",
        price: 150,
        createdBy: "angel"
    },
    {
        title: "Muestra de cocina tradicional leonesa",
        description: "Degustacion de guacamayas, caldo de oso y nieves de garrafa con cocineras locales.",
        site: "Mercado de la Soledad",
        startDate: "2026-12-20T16:00:00.000Z",
        price: 90,
        createdBy: "samuel"
    },
    {
        title: "Concierto navideño en la cripta",
        description: "Coro de cámara en el interior del Templo Expiatorio. Aforo limitado.",
        site: "Templo Expiatorio del Sagrado Corazón de Jesús",
        startDate: "2026-12-24T02:00:00.000Z",
        price: 0,
        createdBy: "giorgio"
    }
];

module.exports = events;
