import { useCallback, useEffect, useState } from "react";

import { api } from "../api/client";

import MapCanvas from "../components/MapCanvas.jsx";
import FiltersBar from "../components/FiltersBar.jsx";
import SiteForm from "../components/SiteForm.jsx";
import SitesTable from "../components/SitesTable.jsx";
import ZoneModal from "../components/ZoneModal.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import Alert from "../components/Alert.jsx";
import Toast from "../components/Toast.jsx";
import Icon from "../components/Icon.jsx";

/* ─────────────────────────────────────────────────────────────────────────
   Vista 3 de 5: el mapa y la tabla. Es la pantalla principal.

   Aquí vive TODO el estado de la pantalla y los hijos no guardan nada
   propio: reciben datos por props y avisan de lo que pasa por callbacks.
   Se hizo así porque el mapa, el formulario y la tabla tienen que estar
   siempre de acuerdo — si cada uno llevara su copia de los sitios, en
   cuanto se borrara uno se desincronizarían.

   La regla de oro de esta pantalla: después de cada operación que escribe
   (crear, editar, borrar) se vuelve a pedir la lista al backend. No se
   parchea el arreglo local a mano. Es una petición de mas, pero garantiza
   que lo que se ve en pantalla es exactamente lo que hay en MongoDB.
   ───────────────────────────────────────────────────────────────────────── */

const EMPTY_FORM = {
    id: null,
    name: "",
    description: "",
    category: "",
    cost: "gratuito",
    schedule: "",
    latitude: "",
    longitude: ""
};

const EMPTY_FILTERS = {
    search: "",
    category: "all",
    cost: "all",
    zone: "all"
};

