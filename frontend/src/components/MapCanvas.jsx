import { useEffect, useRef } from "react";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

import "@geoman-io/leaflet-geoman-free";
import "@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.css";

import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

/* ─── Iconos del marcador por omisión ────────────────────────────────
   Leaflet arma la ruta de su icono azul a mano, concatenando una URL
   relativa al archivo leaflet.css. Eso funciona cuando la librería se
   carga con una etiqueta <script>, pero no con un empaquetador: Vite
   renombra las imágenes con un hash al compilar, así que la ruta que
   Leaflet construye apunta a un archivo que ya no existe y el navegador
   pinta el recuadro de imagen rota.

   Se nota solo al registrar un sitio, porque ese es el único marcador
   con icono: los sitios ya guardados usan L.circleMarker, que es
   vectorial y no carga ninguna imagen.

   El arreglo es importar las tres imágenes como módulos —así Vite las
   incluye en el build y nos devuelve su URL final— y dárselas a Leaflet.
   Hay que borrar primero _getIconUrl, que es justo el método que hace la
   concatenación a mano y que ganaría sobre lo que configuremos aquí. */
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow
});

/* ─────────────────────────────────────────────────────────────────────────
   El mapa, dentro de React pero sin react-leaflet.

   Leaflet es una librería que manipula el DOM por su cuenta: crea divs,
   los mueve, los borra. React también quiere mandar sobre el DOM. Si los
   dos tocan los mismos nodos se pelean.

   La solución es la de siempre con librerías que no son de React:
     - React renderiza UN div vacío y promete no volver a tocarlo.
     - Leaflet se adueña de ese div a través de una referencia (useRef).
     - Todo lo que hace Leaflet ocurre dentro de useEffect, que es el lugar
       donde React permite efectos secundarios.

   Se hizo así a propósito, y no con react-leaflet, porque de esta forma
   todo lo que aprendimos de Leaflet en los parciales anteriores
   (L.map, L.tileLayer, L.circleMarker, bindPopup, L.control.layers) sigue
   escribiéndose exactamente igual.
   ───────────────────────────────────────────────────────────────────────── */

const INITIAL_CENTER = [21.122, -101.68];   // León, Guanajuato. Leaflet pide [lat, lng]
const INITIAL_ZOOM = 14;

const COST_LABEL = { gratuito: "Gratuito", de_pago: "De pago" };

