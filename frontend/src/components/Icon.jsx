/* Icono de Material Symbols.

   La fuente se carga en index.html. El truco de esta familia es que el
   NOMBRE del icono va como contenido del elemento: <span>search</span>
   se dibuja como una lupa, no como la palabra "search".

   filled cambia el icono de contorno a relleno usando el eje variable
   FILL de la fuente. */
export default function Icon({ name, size, filled = false, className = "" }) {
    const classes = ["material-symbols-outlined", className];

    if (size === "sm") classes.push("icon-sm");
    if (size === "xs") classes.push("icon-xs");
    if (filled) classes.push("icon-filled");

    return (
        <span className={classes.join(" ").trim()} aria-hidden="true">
            {name}
        </span>
    );
}
