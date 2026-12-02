import { useCallback, useEffect, useState } from "react";

import { api } from "../api/client";

import Alert from "../components/Alert.jsx";
import Toast from "../components/Toast.jsx";
import Icon from "../components/Icon.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";

/* ─────────────────────────────────────────────────────────────────────────
   Vista 4 de 5: los tres CRUD internos en una sola pantalla con pestanas.

     Pestana 1 — Categorías : entidad independiente, es la que da color y
                              nombre a cada sitio (Site -> Category).
     Pestana 2 — Eventos    : depende de un sitio (Event -> Site -> Category).
     Pestana 3 — Reseñas    : depende de un sitio y de un usuario.

   Los tres tienen la misma mecanica: formulario a la izquierda, tabla a la
   derecha, y el mismo formulario sirve para crear y para editar según si
   hay un id cargado.

   El buscador de esta pantalla SI filtra en el navegador, al reves que el
   del mapa. Es a propósito: aquí son listas de pocas decenas de filas que
   ya estan cargadas, y filtrarlas en memoria es instantaneo. El de sitios
   tiene que ir al backend porque ahi el filtro de zona lo resuelve MongoDB
   con geometría, cosa que el navegador no puede hacer.
   ───────────────────────────────────────────────────────────────────────── */

const EMPTY_CATEGORY = { id: null, name: "", description: "", color: "#7a5af8", icon: "🏛️" };
const EMPTY_EVENT = { id: null, title: "", description: "", site: "", startDate: "", price: 0 };
const EMPTY_REVIEW = { id: null, site: "", rating: 5, comment: "" };

const ICONS = ["🏛️", "⛪", "🎭", "🌳", "🗿", "🍽️", "🎨", "📍"];

function formatDate(value) {
    if (!value) return "—";

    return new Date(value).toLocaleString("es-MX", {
        day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
    });
}

/* El <input type="datetime-local"> necesita "2026-02-14T20:00", sin zona
   horaria y sin segundos. MongoDB devuelve ISO completo en UTC, así que
   hay que recortarlo y pasarlo a hora local. */
