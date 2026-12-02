"use strict";

/* Zonas turísticas de arranque.

   Cada zona trae su ANILLO EXTERIOR: una lista de pares [longitud, latitud]
   donde el último punto repite al primero para cerrar la figura.
   seed.js lo envuelve en el nivel extra que exige GeoJSON Polygon:
       coordinates: [ anillo ]

   Los vértices van en sentido antihorario, que es la convencion de GeoJSON
   para el contorno exterior.

   Estas tres zonas no se eligieron al azar: estan dibujadas de modo que
   contengan a los sitios del seed, para que el filtro por zona
   (?zone=<id>, resuelto con $geoWithin) devuelva resultados desde el
   primer arranque. */
const zones = [
    {
        name: "Centro Histórico",
        description: "Primer cuadro de la ciudad: catedral, portales, teatros y mercados tradicionales.",
        color: "#7a5af8",
        createdBy: "angel",
        coordinates: [
            [-101.6880, 21.1130],
            [-101.6730, 21.1140],
            [-101.6720, 21.1270],
            [-101.6790, 21.1310],
            [-101.6890, 21.1250],
            [-101.6880, 21.1130]
        ]
    },
    {
        name: "Corredor Forum Cultural",
        description: "Eje cultural moderno: Museo de Arte e Historia, Parque Explora y Poliforum.",
        color: "#1570ef",
        createdBy: "guillermo",
        coordinates: [
            [-101.6700, 21.1180],
            [-101.6440, 21.1180],
            [-101.6440, 21.1330],
            [-101.6700, 21.1330],
            [-101.6700, 21.1180]
        ]
    },
    {
        name: "Zona Norte Recreativa",
        description: "Area de parques y recreacion familiar al norte de la ciudad.",
        color: "#12b76a",
        createdBy: "giorgio",
        coordinates: [
            [-101.6700, 21.1380],
            [-101.6150, 21.1380],
            [-101.6150, 21.1680],
            [-101.6700, 21.1680],
            [-101.6700, 21.1380]
        ]
    }
];

module.exports = zones;
