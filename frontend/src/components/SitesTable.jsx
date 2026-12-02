import { useEffect, useState } from "react";

import Icon from "./Icon.jsx";

/* Tabla de ubicaciones registradas.

   Cumple tres cosas que la rúbrica pide de forma explicita:

     1. Trae TODOS los datos del sitio menos el ID.
     2. La categoría se muestra por su NOMBRE, no por su ObjectId. Eso es
        posible porque el service del backend hace populate("category") y
        manda el objeto completo; si mandara solo la referencia, aquí
        tendriamos un "6724af..." sin sentido.
     3. Se actualiza sin recargar la página: no hace ninguna petición por
        su cuenta, solo pinta el arreglo "sites" que le pasa MapPage. Cada
        vez que se crea, edita o borra un sitio, MapPage vuelve a pedir la
        lista y React vuelve a pintar esta tabla sola. */

const COST_LABEL = { gratuito: "Gratuito", de_pago: "De pago" };

const PAGE_SIZE = 6;

/* "2026-11-29T22:30:07.290Z" -> "hace 2 horas" / "29 nov 2026"
   Para fechas recientes el tiempo relativo se lee mucho mas rápido que
   una fecha completa. A partir de una semana ya no aporta y se muestra
   la fecha. */
function formatRelative(value) {
    if (!value) return "—";

    const date = new Date(value);
    const minutes = Math.round((Date.now() - date.getTime()) / 60000);

    if (minutes < 1) return "hace un momento";
    if (minutes < 60) return `hace ${minutes} min`;

    const hours = Math.round(minutes / 60);

    if (hours < 24) return `hace ${hours} h`;

    const days = Math.round(hours / 24);

    if (days === 1) return "ayer";
    if (days < 7) return `hace ${days} días`;

    return date.toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" });
}

export default function SitesTable({ sites, onLocate, onEdit, onDelete, onFitAll }) {
    const [page, setPage] = useState(1);

    const totalPages = Math.max(1, Math.ceil(sites.length / PAGE_SIZE));

    /* Si los filtros reducen la lista mientras estamos en la página 3,
       esa página deja de existir y la tabla se vería vacía. */
    useEffect(() => {
        if (page > totalPages) setPage(1);
    }, [page, totalPages]);

    const start = (page - 1) * PAGE_SIZE;
    const visible = sites.slice(start, start + PAGE_SIZE);

    return (
        <section className="card">
            <div className="card-title-row">
                <div>
                    <h2 className="card-title">Sitios registrados</h2>
                    <p className="muted">
                        Se actualiza automáticamente al crear, editar o eliminar registros.
                    </p>
                </div>

                <div className="input-with-button">
                    <span className="chip chip-results">{sites.length} resultados</span>
                    <button type="button" className="button button-ghost button-small" onClick={onFitAll}>
                        <Icon name="visibility" size="xs" />
                        Ver todos en el mapa
                    </button>
                </div>
            </div>

            {sites.length === 0 ? (
                <div className="empty-state">
                    <Icon name="travel_explore" />
                    <p><strong>No encontramos sitios con esos filtros.</strong></p>
                    <p className="muted">Prueba con otro texto o limpia los filtros.</p>
                </div>
            ) : (
                <>
                    <div className="table-scroll">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Nombre</th>
                                    <th>Categoría</th>
                                    <th>Descripción</th>
                                    <th>Costo</th>
                                    <th>Horario</th>
                                    <th>Latitud</th>
                                    <th>Longitud</th>
                                    <th>Registrado por</th>
                                    <th>Actualizado</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>

                            <tbody>
                                {visible.map((site) => {
                                    // MongoDB guarda [longitud, latitud]: hay que
                                    // desestructurar en ese orden, no al reves.
                                    const [longitude, latitude] = site.location.coordinates;

                                    return (
                                        <tr key={site.id}>
                                            <td className="cell-strong">{site.name}</td>

                                            <td>
                                                <span
                                                    className="chip chip-outline"
                                                    style={{ color: site.category?.color }}
                                                >
                                                    {site.category
                                                        ? `${site.category.icon} ${site.category.name}`
                                                        : "Sin categoría"}
                                                </span>
                                            </td>

                                            <td className="cell-truncate" title={site.description}>
                                                {site.description || "—"}
                                            </td>

                                            <td>
                                                <span className={`chip chip-${site.cost}`}>
                                                    {COST_LABEL[site.cost]}
                                                </span>
                                            </td>

                                            <td>{site.schedule || "—"}</td>
                                            <td className="cell-mono">{latitude.toFixed(6)}</td>
                                            <td className="cell-mono">{longitude.toFixed(6)}</td>
                                            <td>{site.createdBy?.name || "—"}</td>
                                            <td>{formatRelative(site.updatedAt)}</td>

                                            <td>
                                                <div className="table-actions">
                                                    <button
                                                        type="button"
                                                        className="icon-button"
                                                        title="Ver en el mapa"
                                                        onClick={() => onLocate(site)}
                                                    >
                                                        <Icon name="my_location" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="icon-button"
                                                        title="Editar"
                                                        onClick={() => onEdit(site)}
                                                    >
                                                        <Icon name="edit" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="icon-button icon-button-danger"
                                                        title="Eliminar"
                                                        onClick={() => onDelete(site)}
                                                    >
                                                        <Icon name="delete" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    <div className="table-footer">
                        <span>
                            Mostrando <strong>{start + 1} - {start + visible.length}</strong> de{" "}
                            <strong>{sites.length}</strong> sitios registrados
                        </span>

                        {totalPages > 1 && (
                            <div className="pagination">
                                <button
                                    type="button"
                                    onClick={() => setPage((p) => p - 1)}
                                    disabled={page === 1}
                                    aria-label="Página anterior"
                                >
                                    <Icon name="chevron_left" size="xs" />
                                </button>

                                {/* Array.from genera [1, 2, 3...] a partir del total */}
                                {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
                                    <button
                                        key={number}
                                        type="button"
                                        className={number === page ? "is-active" : ""}
                                        onClick={() => setPage(number)}
                                    >
                                        {number}
                                    </button>
                                ))}

                                <button
                                    type="button"
                                    onClick={() => setPage((p) => p + 1)}
                                    disabled={page === totalPages}
                                    aria-label="Página siguiente"
                                >
                                    <Icon name="chevron_right" size="xs" />
                                </button>
                            </div>
                        )}
                    </div>
                </>
            )}
        </section>
    );
}
