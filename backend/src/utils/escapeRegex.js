"use strict";

/* Neutraliza los caracteres especiales de una expresion regular para que el
   texto que escribe el usuario en ?search se busque de forma literal.

   Sin esto, una busqueda como "Teatro (centro)" rompe la consulta: los
   parentesis se interpretarian como un grupo de captura. Peor todavia, un
   texto como "(((" lanzaría una excepcion al construir la RegExp y la
   petición acabaria en un 500.

   La sustitucion antepone una barra invertida a cada caracter especial:
       "Teatro (centro)"  ->  "Teatro \(centro\)"                            */
function escapeRegex(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

module.exports = escapeRegex;
