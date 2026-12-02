import { useEffect, useState } from "react";

import { api } from "../api/client";

import Alert from "../components/Alert.jsx";
import Icon from "../components/Icon.jsx";

/* ─────────────────────────────────────────────────────────────────────────
   Vista 5 de 5: estadísticas.

   Todos los numeros los calcula MongoDB en GET /api/sites/stats con
   countDocuments(); aquí no se cuenta nada en memoria. La diferencia
   importa: contar aquí obligaria a traerse los documentos completos solo
   para hacerles length.

   Las graficas estan hechas con CSS puro (anchos en porcentaje para las
   barras y conic-gradient para la dona). No se uso ninguna librería de
   graficas porque para dos visualizaciones no compensa la dependencia.
   ───────────────────────────────────────────────────────────────────────── */

function formatRelative(value) {
    if (!value) return "—";

    const date = new Date(value);
    const minutes = Math.round((Date.now() - date.getTime()) / 60000);

    if (minutes < 60) return `hace ${Math.max(1, minutes)} min`;

    const hours = Math.round(minutes / 60);

    if (hours < 24) return `hace ${hours} h`;

    const days = Math.round(hours / 24);

    if (days === 1) return "ayer";
    if (days < 7) return `hace ${days} días`;

    return date.toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" });
}

/* Esqueleto de carga: la misma retícula que la vista final (cabecera, cinco
   tarjetas y dos gráficas) pero en gris. Así la página no salta cuando
   llegan los datos y se ve desde el primer momento qué se está cargando,
   en vez de un spinner que tapa la pantalla entera. */
const SKELETON_TILES = 5;
const SKELETON_BARS = [72, 55, 90, 40, 64, 30];

function StatsSkeleton() {
    return (
        <div className="page" aria-busy="true">
            <p className="sr-only" role="status">Cargando estadísticas...</p>

            <header className="page-header" aria-hidden="true">
                <div>
                    <span className="eyebrow">Panel de control cultural</span>
                    <h1>Estadísticas</h1>
                    <p className="muted">Resumen de lo que hay registrado en la base de datos.</p>
                </div>
            </header>

            <div className="stat-grid" aria-hidden="true">
                {Array.from({ length: SKELETON_TILES }, (_, index) => (
                    <article key={index} className="stat-tile">
                        <div className="stat-tile-top">
                            <span className="skeleton skeleton-icon" />
                        </div>
                        <span className="skeleton skeleton-value" />
                        <span className="skeleton skeleton-line" />
                    </article>
                ))}
            </div>

            <div className="stat-charts" aria-hidden="true">
                <section className="card">
                    <span className="skeleton skeleton-title" />
                    <span className="skeleton skeleton-line skeleton-line-wide" />

                    <ul className="bar-chart skeleton-body">
                        {SKELETON_BARS.map((width, index) => (
                            <li key={index}>
                                <span className="skeleton skeleton-line" />
                                <span className="bar-track">
                                    <span className="skeleton skeleton-bar" style={{ width: `${width}%` }} />
                                </span>
                                <span className="skeleton skeleton-line" />
                            </li>
                        ))}
                    </ul>
                </section>

                <section className="card">
                    <span className="skeleton skeleton-title" />
                    <span className="skeleton skeleton-line skeleton-line-wide" />

                    <div className="donut-wrapper skeleton-body">
                        <span className="donut skeleton">
                            <span className="donut-hole" />
                        </span>

                        <ul className="donut-legend">
                            <li><span className="skeleton skeleton-line skeleton-line-wide" /></li>
                            <li><span className="skeleton skeleton-line skeleton-line-wide" /></li>
                        </ul>
                    </div>
                </section>
            </div>
        </div>
    );
}

