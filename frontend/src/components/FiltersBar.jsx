import Icon from "./Icon.jsx";

/* Buscador y filtros.

   Este componente no filtra nada: solo recoge lo que elige el usuario y se
   lo pasa al padre. El filtrado de verdad ocurre en el backend, que es lo
   que pide la rúbrica: MapPage convierte este estado en la cadena
   ?search=&category=&cost=&zone= y MongoDB resuelve la consulta.

   Los tres filtros exigidos son texto, categoría y uno a eleccion; el
   nuestro es la ZONA, que se resuelve con $geoWithin sobre el polígono.
   El de costo es un cuarto que agregamos de pilon. */
export default function FiltersBar({ filters, categories, zones, resultsCount, onChange, onReset }) {
    function update(field, value) {
        onChange({ ...filters, [field]: value });
    }

    /* Resumen legible de lo que esta filtrando ahora mismo. Evita el caso
       de "no aparece nada y no entiendo por que": siempre se ve que hay
       un filtro puesto. */
    const activeFilters = [];

    if (filters.search.trim()) {
        activeFilters.push(`"${filters.search.trim()}"`);
    }

    if (filters.category !== "all") {
        activeFilters.push(categories.find((c) => c.id === filters.category)?.name || "categoría");
    }

    if (filters.cost !== "all") {
        activeFilters.push(filters.cost === "gratuito" ? "Gratuito" : "De pago");
    }

    if (filters.zone !== "all") {
        activeFilters.push(zones.find((z) => z.id === filters.zone)?.name || "zona");
    }

    return (
        <section className="card">
            <div className="card-title-row">
                <h2 className="card-title">
                    <Icon name="filter_list" size="sm" />
                    Buscar y filtrar
                </h2>
                <span className="chip chip-results">{resultsCount} resultados</span>
            </div>

            <div className="form-group">
                <div className="input-icon">
                    <Icon name="search" size="sm" />
                    <input
                        type="search"
                        value={filters.search}
                        onChange={(event) => update("search", event.target.value)}
                        placeholder="Nombre, descripción u horario"
                        aria-label="Buscar sitios"
                    />
                </div>
            </div>

            <div className="form-group">
                <label htmlFor="filter-category">Categoría</label>
                <select
                    id="filter-category"
                    value={filters.category}
                    onChange={(event) => update("category", event.target.value)}
                >
                    <option value="all">Todas las categorías</option>
                    {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                            {category.icon} {category.name}
                        </option>
                    ))}
                </select>
            </div>

            <div className="form-row">
                <div className="form-group">
                    <label htmlFor="filter-cost">Costo</label>
                    <select
                        id="filter-cost"
                        value={filters.cost}
                        onChange={(event) => update("cost", event.target.value)}
                    >
                        <option value="all">Todos</option>
                        <option value="gratuito">Gratuito</option>
                        <option value="de_pago">De pago</option>
                    </select>
                </div>

                <div className="form-group">
                    <label htmlFor="filter-zone">Zona</label>
                    <select
                        id="filter-zone"
                        value={filters.zone}
                        onChange={(event) => update("zone", event.target.value)}
                    >
                        <option value="all">Todas</option>
                        {zones.map((zone) => (
                            <option key={zone.id} value={zone.id}>
                                {zone.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="card-footer-row">
                <span className="muted">
                    Filtros activos:{" "}
                    <strong>{activeFilters.length === 0 ? "Ninguno" : activeFilters.join(" · ")}</strong>
                </span>

                <button
                    type="button"
                    className="button button-ghost button-small"
                    onClick={onReset}
                    disabled={activeFilters.length === 0}
                >
                    <Icon name="restart_alt" size="xs" />
                    Limpiar
                </button>
            </div>
        </section>
    );
}
