"use strict";

/* Sitios culturales de León, Guanajuato.

   - "category" y "createdBy" son LLAVES de los otros seeds, no ObjectIds:
     seed.js las traduce antes de insertar.
   - Las coordenadas van en [longitud, latitud], que es el orden de GeoJSON.
     En León la longitud es negativa (~ -101.6) y la latitud positiva (~ 21.1).
     Si algun dia ves los marcadores en medio del oceano Indico, es que se
     invirtio el par en alguna parte. */
const sites = [
    {
        name: "Catedral Basílica de Nuestra Señora de la Luz",
        description: "Templo principal de la ciudad, iniciado en 1746 por los jesuitas y consagrado en 1866. Preside la Plaza de los Mártires del 2 de Enero.",
        category: "templo",
        cost: "gratuito",
        schedule: "Lunes a domingo 07:00 - 20:00",
        coordinates: [-101.6808, 21.1222],
        createdBy: "angel"
    },
    {
        name: "Templo Expiatorio del Sagrado Corazón de Jesús",
        description: "Obra neogotica cuya construccion comenzo en 1921 y continua hasta hoy. Debajo del templo se recorre una cripta con cientos de nichos.",
        category: "templo",
        cost: "gratuito",
        schedule: "Lunes a domingo 08:00 - 19:00",
        coordinates: [-101.6843, 21.1190],
        createdBy: "angel"
    },
    {
        name: "Teatro Manuel Doblado",
        description: "Teatro inaugurado en 1880, sede de la temporada de opera y de los principales festivales escenicos de la ciudad.",
        category: "teatro",
        cost: "de_pago",
        schedule: "Taquilla de martes a domingo 10:00 - 18:00",
        coordinates: [-101.6829, 21.1232],
        createdBy: "giorgio"
    },
    {
        name: "Arco de la Calzada",
        description: "Monumento de 1893 que marca la entrada a la Calzada de los Héroes. Es el símbolo más reconocible de León.",
        category: "monumento",
        cost: "gratuito",
        schedule: "Abierto las 24 horas",
        coordinates: [-101.6819, 21.1152],
        createdBy: "giorgio"
    },
    {
        name: "Museo de Arte e Historia de Guanajuato",
        description: "Museo del Forum Cultural Guanajuato, con exposiciones temporales de arte moderno y contemporaneo y una sala de historia regional.",
        category: "museo",
        cost: "de_pago",
        schedule: "Martes a domingo 11:00 - 19:00",
        coordinates: [-101.6628, 21.1265],
        createdBy: "guillermo"
    },
    {
        name: "Parque Explora",
        description: "Centro interactivo de ciencia con mas de 300 estaciones, planetario IMAX y jardin exterior.",
        category: "museo",
        cost: "de_pago",
        schedule: "Martes a domingo 10:00 - 19:00",
        coordinates: [-101.6641, 21.1282],
        createdBy: "guillermo"
    },
    {
        name: "Plaza de los Mártires del 2 de Enero",
        description: "Plaza principal del centro histórico, frente a la Catedral y al Palacio Municipal. Punto de reunion de las fiestas de la ciudad.",
        category: "parque",
        cost: "gratuito",
        schedule: "Abierto las 24 horas",
        coordinates: [-101.6812, 21.1227],
        createdBy: "samuel"
    },
    {
        name: "Mercado Aldama",
        description: "Mercado tradicional conocido por las enchiladas mineras, el caldo de oso y los dulces regionales.",
        category: "gastronomía",
        cost: "gratuito",
        schedule: "Lunes a domingo 07:00 - 18:00",
        coordinates: [-101.6786, 21.1245],
        createdBy: "samuel"
    },
    {
        name: "Poliforum León",
        description: "Recinto ferial y de convenciones donde se celebran la Feria Estatal de León y los grandes encuentros culturales.",
        category: "teatro",
        cost: "de_pago",
        schedule: "Según programación de eventos",
        coordinates: [-101.6501, 21.1238],
        createdBy: "angel"
    },
    {
        name: "Zoológico de León",
        description: "Parque zoologico con mas de 200 especies, lago navegable y tren panorámico. Uno de los espacios familiares mas visitados.",
        category: "parque",
        cost: "de_pago",
        schedule: "Martes a domingo 10:00 - 18:00",
        coordinates: [-101.6248, 21.1455],
        createdBy: "giorgio"
    },
    {
        name: "Parque Metropolitano de León",
        description: "El area verde mas grande de la ciudad: 350 hectareas con presa, ciclovía y senderos para caminata.",
        category: "parque",
        cost: "gratuito",
        schedule: "Lunes a domingo 06:00 - 19:00",
        coordinates: [-101.6552, 21.1593],
        createdBy: "guillermo"
    },
    {
        name: "Museo de la Ciudad de León",
        description: "Casa del siglo XIX convertida en museo, dedicada a la memoria urbana y a la industria del calzado y la curtiduria.",
        category: "museo",
        cost: "gratuito",
        schedule: "Martes a domingo 10:00 - 18:00",
        coordinates: [-101.6795, 21.1239],
        createdBy: "samuel"
    },
    {
        name: "Barrio Arriba",
        description: "Barrio fundacional de León, con calles empedradas, casas de adobe y talleres artesanales todavia en activo.",
        category: "monumento",
        cost: "gratuito",
        schedule: "Abierto las 24 horas",
        coordinates: [-101.6757, 21.1285],
        createdBy: "angel"
    },
    {
        name: "Templo de San Juan de Dios",
        description: "Templo del siglo XVIII levantado junto al antiguo hospital de la ciudad. Conserva su portada barroca original.",
        category: "templo",
        cost: "gratuito",
        schedule: "Lunes a domingo 08:00 - 19:00",
        coordinates: [-101.6771, 21.1258],
        createdBy: "guillermo"
    },
    {
        name: "Plaza Fundadores",
        description: "Explanada peatonal con la escultura de los fundadores de la villa, rodeada de portales y cafes del centro.",
        category: "parque",
        cost: "gratuito",
        schedule: "Abierto las 24 horas",
        coordinates: [-101.6801, 21.1216],
        createdBy: "giorgio"
    },
    {
        name: "Mercado de la Soledad",
        description: "Mercado popular con fondas de guacamayas, la torta mas representativa de León, y puestos de artesania en piel.",
        category: "gastronomía",
        cost: "gratuito",
        schedule: "Lunes a domingo 08:00 - 20:00",
        coordinates: [-101.6764, 21.1203],
        createdBy: "samuel"
    }
];

module.exports = sites;