export default function StatsPage() {
    const [stats, setStats] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function load() {
            try {
                const [statsResponse, reviewsResponse] = await Promise.all([
                    api.getStats(),
                    api.getReviews()
                ]);

                setStats(statsResponse.data);
                setReviews(reviewsResponse.data.slice(0, 5));
                setError(null);
            } catch (apiError) {
                setError(apiError);
            }
        }

        load();
    }, []);

    if (error) {
        return (
            <div className="page">
                <Alert type="error" message={error.message} details={error.details} />
            </div>
        );
    }

    if (!stats) {
        return <StatsSkeleton />;
    }

    const { totals, byCategory, byCost } = stats;

    // El 100% de la barra mas larga; las demás se miden contra ella
    const maxCategory = Math.max(1, ...byCategory.map((item) => item.total));

    const totalCost = byCost.gratuito + byCost.de_pago;
    const freePercent = totalCost === 0 ? 0 : Math.round((byCost.gratuito / totalCost) * 100);

    // Promedio de las calificaciones, para la insignia de la tarjeta
    const averageRating = reviews.length
        ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
        : "—";

    const TILES = [
        { icon: "location_on", value: totals.sites, label: "Sitios culturales", tint: "var(--on-primary-container)", color: "var(--primary-container)" },
        { icon: "layers", value: totals.zones, label: "Zonas turísticas", tint: "#ece7ff", color: "#7a5af8" },
        { icon: "sell", value: totals.categories, label: "Categorías", tint: "var(--secondary-container)", color: "var(--on-secondary-container)" },
        { icon: "confirmation_number", value: totals.events, label: "Eventos", tint: "var(--tertiary-fixed)", color: "var(--tertiary)" },
        { icon: "star", value: totals.reviews, label: "Reseñas", tint: "#fde7f5", color: "#b8338f" }
    ];

    return (
        <div className="page">
            <header className="page-header">
                <div>
                    <span className="eyebrow">Panel de control cultural</span>
                    <h1>Estadísticas</h1>
                    <p className="muted">Resumen de lo que hay registrado en la base de datos.</p>
                </div>

                <span className="chip chip-count">
                    <Icon name="sync" size="xs" />
                    Actualizado hace unos segundos
                </span>
            </header>

            <div className="stat-grid">
                {TILES.map((tile) => (
                    <article key={tile.label} className="stat-tile">
                        <div className="stat-tile-top">
                            <span
                                className="stat-icon"
                                style={{ background: tile.tint, color: tile.color }}
                            >
                                <Icon name={tile.icon} size="sm" filled />
                            </span>
                        </div>

                        <strong className="stat-value">{tile.value}</strong>
                        <span className="stat-label">{tile.label}</span>
                    </article>
                ))}
            </div>

            <div className="stat-charts">
                <section className="card">
                    <div className="card-title-row">
                        <div>
                            <h2 className="card-title">Sitios por categoría</h2>
                            <p className="muted">Distribucion de los recintos registrados.</p>
                        </div>
                        <span className="chip chip-results">{totals.sites} en total</span>
                    </div>

                    <ul className="bar-chart">
                        {byCategory.map((item) => {
                            const percent = totals.sites === 0
                                ? 0
                                : Math.round((item.total / totals.sites) * 1000) / 10;

                            return (
                                <li key={item.id}>
                                    <span className="bar-label">
                                        {item.icon} {item.name}
                                    </span>

                                    <span className="bar-track">
                                        <span
                                            className="bar-fill"
                                            style={{
                                                width: `${(item.total / maxCategory) * 100}%`,
                                                background: item.color
                                            }}
                                        >
                                            {item.total}
                                        </span>
                                    </span>

                                    <span className="bar-percent">{percent}%</span>
                                </li>
                            );
                        })}
                    </ul>
                </section>

                <section className="card">
                    <div className="card-title-row">
                        <div>
                            <h2 className="card-title">Acceso a los sitios</h2>
                            <p className="muted">Modalidad de entrada para visitantes.</p>
                        </div>
                    </div>

                    <div className="donut-wrapper">
                        {/* conic-gradient dibuja la dona: verde hasta el
                            porcentaje de gratuitos, dorado el resto */}
                        <div
                            className="donut"
                            style={{
                                background: `conic-gradient(var(--success) 0% ${freePercent}%, var(--tertiary-fixed) ${freePercent}% 100%)`
                            }}
                        >
                            <span className="donut-hole">
                                <span>
                                    <strong>{totalCost}</strong>
                                    <small>Sitios totales</small>
                                </span>
                            </span>
                        </div>

                        <ul className="donut-legend">
                            <li>
                                <span className="color-dot" style={{ background: "var(--success)" }} />
                                <div>
                                    <strong>Gratuito</strong>
                                    <small className="muted">
                                        {byCost.gratuito} sitios ({freePercent}%)
                                    </small>
                                </div>
                            </li>
                            <li>
                                <span className="color-dot" style={{ background: "var(--tertiary-fixed)" }} />
                                <div>
                                    <strong>De pago</strong>
                                    <small className="muted">
                                        {byCost.de_pago} sitios ({100 - freePercent}%)
                                    </small>
                                </div>
                            </li>
                        </ul>
                    </div>
                </section>
            </div>

            <section className="card">
                <div className="card-title-row">
                    <h2 className="card-title">Últimas reseñas</h2>
                    <span className="chip chip-count">Promedio {averageRating}</span>
                </div>

                {reviews.length === 0 ? (
                    <p className="muted">Todavia no hay reseñas publicadas.</p>
                ) : (
                    <ul className="review-list">
                        {reviews.map((review) => (
                            <li key={review.id}>
                                <span className="avatar">
                                    {(review.user?.name || "?")
                                        .split(" ")
                                        .filter(Boolean)
                                        .slice(0, 2)
                                        .map((word) => word[0].toUpperCase())
                                        .join("")}
                                </span>

                                <div className="review-body">
                                    <strong>{review.user?.name || "Anónimo"}</strong>

                                    <span className="review-site">
                                        <Icon name="location_on" size="xs" />
                                        {review.site?.name}
                                    </span>

                                    <p>“{review.comment || "Sin comentario."}”</p>
                                </div>

                                <div className="review-meta">
                                    <span className="cell-stars">
                                        {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                                    </span>
                                    <small>{formatRelative(review.createdAt)}</small>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </div>
    );
}