export default function MapCanvas({
    sites,
    zones,
    categories,
    selectedCoordinates,
    focusSiteId,
    focusZoneId,
    focusZoneSignal,
    fitAllSignal,
    onPickCoordinates,
    onEditSite,
    onDeleteSite,
    onPolygonDrawn,
    onDeleteZone
}) {
    // El div donde vivirá el mapa
    const containerRef = useRef(null);

    // La instancia de Leaflet y sus capas. Se guardan en refs y no en
    // useState porque cambiarlas NO debe provocar un re-render de React.
    const mapRef = useRef(null);
    const sitesLayerRef = useRef(null);
    const zonesLayerRef = useRef(null);
    const selectionLayerRef = useRef(null);

    // Los dos controles propios, para poder reescribir su contenido
    const legendRef = useRef(null);
    const coordinatesRef = useRef(null);

    /* Los listeners de Leaflet se registran UNA sola vez, en el primer
       useEffect. Si ahi dentro llamaramos directo a onEditSite, quedaria
       congelada la versión de esa función que existía en el primer render:
       es el clásico problema de "stale closure".

       El arreglo es guardar las funciones en una ref que se reescribe en
       cada render. Los listeners leen handlers.current.algo, que siempre
       apunta a la versión mas reciente. */
    const handlers = useRef({});

    /* Las zonas mas recientes, para el efecto que encuadra una zona. Ese
       efecto NO depende de zones: si dependiera, cada vez que se guarda o
       se borra otra zona (y se recarga la lista) el mapa volveria a volar
       a la zona enfocada sin que nadie lo pidiera. */
    const zonesRef = useRef(zones);

    zonesRef.current = zones;

    handlers.current = {
        onPickCoordinates,
        onEditSite,
        onDeleteSite,
        onPolygonDrawn,
        onDeleteZone
    };

    /* ─── Efecto 1: crear el mapa. Se ejecuta una sola vez ─────────── */
    useEffect(() => {
        const map = L.map(containerRef.current, {
            center: INITIAL_CENTER,
            zoom: INITIAL_ZOOM,
            zoomControl: true
        });

        const streetLayer = L.tileLayer(
            "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
            {
                maxZoom: 19,
                attribution:
                    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            }
        );

        const humanitarianLayer = L.tileLayer(
            "https://tile-a.openstreetmap.fr/hot/{z}/{x}/{y}.png",
            {
                maxZoom: 19,
                attribution: "&copy; OpenStreetMap contributors · estilo Humanitarian"
            }
        );

        streetLayer.addTo(map);

        // Tres grupos de capas para poder vaciar cada uno por separado
        const sitesLayer = L.layerGroup().addTo(map);
        const zonesLayer = L.layerGroup().addTo(map);
        const selectionLayer = L.layerGroup().addTo(map);

        /* El control de capas se deja desplegado en pantallas grandes, porque
           así se ve de un vistazo que hay dos mapas base y dos capas que se
           pueden apagar. En un teléfono ese mismo panel ocupa una esquina
           entera del mapa, que es justo lo que se ha venido a mirar: ahí se
           deja plegado y se abre tocándolo.

           Se decide una sola vez, al crear el mapa, porque Leaflet lee esta
           opción al construir el control. Girar el teléfono no lo recalcula,
           y no merece la pena rehacer el control por eso. */
        const pantallaAngosta = window.matchMedia("(max-width: 760px)").matches;

        L.control
            .layers(
                { "Mapa de calles": streetLayer, "Mapa humanitario": humanitarianLayer },
                { "Sitios culturales": sitesLayer, "Zonas turísticas": zonesLayer },
                { collapsed: pantallaAngosta, position: "topright" }
            )
            .addTo(map);

        L.control.scale({ imperial: false, position: "bottomright" }).addTo(map);

        /* ─── Leyenda y coordenadas como CONTROLES de Leaflet ──────────
           Podrían ser divs de React colocados encima del mapa, pero como
           controles viven dentro de el: se mueven con el mapa, respetan
           sus márgenes y Leaflet evita que un clic sobre ellos se
           interprete como un clic en el mapa (L.DomEvent.disableClickPropagation). */
        const legend = L.control({ position: "bottomleft" });

        legend.onAdd = function () {
            const container = L.DomUtil.create("div", "map-legend");

            L.DomEvent.disableClickPropagation(container);
            legendRef.current = container;

            return container;
        };

        legend.addTo(map);

        const coordinates = L.control({ position: "bottomleft" });

        coordinates.onAdd = function () {
            const container = L.DomUtil.create("div", "map-coordinates");

            L.DomEvent.disableClickPropagation(container);
            container.textContent = "Haz clic en el mapa para tomar las coordenadas";
            coordinatesRef.current = container;

            return container;
        };

        coordinates.addTo(map);

        /* ─── Geoman: la barra de dibujo ───────────────────────────────
           Es el complemento que pide la rúbrica para trazar zonas. Se le
           apagan todas las herramientas menos polígono y rectángulo:
           lo demás (círculos, líneas, texto) no tiene donde guardarse en
           nuestro modelo de datos, y un botón que no hace nada es peor
           que no tenerlo. */
        map.pm.addControls({
            position: "topleft",
            drawMarker: false,
            drawCircleMarker: false,
            drawCircle: false,
            drawPolyline: false,
            drawText: false,
            drawRectangle: true,
            drawPolygon: true,
            editMode: false,
            dragMode: false,
            cutPolygon: false,
            rotateMode: false,
            removalMode: false
        });

        map.pm.setLang("es");

        /* Geoman dispara "pm:create" cuando el usuario termina de dibujar.
           e.layer es un L.Polygon normal de Leaflet, así que toGeoJSON()
           devuelve ya la geometría en el orden correcto, [lng, lat], y con
           el anillo cerrado.

           El polígono recién dibujado se quita del mapa en cuanto se lee:
           lo que se va a mostrar es el que devuelva el backend después de
           guardarlo, no este dibujo temporal. Si no se quitara, al guardar
           habría dos polígonos encimados. */
        map.on("pm:create", (event) => {
            const geojson = event.layer.toGeoJSON();
            const ring = geojson.geometry.coordinates[0];

            map.removeLayer(event.layer);

            handlers.current.onPolygonDrawn?.(ring);
        });

        /* Clic en el mapa -> se toman las coordenadas para el formulario.
           Leaflet entrega {lat, lng}; el formulario y el backend también
           trabajan con latitude/longitude por separado, y es el service del
           backend quien las voltea a [lng, lat] al guardarlas. */
        map.on("click", (event) => {
            const latitude = Number(event.latlng.lat.toFixed(6));
            const longitude = Number(event.latlng.lng.toFixed(6));

            handlers.current.onPickCoordinates?.(latitude, longitude);
        });

        mapRef.current = map;
        sitesLayerRef.current = sitesLayer;
        zonesLayerRef.current = zonesLayer;
        selectionLayerRef.current = selectionLayer;

        /* Función de limpieza: React la llama al desmontar el componente.
           Sin esto, al navegar a otra vista y volver, Leaflet se quejaria
           de que el contenedor ya esta inicializado. */
        return () => {
            map.remove();
            mapRef.current = null;
        };
    }, []);

    /* ─── Efecto 2: redibujar los sitios cada vez que cambian ──────────
       Se vacía la capa y se vuelve a pintar. Con decenas de marcadores es
       mas que suficiente y es mucho mas simple que ir comparando cual
       cambio. */
    useEffect(() => {
        const layer = sitesLayerRef.current;

        if (!layer) return;

        layer.clearLayers();

        sites.forEach((site) => {
            const [longitude, latitude] = site.location.coordinates;
            const color = site.category?.color || "#58423b";

            const marker = L.circleMarker([latitude, longitude], {
                radius: 9,
                color: "#ffffff",
                weight: 2.5,
                fillColor: color,
                fillOpacity: 1
            });

            marker.bindTooltip(site.name, { direction: "top", offset: [0, -10] });
            marker.bindPopup(buildSitePopup(site, handlers), { maxWidth: 300 });

            marker.addTo(layer);
        });
    }, [sites]);

    /* ─── Efecto 3: redibujar las zonas ──────────────────────────────── */
    useEffect(() => {
        const layer = zonesLayerRef.current;

        if (!layer) return;

        layer.clearLayers();

        zones.forEach((zone) => {
            /* L.geoJSON entiende la geometría tal como sale de MongoDB y se
               encarga el solo de pasar cada [lng, lat] al [lat, lng] que
               usa Leaflet. Por eso aquí no hay ningun .reverse(). */
            const polygon = L.geoJSON(
                { type: "Feature", geometry: zone.area, properties: {} },
                {
                    style: {
                        color: zone.color,
                        weight: 2,
                        dashArray: "6 4",
                        fillColor: zone.color,
                        fillOpacity: 0.1
                    }
                }
            );

            polygon.bindTooltip(zone.name, {
                permanent: true,
                direction: "center",
                className: "zone-label"
            });

            polygon.bindPopup(buildZonePopup(zone, handlers));

            polygon.addTo(layer);
        });
    }, [zones]);

    /* ─── Efecto 4: la leyenda, que depende de las categorías ────────── */
    useEffect(() => {
        const container = legendRef.current;

        if (!container) return;

        /* Se construye con createElement y no con innerHTML porque los
           nombres de las categorías los escribe el usuario: textContent
           los escapa, innerHTML los ejecutaria. */
        container.replaceChildren();

        const title = document.createElement("h4");
        title.textContent = "Categorías";

        const grid = document.createElement("div");
        grid.className = "map-legend-grid";

        categories.forEach((category) => {
            const item = document.createElement("div");
            item.className = "map-legend-item";

            const dot = document.createElement("span");
            dot.className = "color-dot";
            dot.style.background = category.color;

            const label = document.createElement("span");
            label.textContent = `${category.icon} ${category.name}`;

            item.append(dot, label);
            grid.append(item);
        });

        container.append(title, grid);
    }, [categories]);

    /* ─── Efecto 5: el marcador temporal y la pildora de coordenadas ─── */
    useEffect(() => {
        const layer = selectionLayerRef.current;

        if (!layer) return;

        layer.clearLayers();

        if (!selectedCoordinates) {
            if (coordinatesRef.current) {
                coordinatesRef.current.textContent =
                    "Haz clic en el mapa para tomar las coordenadas";
            }

            return;
        }

        const { latitude, longitude } = selectedCoordinates;

        if (coordinatesRef.current) {
            coordinatesRef.current.textContent =
                `Coordenadas seleccionadas: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
        }

        const marker = L.marker([latitude, longitude], { draggable: true });

        marker
            .bindPopup("Ubicación seleccionada.<br>Arrastra el marcador para ajustarla.")
            .addTo(layer);

        // Arrastrar el marcador también actualiza el formulario
        marker.on("dragend", (event) => {
            const position = event.target.getLatLng();

            handlers.current.onPickCoordinates?.(
                Number(position.lat.toFixed(6)),
                Number(position.lng.toFixed(6))
            );
        });
    }, [selectedCoordinates]);

    /* ─── Efecto 6: volar hacia un sitio cuando se pide desde la tabla ─ */
    useEffect(() => {
        const map = mapRef.current;

        if (!map || !focusSiteId) return;

        const site = sites.find((item) => item.id === focusSiteId);

        if (!site) return;

        const [longitude, latitude] = site.location.coordinates;

        map.flyTo([latitude, longitude], 17, { duration: 1.2 });
    }, [focusSiteId, sites]);

    /* ─── Efecto 6b: encuadrar una zona pulsada en la lista lateral ────
       Igual que el de arriba, pero con un polígono: se calcula el
       rectángulo que contiene todos sus vértices y se vuela a el.

       Aquí SÍ hay que voltear las coordenadas a mano. MongoDB guarda
       [lng, lat] y L.latLngBounds espera [lat, lng]; en el efecto 3 no hizo
       falta porque L.geoJSON hace el volteo solo, pero latLngBounds no sabe
       nada de GeoJSON.

       coordinates[0] es el anillo exterior: un Polygon de GeoJSON es una
       lista de anillos, y cada anillo una lista de puntos [lng, lat].

       focusZoneSignal es un contador por la misma razón que fitAllSignal:
       pulsar dos veces la misma zona (después de mover el mapa) debe volver
       a encuadrarla, y el id solo no cambiaria. */
    useEffect(() => {
        const map = mapRef.current;

        if (!map || !focusZoneId) return;

        const zone = zonesRef.current.find((item) => item.id === focusZoneId);

        if (!zone) return;

        const bounds = L.latLngBounds(
            zone.area.coordinates[0].map(([lng, lat]) => [lat, lng])
        );

        map.flyToBounds(bounds, { padding: [40, 40], duration: 1 });
    }, [focusZoneId, focusZoneSignal]);

    /* ─── Efecto 7: encuadrar todos los sitios visibles ────────────────
       fitAllSignal es un contador que MapPage incrementa al pulsar
       "Ver todos en el mapa". Se usa un número y no un booleano porque
       pulsar dos veces seguidas debe encuadrar dos veces, y un booleano
       que ya vale true no provocaria el efecto la segunda vez. */
    useEffect(() => {
        const map = mapRef.current;

        if (!map || !fitAllSignal || sites.length === 0) return;

        const bounds = L.latLngBounds(
            sites.map((site) => {
                const [longitude, latitude] = site.location.coordinates;

                return [latitude, longitude];
            })
        );

        map.flyToBounds(bounds, { padding: [60, 60], duration: 1 });
    }, [fitAllSignal, sites]);

    return <div ref={containerRef} className="map-canvas" />;
}

/* ─────────────────────────────────────────────────────────────────────────
   Contenido de los popups.

   Se construyen con createElement en vez de con una cadena de HTML por dos
   razones:
     1. Con addEventListener los botones siguen funcionando; dentro de una
        cadena habría que recurrir a onclick global.
     2. textContent escapa el texto. Si un sitio se llamara
        <img onerror=...>, con innerHTML se ejecutaria; así no.

   Esto es lo que cubre el requisito de editar y eliminar "dando clic sobre
   el popup".
   ───────────────────────────────────────────────────────────────────────── */

/** Crea un <span> de Material Symbols con el nombre del icono dentro. */
function icon(name) {
    const span = document.createElement("span");

    span.className = "material-symbols-outlined";
    span.textContent = name;

    return span;
}

function buildSitePopup(site, handlers) {
    const container = document.createElement("div");
    container.className = "map-popup";

    const title = document.createElement("h3");
    title.textContent = site.name;

    const chips = document.createElement("div");
    chips.className = "map-popup-chips";

    const categoryChip = document.createElement("span");
    categoryChip.className = "chip chip-outline";
    categoryChip.textContent = site.category
        ? `${site.category.icon} ${site.category.name}`
        : "Sin categoría";

    if (site.category) {
        categoryChip.style.color = site.category.color;
    }

    const costChip = document.createElement("span");
    costChip.className = `chip chip-${site.cost}`;
    costChip.textContent = COST_LABEL[site.cost] || site.cost;

    chips.append(categoryChip, costChip);

    const description = document.createElement("p");
    description.className = "map-popup-description";
    description.textContent = site.description || "Sin descripción.";

    const [longitude, latitude] = site.location.coordinates;

    const meta = document.createElement("div");
    meta.className = "map-popup-meta";

    const scheduleLine = document.createElement("span");
    scheduleLine.append(icon("schedule"), document.createTextNode(site.schedule || "Horario no registrado"));

    const coordinatesLine = document.createElement("span");
    coordinatesLine.className = "map-popup-coordinates";
    coordinatesLine.append(
        icon("location_on"),
        document.createTextNode(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`)
    );

    meta.append(scheduleLine, coordinatesLine);

    const actions = document.createElement("div");
    actions.className = "map-popup-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "button button-secondary button-small";
    editButton.append(icon("edit"), document.createTextNode("Editar"));
    editButton.addEventListener("click", () => handlers.current.onEditSite?.(site));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "button button-danger button-small";
    deleteButton.append(icon("delete"), document.createTextNode("Eliminar"));
    deleteButton.addEventListener("click", () => handlers.current.onDeleteSite?.(site));

    actions.append(editButton, deleteButton);

    container.append(title, chips, description, meta, actions);

    return container;
}

function buildZonePopup(zone, handlers) {
    const container = document.createElement("div");
    container.className = "map-popup";

    const title = document.createElement("h3");
    title.textContent = zone.name;

    const description = document.createElement("p");
    description.className = "map-popup-description";
    description.textContent = zone.description || "Sin descripción.";

    const meta = document.createElement("div");
    meta.className = "map-popup-meta";

    const vértices = document.createElement("span");
    // Se resta 1 porque el último vertice repite al primero para cerrar
    vértices.append(
        icon("timeline"),
        document.createTextNode(`${zone.area.coordinates[0].length - 1} vértices`)
    );

    meta.append(vértices);

    const actions = document.createElement("div");
    actions.className = "map-popup-actions";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "button button-danger button-small";
    deleteButton.append(icon("delete"), document.createTextNode("Eliminar zona"));
    deleteButton.addEventListener("click", () => handlers.current.onDeleteZone?.(zone));

    actions.append(deleteButton);

    container.append(title, description, meta, actions);

    return container;
}