export default function MapPage() {
    // Datos que vienen del backend
    const [sites, setSites] = useState([]);
    const [zones, setZones] = useState([]);
    const [categories, setCategories] = useState([]);

    // Estado de la interfaz
    const [filters, setFilters] = useState(EMPTY_FILTERS);
    const [form, setForm] = useState(EMPTY_FORM);
    const [focusSiteId, setFocusSiteId] = useState(null);
    const [fitAllSignal, setFitAllSignal] = useState(0);

    // Zona a encuadrar en el mapa. El contador permite repetir la misma zona
    const [focusZone, setFocusZone] = useState({ id: null, signal: 0 });

    const [formError, setFormError] = useState(null);
    const [pageError, setPageError] = useState(null);
    const [toast, setToast] = useState(null);
    const [saving, setSaving] = useState(false);

    // Zona recién dibujada, a la espera de nombre
    const [pendingRing, setPendingRing] = useState(null);
    const [zoneError, setZoneError] = useState(null);
    const [savingZone, setSavingZone] = useState(false);

    // Lo que esta a punto de borrarse: { type, document }
    const [pendingDelete, setPendingDelete] = useState(null);

    /* ─── Cargar datos ──────────────────────────────────────────────── */

    /* useCallback memoriza la función para que no se cree una nueva en cada
       render. Importa porque esta función es dependencia de un useEffect:
       sin memorizar, el efecto se dispararía en bucle infinito. */
    const loadSites = useCallback(async () => {
        try {
            const response = await api.getSites(filters);
            setSites(response.data);
            setPageError(null);
        } catch (error) {
            setPageError(error);
        }
    }, [filters]);

    const loadCatalogs = useCallback(async () => {
        try {
            const [categoriesResponse, zonesResponse] = await Promise.all([
                api.getCategories(),
                api.getZones()
            ]);

            setCategories(categoriesResponse.data);
            setZones(zonesResponse.data);
        } catch (error) {
            setPageError(error);
        }
    }, []);

    // Categorías y zonas se cargan una vez al entrar
    useEffect(() => { loadCatalogs(); }, [loadCatalogs]);

    /* Los sitios se recargan cada vez que cambian los filtros, pero con
       300 ms de espera: sin eso, escribir "teatro" lanzaría seis
       peticiones, una por letra. El return cancela el temporizador
       anterior si el usuario sigue escribiendo. */
    useEffect(() => {
        const timer = setTimeout(loadSites, 300);

        return () => clearTimeout(timer);
    }, [loadSites]);

    /* ─── Formulario de sitios ──────────────────────────────────────── */

    function handlePickCoordinates(latitude, longitude) {
        setForm((previous) => ({ ...previous, latitude, longitude }));
    }

    function handleEditSite(site) {
        const [longitude, latitude] = site.location.coordinates;

        setForm({
            id: site.id,
            name: site.name,
            description: site.description || "",
            // category viene poblado como objeto; el <select> necesita el id
            category: site.category?.id || "",
            cost: site.cost,
            schedule: site.schedule || "",
            latitude,
            longitude
        });

        setFormError(null);
        setFocusSiteId(site.id);

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function resetForm() {
        setForm(EMPTY_FORM);
        setFormError(null);
    }

    async function handleSubmitSite(event) {
        event.preventDefault();

        setFormError(null);
        setSaving(true);

        /* Solo se mandan los campos que el backend acepta. Si coláramos el
           id dentro del cuerpo, el validador lo rechazaría como "campo no
           permitido": el id viaja en la URL, no en el JSON. */
        const payload = {
            name: form.name,
            description: form.description,
            category: form.category,
            cost: form.cost,
            schedule: form.schedule,
            latitude: Number(form.latitude),
            longitude: Number(form.longitude)
        };

        try {
            if (form.id) {
                await api.updateSite(form.id, payload);
                setToast({ message: "Sitio actualizado correctamente" });
            } else {
                await api.createSite(payload);
                setToast({ message: "Sitio registrado correctamente" });
            }

            setForm(EMPTY_FORM);
            await loadSites();
        } catch (error) {
            setFormError(error);
        } finally {
            setSaving(false);
        }
    }

    /* ─── Borrado (sitios y zonas pasan por el mismo diálogo) ────────── */

    async function confirmDelete() {
        if (!pendingDelete) return;

        const { type, document } = pendingDelete;

        try {
            if (type === "site") {
                await api.deleteSite(document.id);

                // Si se estaba editando justo ese sitio, se limpia el form
                if (form.id === document.id) setForm(EMPTY_FORM);

                setToast({ message: "Sitio eliminado correctamente" });
                await loadSites();
            } else {
                await api.deleteZone(document.id);

                // Si se filtraba por la zona borrada, el filtro ya no vale
                if (filters.zone === document.id) {
                    setFilters((previous) => ({ ...previous, zone: "all" }));
                }

                setToast({ message: "Zona eliminada correctamente" });
                await loadCatalogs();
            }

            setPageError(null);
        } catch (error) {
            setPageError(error);
        } finally {
            setPendingDelete(null);
        }
    }

    /* ─── Zonas ─────────────────────────────────────────────────────── */

    function handlePolygonDrawn(ring) {
        setZoneError(null);
        setPendingRing(ring);
    }

    async function handleSaveZone(data) {
        setZoneError(null);
        setSavingZone(true);

        try {
            await api.createZone(data);

            setPendingRing(null);
            setToast({ message: "Zona guardada correctamente" });
            await loadCatalogs();
        } catch (error) {
            setZoneError(error);
        } finally {
            setSavingZone(false);
        }
    }

    /* Cuenta cuantos sitios de los que se ven caen dentro de cada zona.
       Es solo informativo para la lista lateral; el conteo "de verdad"
       lo hace MongoDB con $geoWithin cuando se usa el filtro. */
    function countSitesInZone(zoneId) {
        return filters.zone === zoneId ? sites.length : null;
    }

    /* ─── Render ────────────────────────────────────────────────────── */

    return (
        <div className="map-page">
            <Alert
                type="error"
                message={pageError?.message}
                details={pageError?.details}
                onClose={() => setPageError(null)}
            />

            <Toast
                message={toast?.message}
                description="Sincronizado con la base de datos"
                onClose={() => setToast(null)}
            />

            <div className="map-layout">
                <aside className="map-sidebar">
                    <FiltersBar
                        filters={filters}
                        categories={categories}
                        zones={zones}
                        resultsCount={sites.length}
                        onChange={setFilters}
                        onReset={() => setFilters(EMPTY_FILTERS)}
                    />

                    <SiteForm
                        form={form}
                        categories={categories}
                        error={formError}
                        saving={saving}
                        onChange={setForm}
                        onSubmit={handleSubmitSite}
                        onCancel={resetForm}
                    />

                    <section className="card">
                        <div className="card-title-row">
                            <h2 className="card-title">
                                <Icon name="layers" size="sm" />
                                Zonas
                            </h2>
                            <span className="chip chip-count">{zones.length}</span>
                        </div>

                        {zones.length === 0 ? (
                            <p className="muted">
                                Todavia no hay zonas dibujadas.
                            </p>
                        ) : (
                            <ul className="zone-list">
                                {zones.map((zone) => {
                                    const count = countSitesInZone(zone.id);

                                    return (
                                        <li key={zone.id}>
                                            <span
                                                className="color-dot"
                                                style={{ background: zone.color }}
                                            />

                                            <button
                                                type="button"
                                                className="zone-list-info zone-list-focus"
                                                title="Ver esta zona en el mapa"
                                                onClick={() =>
                                                    setFocusZone((previous) => ({
                                                        id: zone.id,
                                                        signal: previous.signal + 1
                                                    }))
                                                }
                                            >
                                                <strong>{zone.name}</strong>
                                                <small>
                                                    {zone.area.coordinates[0].length - 1} vértices
                                                    {count !== null && ` · ${count} sitios`}
                                                </small>
                                            </button>

                                            <button
                                                type="button"
                                                className="icon-button"
                                                title="Filtrar por esta zona"
                                                onClick={() =>
                                                    setFilters((previous) => ({
                                                        ...previous,
                                                        zone: previous.zone === zone.id ? "all" : zone.id
                                                    }))
                                                }
                                            >
                                                <Icon name="filter_alt" />
                                            </button>

                                            <button
                                                type="button"
                                                className="icon-button icon-button-danger"
                                                title="Eliminar zona"
                                                onClick={() =>
                                                    setPendingDelete({ type: "zone", document: zone })
                                                }
                                            >
                                                <Icon name="delete" />
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}

                        <p className="card-help">
                            <Icon name="draw" size="sm" />
                            Usa la herramienta de polígono de la barra izquierda del mapa
                            para dibujar una zona nueva.
                        </p>
                    </section>
                </aside>

                <section className="map-main">
                    <MapCanvas
                        sites={sites}
                        zones={zones}
                        categories={categories}
                        selectedCoordinates={
                            form.latitude !== "" && form.longitude !== ""
                                ? { latitude: Number(form.latitude), longitude: Number(form.longitude) }
                                : null
                        }
                        focusSiteId={focusSiteId}
                        focusZoneId={focusZone.id}
                        focusZoneSignal={focusZone.signal}
                        fitAllSignal={fitAllSignal}
                        onPickCoordinates={handlePickCoordinates}
                        onEditSite={handleEditSite}
                        onDeleteSite={(site) => setPendingDelete({ type: "site", document: site })}
                        onPolygonDrawn={handlePolygonDrawn}
                        onDeleteZone={(zone) => setPendingDelete({ type: "zone", document: zone })}
                    />
                </section>
            </div>

            <SitesTable
                sites={sites}
                onLocate={(site) => setFocusSiteId(site.id)}
                onEdit={handleEditSite}
                onDelete={(site) => setPendingDelete({ type: "site", document: site })}
                onFitAll={() => setFitAllSignal((value) => value + 1)}
            />

            <ZoneModal
                open={Boolean(pendingRing)}
                ring={pendingRing}
                error={zoneError}
                saving={savingZone}
                onSave={handleSaveZone}
                onCancel={() => { setPendingRing(null); setZoneError(null); }}
            />

            <ConfirmDialog
                open={Boolean(pendingDelete)}
                title={
                    pendingDelete?.type === "zone"
                        ? "¿Eliminar esta zona?"
                        : "¿Eliminar este sitio?"
                }
                message={
                    pendingDelete?.type === "zone"
                        ? `Se borrara "${pendingDelete?.document?.name}". Los sitios que estan dentro no se tocan.`
                        : `Se borrara "${pendingDelete?.document?.name}" junto con sus eventos y reseñas. Esta acción no se puede deshacer.`
                }
                onConfirm={confirmDelete}
                onCancel={() => setPendingDelete(null)}
            />
        </div>
    );
}
