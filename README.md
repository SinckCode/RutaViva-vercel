# RutaViva — Guía cultural georreferenciada de León

> **Esta es la copia desplegable en Vercel + MongoDB Atlas.**
> El repositorio principal del proyecto, y el que se entrega, es
> [SinckCode/RutaViva](https://github.com/SinckCode/RutaViva); esta copia existe para
> tener la aplicación en línea sin depender del servidor propio. El código es el mismo
> salvo cinco cambios puntuales, detallados en [`DESPLIEGUE-VERCEL.md`](DESPLIEGUE-VERCEL.md).

Proyecto final · **Aplicación de Sistemas Geo-Referenciados** · Universidad La Salle Bajío · Grupo 712

Aplicación web que mapea los sitios culturales de León, Guanajuato: museos, templos,
teatros, parques, monumentos y mercados. Permite registrarlos sobre el mapa, trazar zonas
turísticas, programar eventos y publicar reseñas.

| | |
|---|---|
| **Frontend** | React 19 + Vite · Leaflet 1.9 + Leaflet-Geoman |
| **Backend** | Node.js 22 + Express 5 en capas |
| **Base de datos** | MongoDB 7 + Mongoose, con índices `2dsphere` |
| **Seguridad** | Contraseñas con bcrypt · Sesiones con JWT |

## En línea

| | |
|---|---|
| **Aplicación** | https://rutaviva.angelonesto.com |
| **API** | https://api-rutaviva.angelonesto.com |
| **Estado de la API** | https://api-rutaviva.angelonesto.com/api/health |
| **Repositorio** | https://github.com/SinckCode/RutaViva |

## Usuario de prueba

```
Correo:      profesor@rutaviva.mx
Contraseña:  RutaViva2026
```

La cuenta tiene rol `admin` y la base viene cargada con 16 sitios, 3 zonas, 6 categorías,
8 eventos y 10 reseñas.

---

## Requisitos

- **Node.js 22** o superior (`node -v`)
- **MongoDB 7** accesible, ya sea local, en un servidor propio o en Atlas

---

## Puesta en marcha local

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env     # y edita MONGODB_URI y JWT_SECRET
npm run seed             # carga las 6 colecciones y crea los índices
npm run dev              # http://localhost:3000
```

Si todo fue bien, la consola imprime un banner con el mapa completo de endpoints y
`● MONGODB conectado`.

Comprobación rápida:

```bash
curl http://localhost:3000/api/health
```

### 2. Frontend

En otra terminal:

```bash
cd frontend
npm install
cp .env.example .env     # VITE_API_URL apunta al backend
npm run dev              # http://localhost:5173
```

Abre <http://localhost:5173> y entra con el usuario de prueba.

---

## Variables de entorno

### `backend/.env`

| Variable | Para qué sirve |
|---|---|
| `PORT` | Puerto del servidor. Por defecto 3000 |
| `HOST` | Solo cosmético, para el banner de arranque |
| `NODE_ENV` | `development` o `production` |
| `FRONTEND_ORIGINS` | Lista separada por comas de los orígenes que CORS acepta. **En producción debe traer el dominio real del frontend** |
| `MONGODB_URI` | Cadena de conexión. Es la única línea que cambia entre MongoDB propio y Atlas |
| `JWT_SECRET` | Clave con la que se firman los tokens. Genérala con `openssl rand -hex 32` |
| `JWT_EXPIRES_IN` | Duración de la sesión, por ejemplo `8h` |
| `BCRYPT_SALT_ROUNDS` | Coste de bcrypt. 10 es el valor recomendado |

### `frontend/.env`

| Variable | Para qué sirve |
|---|---|
| `VITE_API_URL` | URL base del backend. Vite solo expone al navegador las variables con prefijo `VITE_` |

> El repositorio **no** contiene ningún `.env` real: ambos están en `.gitignore` y solo se
> versionan los `.env.example`.

---

## Arquitectura

```
RutaViva/
├── backend/
│   └── src/
│       ├── index.js              arranque: conecta MongoDB y solo entonces abre el puerto
│       ├── app.js                Express, CORS, bitácora, índice de endpoints, /api/health
│       ├── config/
│       │   └── database.js       connectDatabase() / disconnectDatabase()
│       ├── models/               esquemas de Mongoose (6 entidades)
│       │   ├── user.model.js         correo único, password con select:false
│       │   ├── category.model.js     nombre único, color hex, icono
│       │   ├── site.model.js         GeoJSON Point + índice 2dsphere
│       │   ├── zone.model.js         GeoJSON Polygon + índice 2dsphere
│       │   ├── event.model.js        referencia a Site y a User
│       │   └── review.model.js       referencia a Site y a User
│       ├── middlewares/
│       │   ├── auth.middleware.js    verifica el JWT y llena req.user
│       │   ├── error.handler.js      notFound, log y respuesta única de error
│       │   └── *.validator.js        validación de payload y de query por entidad
│       ├── routes/               routers delgados: validan, llaman al servicio, responden
│       ├── services/             toda la lógica y las consultas a MongoDB
│       ├── data/
│       │   ├── *.seed.js             datos de arranque
│       │   └── seed.js               carga las 6 colecciones y sincroniza índices
│       └── utils/
│           ├── appError.js           error con statusCode y details
│           └── escapeRegex.js        sanea el texto de ?search
│
└── frontend/
    └── src/
        ├── main.jsx              monta React, BrowserRouter y AuthProvider
        ├── App.jsx               mapa de rutas públicas y protegidas
        ├── api/client.js         único punto de contacto con el backend
        ├── context/AuthContext.jsx   sesión compartida por toda la app
        ├── components/
        │   ├── Icon.jsx              envoltorio de Material Symbols
        │   ├── Toast.jsx             confirmaciones flotantes
        │   ├── Footer.jsx            pie de las vistas internas
        │   ├── AuthAside.jsx         panel izquierdo de login y registro
        │   ├── MapCanvas.jsx         Leaflet dentro de React (useRef + useEffect)
        │   ├── SiteForm.jsx          alta y edición de ubicaciones
        │   ├── SitesTable.jsx        tabla en tiempo real, con paginación
        │   ├── FiltersBar.jsx        buscador y los tres filtros
        │   ├── ZoneModal.jsx         nombre de la zona recién dibujada
        │   ├── ConfirmDialog.jsx     confirmación de borrado
        │   ├── Navbar.jsx            navegación y sesión
        │   ├── ProtectedRoute.jsx    guardia de las vistas internas
        │   └── Alert.jsx             mensajes de éxito y error
        ├── pages/                LoginPage · RegisterPage · MapPage · CatalogPage · StatsPage
        └── styles/global.css     paleta y componentes, en variables CSS
```

El flujo de cada petición es siempre el mismo:

```
router  →  authenticate  →  validador  →  servicio  →  modelo  →  MongoDB
                 ↓ next(error)      ↓ next(error)   ↓ throw AppError
                            error.handler  →  respuesta JSON de error
```

Ningún router habla con Mongoose directamente y ningún servicio arma respuestas HTTP.
Los errores nunca se responden en el router: se pasan con `next(error)` y hay un solo
lugar que les da forma.

---

## API

Todo lo que no sea `/api/auth/*` exige la cabecera:

```
Authorization: Bearer <token>
```

### Autenticación — público

| Método | Ruta | Qué hace |
|---|---|---|
| `POST` | `/api/auth/register` | Crea la cuenta y devuelve usuario + token |
| `POST` | `/api/auth/login` | Valida credenciales contra el hash y devuelve token |
| `GET` | `/api/auth/me` | Perfil del token (requiere token) |

### Sitios — ubicaciones GeoJSON `Point`

| Método | Ruta | Qué hace |
|---|---|---|
| `GET` | `/api/sites?search=&category=&cost=&zone=` | Listado filtrado, con la categoría resuelta |
| `GET` | `/api/sites/geojson?...` | Lo mismo como `FeatureCollection` |
| `GET` | `/api/sites/stats` | Conteos para el panel de estadísticas |
| `GET` | `/api/sites/:id` | Detalle |
| `POST` | `/api/sites` | Crear |
| `PATCH` | `/api/sites/:id` | Actualización parcial |
| `DELETE` | `/api/sites/:id` | Eliminar, junto con sus eventos y reseñas |

### Zonas — GeoJSON `Polygon`

| Método | Ruta |
|---|---|
| `GET` | `/api/zones` · `/api/zones/geojson` · `/api/zones/:id` |
| `POST` | `/api/zones` |
| `PATCH` | `/api/zones/:id` |
| `DELETE` | `/api/zones/:id` |

### CRUD internos

| Entidad | Rutas |
|---|---|
| Categorías | `GET POST` `/api/categories` · `GET PATCH DELETE` `/api/categories/:id` |
| Eventos | `GET POST` `/api/events` · `GET PATCH DELETE` `/api/events/:id` |
| Reseñas | `GET POST` `/api/reviews` · `GET PATCH DELETE` `/api/reviews/:id` |

### Códigos de respuesta

| Código | Cuándo |
|---|---|
| `200` | Lectura o actualización correcta |
| `201` | Recurso creado |
| `400` | Validación fallida. Trae `error.details` con la lista de problemas |
| `401` | Falta el token, es inválido, caducó, o las credenciales no coinciden |
| `403` | Autenticado pero sin permiso (editar la reseña de otro) |
| `404` | El recurso o la ruta no existen |
| `409` | Conflicto: correo duplicado, o categoría en uso que no se puede borrar |
| `500` | Error no previsto. Nunca expone el detalle interno |

---

## Los tres filtros del buscador

```
GET /api/sites?search=teatro&category=<id>&cost=de_pago&zone=<id>
```

| Filtro | Cómo se resuelve en MongoDB |
|---|---|
| `search` | `RegExp` con bandera `i` sobre nombre, descripción y horario. El texto pasa por `escapeRegex` para que los paréntesis no rompan la consulta |
| `category` | Igualdad contra el `ObjectId` de la categoría |
| `cost` | Igualdad contra el enum `gratuito` / `de_pago` |
| `zone` | **`$geoWithin`** sobre el polígono de la zona, usando el índice `2dsphere` de `location`. No hay ninguna referencia guardada entre sitio y zona: la pertenencia se calcula con geometría |

Los cuatro se combinan entre sí, y el valor `all` (o la ausencia del parámetro) no filtra.

---

## Notas sobre GeoJSON

- Las coordenadas se guardan **siempre** como `[longitud, latitud]`. Leaflet trabaja al
  revés, con `[latitud, longitud]`: el cambio de orden se hace en un solo lugar de cada
  dirección —el service al escribir, el componente al leer—, nunca disperso.
- Un `Polygon` guarda **una lista de anillos**, y cada anillo es una lista de pares. Por
  eso `coordinates` tiene tres niveles de corchetes.
- El anillo debe estar **cerrado**: el último vértice es idéntico al primero. El validador
  lo comprueba y responde `400` si no es así.
- Sin el índice `2dsphere` MongoDB no puede resolver `$geoWithin`. Lo crea `npm run seed`
  al llamar a `syncIndexes()`.

---

## Scripts

### Backend

| Script | Qué hace |
|---|---|
| `npm start` | Arranca el servidor en modo producción |
| `npm run dev` | Arranca con nodemon, reinicia al guardar |
| `npm run seed` | Vacía y recarga las 6 colecciones, y sincroniza los índices |
| `npm run tunnel` | Abre el túnel SSH hacia el MongoDB del servidor propio |

### Frontend

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo en el puerto 5173 |
| `npm run build` | Compila a `dist/`, listo para servir con Nginx |
| `npm run preview` | Sirve `dist/` para comprobar la compilación |

---

## Despliegue

El procedimiento completo —MongoDB, PM2, Nginx y el túnel de Cloudflare— está documentado
paso a paso en [`../GUIA-PROYECTO-FINAL.md`](../GUIA-PROYECTO-FINAL.md), sección *Despliegue*.

Lo esencial:

1. El backend corre con PM2 en el puerto 3000 de la VM.
2. El frontend se compila con `npm run build` y Nginx sirve la carpeta `dist/`.
3. Nginx necesita `try_files $uri /index.html` para que las rutas de React Router
   (`/mapa`, `/catalogos`) funcionen al recargar la página.
4. `FRONTEND_ORIGINS` del backend debe traer el dominio público del frontend, o CORS
   bloqueará todas las peticiones.

---

## Equipo

| Integrante |
|---|
| Giorgio Lissandro Téllez Barrón |
| Guillermo Hernández Pérez |
| Samuel Yoshua Guzmán Gutiérrez |
| Ángel David Onesto Frías |

**Docente:** MTWDM. Jair Emmanuel Ramírez Flores
