"use strict";

/* Usuarios de arranque.

   OJO: aquí la contraseña va EN CLARO solo porque este archivo nunca llega a
   MongoDB tal cual. El script seed.js pasa cada una por bcrypt antes de
   insertarla, igual que haria el registro desde la aplicación.

   La primera cuenta es la que se entrega al profesor para revisar. */
const users = [
    {
        key: "demo",
        name: "Profesor Invitado",
        email: "profesor@rutaviva.mx",
        password: "RutaViva2026",
        role: "admin"
    },
    {
        key: "giorgio",
        name: "Giorgio Lissandro Téllez Barrón",
        email: "giorgio@rutaviva.mx",
        password: "RutaViva2026",
        role: "admin"
    },
    {
        key: "guillermo",
        name: "Guillermo Hernández Pérez",
        email: "guillermo@rutaviva.mx",
        password: "RutaViva2026",
        role: "admin"
    },
    {
        key: "samuel",
        name: "Samuel Yoshua Guzmán Gutiérrez",
        email: "samuel@rutaviva.mx",
        password: "RutaViva2026",
        role: "admin"
    },
    {
        key: "angel",
        name: "Ángel David Onesto Frías",
        email: "angel@rutaviva.mx",
        password: "RutaViva2026",
        role: "admin"
    },
    {
        key: "visitante",
        name: "María Visitante",
        email: "visitante@rutaviva.mx",
        password: "Visitante2026",
        role: "visitante"
    }
];

module.exports = users;