function toDateTimeLocal(value) {
    if (!value) return "";

    const date = new Date(value);
    const offset = date.getTimezoneOffset() * 60000;

    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

/* Quita acentos y pasa a minusculas, para que "gastronomía" encuentre
   "Gastronomía". Es la misma función que usabamos en el parcial 1. */
function normalize(value) {
    return String(value)
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

export default function CatalogPage() {
    const [tab, setTab] = useState("categorías");
    const [search, setSearch] = useState("");

    const [categories, setCategories] = useState([]);
    const [events, setEvents] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [sites, setSites] = useState([]);

    // Filtro de reseñas por sitio: "all" o el id de un sitio
    const [reviewSite, setReviewSite] = useState("all");

    const [categoryForm, setCategoryForm] = useState(EMPTY_CATEGORY);
    const [eventForm, setEventForm] = useState(EMPTY_EVENT);
    const [reviewForm, setReviewForm] = useState(EMPTY_REVIEW);

    const [error, setError] = useState(null);
    const [toast, setToast] = useState(null);
    const [saving, setSaving] = useState(false);
    const [pendingDelete, setPendingDelete] = useState(null);

    const loadAll = useCallback(async () => {
        try {
            const [c, e, s] = await Promise.all([
                api.getCategories(),
                api.getEvents(),
                api.getSites()
            ]);

            setCategories(c.data);
            setEvents(e.data);
            setSites(s.data);
            setError(null);
        } catch (apiError) {
            setError(apiError);
        }
    }, []);

    /* Las reseñas se piden aparte porque dependen del filtro por sitio, y
       ese filtro SI va al backend: GET /api/reviews?site=<id>. Con "all"
       toQuery no manda el parametro y llegan todas.
       Al depender de reviewSite, useCallback crea una función nueva cada
       vez que cambia el select, y el useEffect de abajo vuelve a pedir. */
    const loadReviews = useCallback(async () => {
        try {
            const r = await api.getReviews({ site: reviewSite });

            setReviews(r.data);
        } catch (apiError) {
            setError(apiError);
        }
    }, [reviewSite]);

    useEffect(() => { loadAll(); }, [loadAll]);

    useEffect(() => { loadReviews(); }, [loadReviews]);

    // Al cambiar de pestana el texto del buscador deja de tener sentido
    useEffect(() => { setSearch(""); }, [tab]);

    /* Envoltorio comun de las nueve operaciones de escritura: limpia los
       mensajes, ejecuta, recarga y traduce el error. Sin esto habría que
       repetir el mismo try/catch nueve veces. */
    async function run(action, successMessage, resetForm) {
        setError(null);
        setSaving(true);

        try {
            await action();

            setToast({ message: successMessage });
            resetForm?.();
            // Las reseñas se recargan con el filtro vigente, para no perderlo
            await Promise.all([loadAll(), loadReviews()]);
        } catch (apiError) {
            setError(apiError);
        } finally {
            setSaving(false);
        }
    }

    async function confirmDelete() {
        if (!pendingDelete) return;

        const { type, document } = pendingDelete;
        setPendingDelete(null);

        const remove = {
            category: () => api.deleteCategory(document.id),
            event: () => api.deleteEvent(document.id),
            review: () => api.deleteReview(document.id)
        }[type];

        const message = {
            category: "Categoría eliminada correctamente",
            event: "Evento eliminado correctamente",
            review: "Reseña eliminada correctamente"
        }[type];

        await run(remove, message);
    }

    const text = normalize(search.trim());

    const visibleCategories = text
        ? categories.filter((c) => normalize(`${c.name} ${c.description}`).includes(text))
        : categories;

    const visibleEvents = text
        ? events.filter((e) => normalize(`${e.title} ${e.description} ${e.site?.name}`).includes(text))
        : events;

    const visibleReviews = text
        ? reviews.filter((r) => normalize(`${r.comment} ${r.site?.name} ${r.user?.name}`).includes(text))
        : reviews;

    /** Cuenta cuantos sitios usan una categoría. Explica el 409 al borrar. */
    const countSites = (categoryId) =>
        sites.filter((site) => site.category?.id === categoryId).length;

    const searchBox = (placeholder) => (
        <div className="input-icon" style={{ maxWidth: 260 }}>
            <Icon name="search" size="sm" />
            <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={placeholder}
                aria-label={placeholder}
            />
        </div>
    );

    return (
        <div className="page">
            <header className="page-header">
                <div>
                    <span className="eyebrow">Administración cultural · León, Guanajuato</span>
                    <h1>Catálogos</h1>
                    <p className="muted">Categorías, eventos y reseñas de la plataforma.</p>
                </div>
            </header>

            <nav className="tabs">
                <button
                    type="button"
                    className={tab === "categorías" ? "tab is-active" : "tab"}
                    onClick={() => setTab("categorías")}
                >
                    Categorías <span className="chip chip-count">{categories.length}</span>
                </button>
                <button
                    type="button"
                    className={tab === "eventos" ? "tab is-active" : "tab"}
                    onClick={() => setTab("eventos")}
                >
                    Eventos <span className="chip chip-count">{events.length}</span>
                </button>
                <button
                    type="button"
                    className={tab === "reseñas" ? "tab is-active" : "tab"}
                    onClick={() => setTab("reseñas")}
                >
                    Reseñas <span className="chip chip-count">{reviews.length}</span>
                </button>
            </nav>

            <Alert type="error" message={error?.message} details={error?.details} onClose={() => setError(null)} />

            <Toast
                message={toast?.message}
                description="Sincronizado con la base de datos"
                onClose={() => setToast(null)}
            />

            {/* ─────────────── CRUD 1: CATEGORIAS ─────────────── */}
            {tab === "categorías" && (
                <div className="catalog-layout">
                    <section className="card">
                        <div className="card-title-row">
                            <h2 className="card-title">
                                <Icon name="sell" size="sm" />
                                {categoryForm.id ? "Editar categoría" : "Nueva categoría"}
                            </h2>
                            <span className={`chip ${categoryForm.id ? "chip-editing" : "chip-new"}`}>
                                {categoryForm.id ? "Editando" : "Nuevo"}
                            </span>
                        </div>

                        <form
                            onSubmit={(event) => {
                                event.preventDefault();

                                const payload = {
                                    name: categoryForm.name,
                                    description: categoryForm.description,
                                    color: categoryForm.color,
                                    icon: categoryForm.icon
                                };

                                run(
                                    () => categoryForm.id
                                        ? api.updateCategory(categoryForm.id, payload)
                                        : api.createCategory(payload),
                                    categoryForm.id
                                        ? "Categoría actualizada correctamente"
                                        : "Categoría creada correctamente",
                                    () => setCategoryForm(EMPTY_CATEGORY)
                                );
                            }}
                        >
                            <div className="form-group">
                                <label htmlFor="category-name">Nombre</label>
                                <input
                                    id="category-name"
                                    type="text"
                                    value={categoryForm.name}
                                    onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                                    placeholder="Museo"
                                    minLength={3}
                                    maxLength={40}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="category-description">Descripción</label>
                                <textarea
                                    id="category-description"
                                    rows={2}
                                    value={categoryForm.description}
                                    onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                                    maxLength={200}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="category-color">Color distintivo</label>

                                <div className="input-with-button">
                                    <input
                                        id="category-color"
                                        type="color"
                                        className="input-color"
                                        value={categoryForm.color}
                                        onChange={(e) => setCategoryForm({ ...categoryForm, color: e.target.value })}
                                        aria-label="Selector de color"
                                    />
                                    <input
                                        type="text"
                                        className="input-mono"
                                        value={categoryForm.color}
                                        onChange={(e) => setCategoryForm({ ...categoryForm, color: e.target.value })}
                                        pattern="#[0-9a-fA-F]{6}"
                                        required
                                        aria-label="Color en hexadecimal"
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <div className="label-row">
                                    <label>Icono representativo</label>
                                    <span className="char-counter">{categoryForm.icon}</span>
                                </div>

                                <div className="icon-picker">
                                    {ICONS.map((icon) => (
                                        <button
                                            key={icon}
                                            type="button"
                                            className={`icon-tile ${categoryForm.icon === icon ? "is-selected" : ""}`}
                                            onClick={() => setCategoryForm({ ...categoryForm, icon })}
                                            aria-label={`Icono ${icon}`}
                                        >
                                            {icon}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="info-note">
                                <Icon name="info" size="sm" />
                                <span>
                                    El color y el icono se aplican automáticamente a los
                                    marcadores de esta categoría en el mapa.
                                </span>
                            </div>

                            <div className="form-actions">
                                <button type="submit" className="button button-primary" disabled={saving}>
                                    {saving && <span className="spinner spinner-inline" />}
                                    {saving ? "Guardando..." : "Guardar categoría"}
                                </button>
                                <button
                                    type="button"
                                    className="button button-ghost"
                                    onClick={() => setCategoryForm(EMPTY_CATEGORY)}
                                >
                                    Cancelar
                                </button>
                            </div>
                        </form>
                    </section>

                    <section className="card">
                        <div className="card-title-row">
                            <h2 className="card-title">Categorías registradas</h2>
                            {searchBox("Buscar categoría...")}
                        </div>

                        <div className="table-scroll">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Icono</th>
                                        <th>Nombre</th>
                                        <th>Descripción</th>
                                        <th>Color</th>
                                        <th>Sitios</th>
                                        <th>Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {visibleCategories.map((category) => {
                                        const inUse = countSites(category.id);

                                        return (
                                            <tr key={category.id}>
                                                <td className="cell-icon">{category.icon}</td>
                                                <td className="cell-strong">{category.name}</td>
                                                <td className="cell-truncate" title={category.description}>
                                                    {category.description || "—"}
                                                </td>
                                                <td>
                                                    <span className="input-with-button">
                                                        <span
                                                            className="color-dot"
                                                            style={{ background: category.color }}
                                                        />
                                                        <span className="cell-mono">{category.color}</span>
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className="chip chip-count">{inUse}</span>
                                                </td>
                                                <td>
                                                    <div className="table-actions">
                                                        <button
                                                            type="button"
                                                            className="icon-button"
                                                            title="Editar"
                                                            onClick={() => setCategoryForm({ ...category })}
                                                        >
                                                            <Icon name="edit" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="icon-button icon-button-danger"
                                                            title={
                                                                inUse > 0
                                                                    ? `No se puede eliminar: ${inUse} sitio(s) la usan`
                                                                    : "Eliminar"
                                                            }
                                                            onClick={() =>
                                                                setPendingDelete({ type: "category", document: category })
                                                            }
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
                                <strong>{sites.length}</strong> sitios vinculados en total
                            </span>
                            <span>
                                Promedio:{" "}
                                <strong>
                                    {categories.length
                                        ? (sites.length / categories.length).toFixed(1)
                                        : "0"}
                                </strong>{" "}
                                sitios por categoría
                            </span>
                        </div>
                    </section>
                </div>
            )}

            {/* ─────────────── CRUD 2: EVENTOS ─────────────── */}
            {tab === "eventos" && (
                <div className="catalog-layout">
                    <section className="card">
                        <div className="card-title-row">
                            <h2 className="card-title">
                                <Icon name="confirmation_number" size="sm" />
                                {eventForm.id ? "Editar evento" : "Nuevo evento"}
                            </h2>
                            <span className={`chip ${eventForm.id ? "chip-editing" : "chip-new"}`}>
                                {eventForm.id ? "Editando" : "Nuevo"}
                            </span>
                        </div>

                        <form
                            onSubmit={(event) => {
                                event.preventDefault();

                                const payload = {
                                    title: eventForm.title,
                                    description: eventForm.description,
                                    site: eventForm.site,
                                    // El input da hora local; se manda en ISO
                                    startDate: new Date(eventForm.startDate).toISOString(),
                                    price: Number(eventForm.price)
                                };

                                run(
                                    () => eventForm.id
                                        ? api.updateEvent(eventForm.id, payload)
                                        : api.createEvent(payload),
                                    eventForm.id
                                        ? "Evento actualizado correctamente"
                                        : "Evento creado correctamente",
                                    () => setEventForm(EMPTY_EVENT)
                                );
                            }}
                        >
                            <div className="form-group">
                                <label htmlFor="event-title">Título</label>
                                <input
                                    id="event-title"
                                    type="text"
                                    value={eventForm.title}
                                    onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                                    placeholder="Temporada de Ópera de León"
                                    minLength={4}
                                    maxLength={100}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="event-site">Sitio</label>
                                <select
                                    id="event-site"
                                    value={eventForm.site}
                                    onChange={(e) => setEventForm({ ...eventForm, site: e.target.value })}
                                    required
                                >
                                    <option value="">Selecciona un sitio</option>
                                    {sites.map((site) => (
                                        <option key={site.id} value={site.id}>{site.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label htmlFor="event-date">Fecha y hora</label>
                                    <input
                                        id="event-date"
                                        type="datetime-local"
                                        value={eventForm.startDate}
                                        onChange={(e) => setEventForm({ ...eventForm, startDate: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="event-price">Precio (MXN)</label>
                                    <input
                                        id="event-price"
                                        className="input-mono"
                                        type="number"
                                        min={0}
                                        max={10000}
                                        step="1"
                                        value={eventForm.price}
                                        onChange={(e) => setEventForm({ ...eventForm, price: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <div className="label-row">
                                    <label htmlFor="event-description">Descripción</label>
                                    <span className="char-counter">{eventForm.description.length} / 300</span>
                                </div>
                                <textarea
                                    id="event-description"
                                    rows={3}
                                    value={eventForm.description}
                                    onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                                    maxLength={300}
                                />
                            </div>

                            <div className="info-note">
                                <Icon name="info" size="sm" />
                                <span>
                                    Un precio de 0 se muestra como <strong>Gratis</strong> en la tabla.
                                </span>
                            </div>

                            <div className="form-actions">
                                <button type="submit" className="button button-primary" disabled={saving}>
                                    {saving && <span className="spinner spinner-inline" />}
                                    {saving ? "Guardando..." : "Guardar evento"}
                                </button>
                                <button
                                    type="button"
                                    className="button button-ghost"
                                    onClick={() => setEventForm(EMPTY_EVENT)}
                                >
                                    Cancelar
                                </button>
                            </div>
                        </form>
                    </section>

                    <section className="card">
                        <div className="card-title-row">
                            <h2 className="card-title">Eventos programados</h2>
                            {searchBox("Buscar evento...")}
                        </div>

                        <div className="table-scroll">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Título</th>
                                        <th>Sitio</th>
                                        <th>Categoría</th>
                                        <th>Fecha</th>
                                        <th>Precio</th>
                                        <th>Registrado por</th>
                                        <th>Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {visibleEvents.map((event) => (
                                        <tr key={event.id}>
                                            <td className="cell-strong">{event.title}</td>
                                            <td>{event.site?.name || "—"}</td>
                                            <td>
                                                {/* populate anidado: evento -> sitio -> categoría */}
                                                {event.site?.category ? (
                                                    <span
                                                        className="chip chip-outline"
                                                        style={{ color: event.site.category.color }}
                                                    >
                                                        {event.site.category.icon} {event.site.category.name}
                                                    </span>
                                                ) : "—"}
                                            </td>
                                            <td>{formatDate(event.startDate)}</td>
                                            <td>
                                                {event.price === 0
                                                    ? <span className="chip chip-gratuito">Gratis</span>
                                                    : <span className="cell-mono">${event.price}</span>}
                                            </td>
                                            <td>{event.createdBy?.name || "—"}</td>
                                            <td>
                                                <div className="table-actions">
                                                    <button
                                                        type="button"
                                                        className="icon-button"
                                                        title="Editar"
                                                        onClick={() => setEventForm({
                                                            id: event.id,
                                                            title: event.title,
                                                            description: event.description || "",
                                                            site: event.site?.id || "",
                                                            startDate: toDateTimeLocal(event.startDate),
                                                            price: event.price
                                                        })}
                                                    >
                                                        <Icon name="edit" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="icon-button icon-button-danger"
                                                        title="Eliminar"
                                                        onClick={() => setPendingDelete({ type: "event", document: event })}
                                                    >
                                                        <Icon name="delete" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            )}

            {/* ─────────────── CRUD 3: RESENAS ─────────────── */}
            {tab === "reseñas" && (
                <div className="catalog-layout">
                    <section className="card">
                        <div className="card-title-row">
                            <h2 className="card-title">
                                <Icon name="star" size="sm" />
                                {reviewForm.id ? "Editar reseña" : "Nueva reseña"}
                            </h2>
                            <span className={`chip ${reviewForm.id ? "chip-editing" : "chip-new"}`}>
                                {reviewForm.id ? "Editando" : "Nuevo"}
                            </span>
                        </div>

                        <form
                            onSubmit={(event) => {
                                event.preventDefault();

                                const payload = {
                                    site: reviewForm.site,
                                    rating: Number(reviewForm.rating),
                                    comment: reviewForm.comment
                                };

                                run(
                                    () => reviewForm.id
                                        ? api.updateReview(reviewForm.id, payload)
                                        : api.createReview(payload),
                                    reviewForm.id
                                        ? "Reseña actualizada correctamente"
                                        : "Reseña publicada correctamente",
                                    () => setReviewForm(EMPTY_REVIEW)
                                );
                            }}
                        >
                            <div className="form-group">
                                <label htmlFor="review-site">Sitio</label>
                                <select
                                    id="review-site"
                                    value={reviewForm.site}
                                    onChange={(e) => setReviewForm({ ...reviewForm, site: e.target.value })}
                                    required
                                >
                                    <option value="">Selecciona un sitio</option>
                                    {sites.map((site) => (
                                        <option key={site.id} value={site.id}>{site.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="review-rating">Calificacion</label>
                                <select
                                    id="review-rating"
                                    value={reviewForm.rating}
                                    onChange={(e) => setReviewForm({ ...reviewForm, rating: e.target.value })}
                                >
                                    {[5, 4, 3, 2, 1].map((value) => (
                                        <option key={value} value={value}>
                                            {"★".repeat(value)}{"☆".repeat(5 - value)}  ({value})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <div className="label-row">
                                    <label htmlFor="review-comment">Comentario</label>
                                    <span className="char-counter">{reviewForm.comment.length} / 300</span>
                                </div>
                                <textarea
                                    id="review-comment"
                                    rows={4}
                                    value={reviewForm.comment}
                                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                                    maxLength={300}
                                    placeholder="Que te parecio el lugar"
                                />
                            </div>

                            <div className="info-note">
                                <Icon name="shield_person" size="sm" />
                                <span>
                                    El autor se toma de tu sesión: no se puede publicar a
                                    nombre de otra persona.
                                </span>
                            </div>

                            <div className="form-actions">
                                <button type="submit" className="button button-primary" disabled={saving}>
                                    {saving && <span className="spinner spinner-inline" />}
                                    {saving ? "Guardando..." : "Publicar reseña"}
                                </button>
                                <button
                                    type="button"
                                    className="button button-ghost"
                                    onClick={() => setReviewForm(EMPTY_REVIEW)}
                                >
                                    Cancelar
                                </button>
                            </div>
                        </form>
                    </section>

                    <section className="card">
                        <div className="card-title-row">
                            <h2 className="card-title">Reseñas publicadas</h2>

                            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
                                {/* Este filtro va al backend; el buscador de al lado
                                    filtra en el navegador lo que ya llego */}
                                <select
                                    value={reviewSite}
                                    onChange={(e) => setReviewSite(e.target.value)}
                                    aria-label="Filtrar reseñas por sitio"
                                    style={{ maxWidth: 240 }}
                                >
                                    <option value="all">Todos los sitios</option>
                                    {sites.map((site) => (
                                        <option key={site.id} value={site.id}>{site.name}</option>
                                    ))}
                                </select>

                                {searchBox("Buscar reseña...")}
                            </div>
                        </div>

                        <div className="table-scroll">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Sitio</th>
                                        <th>Usuario</th>
                                        <th>Calificacion</th>
                                        <th>Comentario</th>
                                        <th>Fecha</th>
                                        <th>Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {visibleReviews.length === 0 && (
                                        <tr>
                                            <td colSpan={6} className="muted" style={{ textAlign: "center" }}>
                                                {reviewSite !== "all" && !text
                                                    ? "Este sitio todavía no tiene reseñas."
                                                    : "No hay reseñas que coincidan."}
                                            </td>
                                        </tr>
                                    )}
                                    {visibleReviews.map((review) => (
                                        <tr key={review.id}>
                                            <td className="cell-strong">{review.site?.name || "—"}</td>
                                            <td>{review.user?.name || "—"}</td>
                                            <td className="cell-stars">
                                                {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                                            </td>
                                            <td className="cell-truncate" title={review.comment}>
                                                {review.comment || "—"}
                                            </td>
                                            <td>{formatDate(review.createdAt)}</td>
                                            <td>
                                                <div className="table-actions">
                                                    <button
                                                        type="button"
                                                        className="icon-button"
                                                        title="Editar"
                                                        onClick={() => setReviewForm({
                                                            id: review.id,
                                                            site: review.site?.id || "",
                                                            rating: review.rating,
                                                            comment: review.comment || ""
                                                        })}
                                                    >
                                                        <Icon name="edit" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="icon-button icon-button-danger"
                                                        title="Eliminar"
                                                        onClick={() => setPendingDelete({ type: "review", document: review })}
                                                    >
                                                        <Icon name="delete" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            )}

            <ConfirmDialog
                open={Boolean(pendingDelete)}
                title="¿Eliminar este registro?"
                message="Esta acción no se puede deshacer."
                onConfirm={confirmDelete}
                onCancel={() => setPendingDelete(null)}
            />
        </div>
    );
}
