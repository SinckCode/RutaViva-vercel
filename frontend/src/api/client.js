/* Unico punto por el que la aplicación habla con el backend.

   Todo lo que hace es:
     1. pegar la URL base del .env delante de la ruta,
     2. poner la cabecera Authorization con el token guardado,
     3. convertir un error HTTP en una excepcion de JavaScript con el
        mensaje que mando el backend.

   Gracias al punto 3, en los componentes basta con try / catch y nunca hay
   que andar revisando res.ok a mano. */

/* URL base del backend.

   En Vercel los dos servicios viven detrás del MISMO dominio: el rewrite
   de /api/(.*) manda al servicio "backend" y el de /(.*) al "frontend".
   Para el navegador la API es una ruta relativa del propio sitio, así que
   la base correcta es la cadena vacía: fetch("/api/sites") sale al mismo
   origen. Eso además evita CORS por completo.

   En desarrollo son dos procesos en puertos distintos (5173 y 3000), y
   ahí sí hace falta la URL completa, que llega por el .env.

   No se puede usar `VITE_API_URL || "http://localhost:3000"`: la cadena
   vacía es falsy, así que el build de producción caería al localhost y
   la aplicación publicada intentaría hablar con la máquina del visitante.
   Por eso se distingue "no configurada" de "configurada como vacía", y el
   respaldo depende de si es compilación de desarrollo o de producción. */
const URL_CONFIGURADA = import.meta.env.VITE_API_URL;

const API_URL = (
    URL_CONFIGURADA !== undefined && URL_CONFIGURADA !== ""
        ? URL_CONFIGURADA
        : import.meta.env.DEV
            ? "http://localhost:3000"
            : ""
).replace(/\/+$/, "");   // sin la diagonal final, para no armar "//api/sites"

// El token vive en localStorage para que la sesión sobreviva a un F5.
const TOKEN_KEY = "rutaviva_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const saveToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

/* Error de la API con el código HTTP y la lista de detalles que arma el
   errorHandler del backend. Los componentes lo usan para pintar el mensaje
   y, si hay, la lista de problemas de validación. */
export class ApiError extends Error {
    constructor(status, message, details) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.details = details || null;
    }
}

async function request(method, path, body) {
    const headers = {};
    const token = getToken();

    if (body !== undefined) {
        headers["Content-Type"] = "application/json";
    }

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    let response;

    try {
        response = await fetch(API_URL + path, {
            method,
            headers,
            body: body !== undefined ? JSON.stringify(body) : undefined
        });
    } catch {
        // fetch solo falla así cuando no hubo respuesta: servidor apagado,
        // sin internet o bloqueado por CORS antes de llegar.
        throw new ApiError(0, "No se pudo conectar con el servidor. Revisa tu conexión.");
    }

    // 204 No Content no trae cuerpo que parsear
    if (response.status === 204) {
        return null;
    }

    let payload = null;

    try {
        payload = await response.json();
    } catch {
        payload = null;
    }

    if (!response.ok) {
        const error = payload?.error || {};

        throw new ApiError(
            response.status,
            error.message || `Error ${response.status}`,
            error.details
        );
    }

    return payload;
}

/* Arma la cadena de consulta a partir de un objeto, saltandose los valores
   vacios y los "all": así la URL queda limpia y el backend recibe solo los
   filtros que de verdad se estan usando. */
function toQuery(params = {}) {
    const search = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
        if (value === undefined || value === null) return;
        if (value === "" || value === "all") return;

        search.append(key, value);
    });

    const query = search.toString();

    return query ? `?${query}` : "";
}

export const api = {
    // ─── Autenticación ───────────────────────────────────────────────
    login: (email, password) => request("POST", "/api/auth/login", { email, password }),
    register: (name, email, password) =>
        request("POST", "/api/auth/register", { name, email, password }),
    me: () => request("GET", "/api/auth/me"),

    // ─── Categorías (CRUD interno 1) ─────────────────────────────────
    getCategories: () => request("GET", "/api/categories"),
    createCategory: (data) => request("POST", "/api/categories", data),
    updateCategory: (id, data) => request("PATCH", `/api/categories/${id}`, data),
    deleteCategory: (id) => request("DELETE", `/api/categories/${id}`),

    // ─── Sitios (ubicaciones) ────────────────────────────────────────
    getSites: (filters) => request("GET", `/api/sites${toQuery(filters)}`),
    getSitesGeoJSON: (filters) => request("GET", `/api/sites/geojson${toQuery(filters)}`),
    getStats: () => request("GET", "/api/sites/stats"),
    createSite: (data) => request("POST", "/api/sites", data),
    updateSite: (id, data) => request("PATCH", `/api/sites/${id}`, data),
    deleteSite: (id) => request("DELETE", `/api/sites/${id}`),

    // ─── Zonas (polígonos) ───────────────────────────────────────────
    getZones: () => request("GET", "/api/zones"),
    createZone: (data) => request("POST", "/api/zones", data),
    updateZone: (id, data) => request("PATCH", `/api/zones/${id}`, data),
    deleteZone: (id) => request("DELETE", `/api/zones/${id}`),

    // ─── Eventos (CRUD interno 2) ────────────────────────────────────
    getEvents: (filters) => request("GET", `/api/events${toQuery(filters)}`),
    createEvent: (data) => request("POST", "/api/events", data),
    updateEvent: (id, data) => request("PATCH", `/api/events/${id}`, data),
    deleteEvent: (id) => request("DELETE", `/api/events/${id}`),

    // ─── Reseñas (CRUD interno 3) ────────────────────────────────────
    getReviews: (filters) => request("GET", `/api/reviews${toQuery(filters)}`),
    createReview: (data) => request("POST", "/api/reviews", data),
    updateReview: (id, data) => request("PATCH", `/api/reviews/${id}`, data),
    deleteReview: (id) => request("DELETE", `/api/reviews/${id}`)
};
