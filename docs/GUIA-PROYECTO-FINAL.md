# Universidad La Salle Bajío

## Facultad de Ingeniería

### Aplicación de Sistemas Geo-Referenciados

---

**Proyecto final:** RutaViva — Guía cultural georreferenciada de León, Guanajuato

**Integrantes:**

- Giorgio Lissandro Téllez Barrón
- Guillermo Hernández Pérez
- Samuel Yoshua Guzmán Gutiérrez
- Ángel David Onesto Frías

**Grupo:** 712

**Docente:** MTWDM. Jair Emmanuel Ramírez Flores

**Fecha:** 29 / NOV / 2026

---

## Índice

| Sección | Contenido |
|---|---|
| 1 | La problemática y cómo la resuelve la aplicación |
| 2 | Trazabilidad: dónde está cada punto de la rúbrica |
| 3 | Investigación: conceptos y métodos empleados |
| 4 | De dónde venimos: lo que ya existía al cerrar el parcial 3 |
| 5 | Arquitectura general y el viaje de una petición |
| 6 | Desarrollo del backend, paso a paso |
| 7 | Desarrollo del frontend, paso a paso |
| 7b | El sistema de diseño: de Stitch al CSS |
| 8 | Decisiones de diseño y por qué se tomaron así |
| 9 | Pruebas realizadas |
| 10 | Despliegue |
| 11 | Receta para replicar el proyecto desde cero |
| 12 | Problemas que aparecieron y cómo se resolvieron |
| 13 | Conclusiones |
| A | Anexo: referencia rápida de comandos |

---

## 1. La problemática y cómo la resuelve la aplicación

### El problema

León es la ciudad más poblada de Guanajuato y tiene una vida cultural que no se nota.
Hay museos, templos del siglo XVIII, un teatro de 1880, un barrio fundacional con talleres
de piel todavía en activo y mercados donde se cocina lo mismo desde hace décadas. Pero
esa información está **dispersa y sin coordenadas**:

- Las páginas oficiales publican direcciones en texto ("Calz. de los Héroes s/n"), no
  ubicaciones. Para alguien que no conoce la ciudad, una dirección sin punto en el mapa no
  resuelve nada.
- Los eventos culturales se anuncian en redes sociales y desaparecen del muro en dos días.
- No hay forma de preguntar algo tan básico como *"¿qué hay abierto y gratis dentro del
  Centro Histórico?"*, porque nadie tiene los sitios ni las zonas en un formato consultable.

El resultado típico es que el visitante acaba en los tres lugares de siempre y el resto
de la oferta cultural sigue invisible.

### La solución

**RutaViva** es una aplicación web donde la ubicación no es un adorno: es el eje de todo.

| Lo que hace | Cómo resuelve el problema |
|---|---|
| Cada sitio se registra **haciendo clic sobre el mapa** y se guarda como GeoJSON `Point` | Deja de haber direcciones en texto: hay coordenadas consultables |
| El usuario **dibuja zonas** (Centro Histórico, Corredor Forum Cultural…) como GeoJSON `Polygon` | La ciudad se puede recortar en áreas con sentido turístico |
| El filtro por zona se resuelve con **`$geoWithin`** sobre el polígono | Responde *"qué hay dentro de esta zona"* preguntándoselo a la geometría, no a una etiqueta escrita a mano |
| Los **eventos** cuelgan de un sitio concreto | Un evento deja de ser un cartel suelto: tiene lugar y coordenadas |
| Las **reseñas** son de la comunidad | La información se mantiene viva sin depender de una institución |
| Todo se consulta en **mapa y tabla a la vez**, con los mismos filtros | Se puede explorar visualmente o buscar un dato puntual |

La prueba de que la geografía es central y no decorativa: **si se quitara el mapa, el
filtro por zona dejaría de existir**. No es una capa visual encima de una base de datos
normal; la base de datos misma razona en términos de geometría.

---

## 2. Trazabilidad: dónde está cada punto de la rúbrica

Esta tabla es el mapa entre lo que pide la rúbrica y el archivo donde está hecho.

### Requisitos técnicos obligatorios

| Requisito | Dónde está | Cómo se cumple |
|---|---|---|
| Frontend con plantilla de Angular/React/Vue | `frontend/` | Proyecto **React 19 + Vite 7**. No hay un solo `.html` suelto: `index.html` solo contiene `<div id="root">` |
| Mapa con Leaflet o Mapbox | `frontend/src/components/MapCanvas.jsx` | **Leaflet 1.9** con **Leaflet-Geoman** para el trazo de polígonos |
| Backend Express con `config`, `models`, `routes`, `services`, `middlewares`, `utils` | `backend/src/` | Las seis carpetas existen y cada una hace solo lo suyo |
| MongoDB con Mongoose, `Point` y `Polygon` en `[lng, lat]` con `2dsphere` | `backend/src/models/site.model.js` y `zone.model.js` | `location` es `Point`, `area` es `Polygon`, ambos con `schema.index({ ...: "2dsphere" })` |
| Contraseñas cifradas, credenciales solo en `.env`, con `.env.example` | `backend/src/services/auth.service.js` | **bcrypt** con 10 rondas de sal. Hay `.env.example` en backend y frontend; los `.env` reales están en `.gitignore` |
| Despliegue accesible desde internet | Sección 10 | Backend con PM2, frontend compilado servido por Nginx, ambos expuestos por túnel de Cloudflare |

### Rúbrica de funcionalidad

| Requerimiento | Valor | Dónde está |
|---|---|---|
| **Inicio de sesión** | 10 | `pages/LoginPage.jsx` → `POST /api/auth/login` → `auth.service.js` compara con `bcrypt.compare`. Sin token, `authenticate` responde `401` y `ProtectedRoute` manda al login |
| **Registro de usuarios** | 10 | `pages/RegisterPage.jsx` → `POST /api/auth/register`. Hash con bcrypt, correo con índice `unique` → `409` si está repetido |
| **3 CRUD internos con relación por referencia** | 10 | **Categorías**, **Eventos** y **Reseñas** en `pages/CatalogPage.jsx`. Relaciones: `Site→Category`, `Site→User`, `Event→Site`, `Event→User`, `Review→Site`, `Review→User`, `Zone→User`. Todas resueltas con `populate()` |
| **Registro de ubicaciones exactas** | 5 | Clic en el mapa → `onPickCoordinates` llena lat/lng → `POST /api/sites` → se guarda como `Point [lng, lat]` y aparece con su popup |
| **Edición de ubicaciones desde el popup** | 5 | `MapCanvas.jsx`, función `buildSitePopup`: el botón **Editar** del popup llama a `onEditSite`, que carga el sitio en el formulario |
| **Eliminación de ubicaciones desde el popup** | 5 | Mismo popup, botón **Eliminar** → `ConfirmDialog` → `DELETE /api/sites/:id` |
| **Tabla de ubicaciones en tiempo real** | 10 | `components/SitesTable.jsx`. Trae todos los campos menos el ID, la categoría **por nombre** gracias a `populate`, y se repinta sola tras cada operación |
| **Búsqueda y filtros resueltos en el backend** | 10 | `?search=` + `?category=` + `?zone=` (+ `?cost=` de pilón). Se resuelven en `sites.service.js`, método `buildQuery` |
| **Trazo de zonas en el mapa** | 15 | Leaflet-Geoman dibuja, `ZoneModal` pide el nombre, se guarda como `Polygon`, y `GET /api/zones` las recarga en cada arranque |
| **Diseño de interfaz, mínimo 3 vistas** | 10 | **Cinco**: Login, Registro, Mapa+Tabla, Catálogos y Estadísticas. `Alert.jsx` centraliza los mensajes de éxito y error |
| **Estructura del backend y códigos HTTP** | 10 | Capas separadas, `AppError`, `notFoundHandler` y `errorHandler`. Se usan `200`, `201`, `400`, `401`, `403`, `404`, `409` y `500` |

---

## 3. Investigación: conceptos y métodos empleados

| Concepto / método | Para qué sirve |
|---|---|
| **bcrypt** | Función de hash diseñada a propósito para ser **lenta**. Genera una sal aleatoria por contraseña, la mezcla y repite el algoritmo `2^rondas` veces. Que sea lenta es la característica, no el defecto: encarece el ataque por fuerza bruta. El resultado son 60 caracteres irreversibles |
| **Sal (salt)** | Valor aleatorio distinto para cada contraseña, guardado dentro del propio hash. Hace que dos usuarios con la contraseña `12345678` tengan hashes **distintos**, lo que anula las tablas precalculadas (rainbow tables) |
| `bcrypt.compare(claro, hash)` | No descifra nada —no se puede—. Extrae la sal del hash guardado, vuelve a aplicar el algoritmo al texto que escribió el usuario y compara los dos resultados |
| **JWT (JSON Web Token)** | Cadena de tres partes separadas por puntos: cabecera, payload y firma. El payload es **legible por cualquiera**, así que ahí solo va información no sensible. Lo que nadie puede falsificar es la firma, que depende de `JWT_SECRET` |
| **Autenticación sin estado** | El servidor no guarda sesiones en memoria: cada petición trae su token y se verifica sola. Eso permite reiniciar el backend sin tirar a los usuarios, y escalarlo a varias instancias |
| `Authorization: Bearer <token>` | Cabecera estándar para mandar el token. El middleware `authenticate` la lee, verifica la firma y llena `req.user` |
| **GeoJSON `Point`** | `{ type: "Point", coordinates: [lng, lat] }`. El orden es **longitud primero**, al contrario de como se suele decir «latitud y longitud» y al contrario de Leaflet |
| **GeoJSON `Polygon`** | `{ type: "Polygon", coordinates: [ anillo ] }`. Hay un nivel más de arreglo porque un polígono puede tener huecos: el primer anillo es el contorno, los siguientes son agujeros. El anillo debe **cerrarse** repitiendo el primer punto al final |
| **Índice `2dsphere`** | Índice que proyecta las coordenadas sobre una esfera. Sin él, MongoDB rechaza `$geoWithin`, `$near` y `$geoNear` sobre ese campo |
| `$geoWithin` | Operador de consulta que devuelve los documentos cuya geometría cae **dentro** de otra. Aquí resuelve el filtro por zona en una sola consulta, sin calcular nada en JavaScript |
| **`ObjectId` + `populate`** | La relación por referencia de MongoDB. El documento guarda solo el id de otro; `populate("category")` hace la segunda consulta y sustituye el id por el documento. Es lo que permite que la tabla muestre «Museo» y no `6b0ca76f…` |
| **`populate` anidado** | `populate({ path: "site", populate: { path: "category" } })`. Resuelve dos saltos: evento → sitio → categoría |
| `select: false` | Marca un campo para que las consultas **no lo traigan** salvo que se pida con `.select("+campo")`. Se usa en `password`: así ni por descuido puede acabar en una respuesta JSON |
| `toJSON: { transform }` | Da forma a lo que sale por la API sin tocar lo que se guarda: oculta `__v`, convierte `_id` en una propiedad `id` de texto y borra `password` |
| **Validación en dos capas** | El navegador valida para dar respuesta inmediata; el backend valida porque es el único que de verdad protege. Cualquiera puede mandar un `POST` con `curl` saltándose el formulario |
| **`RegExp` + escape** | La búsqueda libre se traduce a una expresión regular con bandera `i`. Hay que neutralizar los caracteres especiales del texto del usuario, o un `search=Teatro (centro)` rompe la consulta |
| **`markModified`** | Mongoose detecta cambios comparando campos, pero no mira dentro de arreglos anidados. Al reemplazar los vértices de un polígono hay que avisarle o el `save()` no escribe nada |
| **React: estado y renderizado** | Un componente se vuelve a pintar cuando cambia su estado. No se toca el DOM a mano: se cambia el estado y React calcula la diferencia |
| **Componente controlado** | Un `<input>` cuyo valor sale del estado y que lo actualiza en cada tecla. Es lo que permite que un clic en el mapa rellene latitud y longitud sin tocar el DOM |
| **`useRef`** | Guarda un valor que sobrevive entre renders **sin** provocar un re-render al cambiar. Se usa para la instancia de Leaflet y para el div que la contiene |
| **`useEffect`** | El lugar donde React permite efectos secundarios: crear el mapa, pedir datos, poner escuchadores. Su arreglo de dependencias decide cuándo se vuelve a ejecutar |
| **Función de limpieza de `useEffect`** | Lo que devuelve el efecto se ejecuta al desmontar. Sin ella, Leaflet se quejaría de que el contenedor ya está inicializado al volver a la vista |
| **`useCallback`** | Memoriza una función para que no se cree una nueva en cada render. Importa cuando esa función es dependencia de un efecto: sin memorizar, el efecto entraría en bucle |
| **Stale closure** | Un escuchador registrado una sola vez se queda con la versión de las funciones que existía en ese momento. Se resuelve guardándolas en una `ref` que se reescribe en cada render |
| **Debounce** | Esperar un momento antes de actuar. Los filtros esperan 300 ms: sin eso, escribir «teatro» lanzaría seis peticiones |
| **Contexto de React** | Un valor declarado arriba del árbol que cualquier componente de abajo puede leer sin pasar props. Aquí lleva la sesión |
| **Enrutado del lado del cliente** | React Router cambia la URL y el componente sin recargar. Obliga a configurar el servidor con `try_files $uri /index.html`, o recargar en `/mapa` daría 404 |
| **CORS** | El navegador bloquea las peticiones a otro origen salvo que el servidor conteste que las acepta. Por eso `FRONTEND_ORIGINS` debe traer el dominio real del frontend en producción |
| **Variables `VITE_`** | Vite solo expone al navegador las variables de entorno con ese prefijo. Es una barrera deliberada: evita filtrar secretos del servidor al bundle |
| **Borrado en cascada manual** | MongoDB no tiene `ON DELETE CASCADE`. Al borrar un sitio hay que borrar a mano sus eventos y reseñas, o quedarían apuntando a un documento inexistente |
| **Seed idempotente** | `deleteMany({})` + `insertMany(...)` + `syncIndexes()`. Se puede correr las veces que haga falta y siempre deja la base en el mismo estado conocido |

---

## 4. De dónde venimos: lo que ya existía al cerrar el parcial 3

El proyecto final no empieza de cero. Esto es lo que ya estaba resuelto y lo que hubo que
inventar.

| | Parcial 1 | Parcial 2 | Parcial 3 | **Proyecto final** |
|---|---|---|---|---|
| Mapa | Leaflet, marcadores, capas, leyenda | — | — | Lo mismo, **dentro de React** |
| Datos | Arreglo en el navegador | Arreglo en el servidor | **MongoDB + Mongoose** | MongoDB + Mongoose |
| Backend | — | Express en capas | + `config`, `models`, validadores por entidad | + `auth`, relaciones, `$geoWithin` |
| Frontend | HTML + JS suelto | HTML + JS suelto | HTML + JS suelto | **React + Vite** |
| Consumo de la API | — | Solo Postman | Solo Postman | **El frontend consume la API de verdad** |
| Usuarios | — | — | — | **Registro, login, bcrypt, JWT** |
| Polígonos | — | — | — | **Geoman + GeoJSON Polygon** |
| Relaciones | — | — | — | **ObjectId + populate** |

Lo que se conservó tal cual, porque ya funcionaba:

- `utils/appError.js` — idéntico al del parcial 3.
- `utils/escapeRegex.js` — idéntico.
- `config/database.js` — idéntico.
- `middlewares/error.handler.js` — mismo esqueleto, con dos traducciones nuevas para los
  errores de JWT.
- El patrón `validateXPayload({ partial })` de los validadores.
- El patrón de los routers: validar, llamar al service, responder, `next(error)`.
- El banner de arranque y el cierre ordenado con `SIGINT`/`SIGTERM`.

Lo que fue genuinamente nuevo: autenticación, relaciones entre entidades, polígonos,
`$geoWithin` y todo el frontend.

---

## 5. Arquitectura general y el viaje de una petición

```
┌─────────────────────────────────────────────────────────────────────┐
│  NAVEGADOR                                                          │
│                                                                     │
│   React (Vite)                                                      │
│     ├─ AuthContext ........ guarda el usuario y el token            │
│     ├─ ProtectedRoute ..... bloquea las vistas internas             │
│     ├─ Páginas ............ Login · Registro · Mapa · Catálogos ·   │
│     │                       Estadísticas                            │
│     ├─ MapCanvas .......... Leaflet + Geoman sobre un div propio    │
│     └─ api/client.js ...... fetch + Authorization: Bearer <token>   │
└──────────────────────────────┬──────────────────────────────────────┘
                               │  HTTPS · JSON
                               ▼
┌─────────────────────────────────────────────────────────────────────┐
│  SERVIDOR (Node.js + Express)                                       │
│                                                                     │
│   app.js        CORS · express.json · bitácora · /api/health        │
│        │                                                            │
│   routes/       ¿existe la ruta?                                    │
│        │                                                            │
│   authenticate  ¿el token es válido?            → 401 si no         │
│        │                                                            │
│   validators    ¿los datos tienen sentido?      → 400 si no         │
│        │                                                            │
│   services      la lógica y las consultas       → 404 / 409 si no   │
│        │                                                            │
│   models        los esquemas de Mongoose        → 400 si no valida  │
└──────────────────────────────┬──────────────────────────────────────┘
                               │  driver de MongoDB
                               ▼
┌─────────────────────────────────────────────────────────────────────┐
│  MONGODB                                                            │
│   users · categories · sites · zones · events · reviews             │
│   índices: unique(email), unique(name), 2dsphere(location),         │
│            2dsphere(area)                                           │
└─────────────────────────────────────────────────────────────────────┘
```

### El viaje de una petición, con un ejemplo concreto

`POST /api/sites` con el cuerpo de un sitio nuevo:

| Paso | Archivo | Qué pasa |
|---|---|---|
| 1 | `app.js` | CORS comprueba el origen. `express.json()` convierte el cuerpo en objeto |
| 2 | `routes/index.js` | La ruta empieza por `/api`, no es `/api/auth`, así que pasa por `authenticate` |
| 3 | `middlewares/auth.middleware.js` | Lee `Authorization`, verifica la firma del token, llena `req.user`. Si falla → `401` |
| 4 | `routes/sites.router.js` | Coincide `POST /`, ejecuta el middleware `validateSitePayload()` |
| 5 | `middlewares/site.validator.js` | Comprueba tipos, longitudes y rangos. Si algo falla → `next(new AppError(400, ..., errores))` |
| 6 | `routes/sites.router.js` | Llama a `sitesService.create(req.body, req.user.id)` |
| 7 | `services/sites.service.js` | Comprueba que la categoría exista (`404` si no), voltea las coordenadas a `[lng, lat]`, inserta |
| 8 | `models/site.model.js` | Mongoose valida contra el esquema. Si falla → `ValidationError` |
| 9 | `services/sites.service.js` | Vuelve a leer el documento con `populate` para devolverlo completo |
| 10 | `routes/sites.router.js` | `res.status(201).json({ message, data })` |

Y si en cualquiera de esos pasos algo lanza:

| Paso | Archivo | Qué pasa |
|---|---|---|
| E1 | cualquiera | `next(error)` o `throw` dentro de un `try/catch` que llama a `next(error)` |
| E2 | `error.handler.js` → `logErrors` | Lo escribe en la consola del servidor con fecha, ruta y stack |
| E3 | `error.handler.js` → `errorHandler` | Traduce los errores de Mongoose y de JWT a `AppError`, y arma **la única** respuesta de error de toda la API |

Hay **un solo lugar** en todo el backend donde se construye una respuesta de error. Esa es
la razón de que todos los errores tengan exactamente la misma forma.

---

## 6. Desarrollo del backend, paso a paso

### Paso 1 — El proyecto y las dependencias

```bash
mkdir -p backend/src/{config,models,middlewares,routes,services,data,utils}
cd backend
npm init -y
npm install express cors dotenv mongoose bcryptjs jsonwebtoken
npm install --save-dev nodemon
```

| Paquete | Para qué |
|---|---|
| `express` | El servidor HTTP y el sistema de middlewares |
| `cors` | Decirle al navegador qué orígenes pueden llamar a la API |
| `dotenv` | Leer el `.env` sin escribir secretos en el código |
| `mongoose` | El ODM: esquemas, validación, `populate`, índices |
| `bcryptjs` | Hash de contraseñas. Se eligió `bcryptjs` sobre `bcrypt` porque es JavaScript puro y no necesita compilarse en cada máquina — en Windows eso ahorra instalar herramientas de compilación |
| `jsonwebtoken` | Firmar y verificar los tokens de sesión |
| `nodemon` | Reiniciar el servidor al guardar, solo en desarrollo |

Y los scripts de `package.json`:

```json
"scripts": {
  "start": "node src/index.js",
  "dev":   "nodemon src/index.js",
  "seed":  "node src/data/seed.js"
}
```

### Paso 2 — El `.env` y su ejemplo

Nada sensible se escribe en el código. El `.env` real está en `.gitignore`; lo que se
versiona es `.env.example`, con la misma forma pero sin valores reales.

```bash
PORT=3000
FRONTEND_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
MONGODB_URI=mongodb://USUARIO:PASSWORD@127.0.0.1:27018/rutaviva?authSource=admin
JWT_SECRET=cambia_esto_por_una_cadena_larga_y_aleatoria
JWT_EXPIRES_IN=8h
BCRYPT_SALT_ROUNDS=10
```

El `JWT_SECRET` se genera con:

```bash
openssl rand -hex 32
```

Si ese secreto se filtra, **cualquiera puede firmar tokens válidos** y entrar como
cualquier usuario. Es el dato más delicado del proyecto.

### Paso 3 — La conexión (`config/database.js`)

```js
async function connectDatabase() {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
        throw new Error("Falta la variable MONGODB_URI en el archivo .env");
    }

    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });

    return mongoose.connection.name;
}
```

Dos detalles que importan:

- `serverSelectionTimeoutMS: 10000` — si la base no responde, falla en 10 segundos en vez
  de quedarse colgado para siempre.
- Devuelve el nombre de la base, que el banner imprime. Sirve para darse cuenta a tiempo
  de que se está trabajando contra la base equivocada.

### Paso 4 — Los seis modelos y sus relaciones

#### El diagrama

```
         ┌──────────────┐
         │     User     │
         │  name        │
         │  email  ◄── unique
         │  password ◄── bcrypt, select:false
         │  role        │
         └──────┬───────┘
                │ createdBy / user
    ┌───────────┼───────────┬──────────────┐
    │           │           │              │
    ▼           ▼           ▼              ▼
┌────────┐  ┌────────┐  ┌────────┐   ┌──────────┐
│  Zone  │  │  Site  │  │ Event  │   │  Review  │
│ area ◄─┼──┤location│  │        │   │          │
│Polygon │  │ Point  │  │        │   │          │
│2dsphere│  │2dsphere│  │        │   │          │
└────────┘  └───┬────┘  └───┬────┘   └────┬─────┘
                │           │             │
                │  ◄────────┴─────────────┘
                │        site
                ▼
         ┌──────────────┐
         │   Category   │
         │  name ◄── unique
         │  color       │
         │  icon        │
         └──────────────┘

Zone ↔ Site NO tienen relación por referencia.
La pertenencia se calcula con geometría: $geoWithin.
```

#### Las siete relaciones por referencia

| Desde | Hacia | Campo | Para qué |
|---|---|---|---|
| `Site` | `Category` | `category` | Da nombre, color e icono al sitio. **Es la relación principal** |
| `Site` | `User` | `createdBy` | Quién registró el sitio |
| `Zone` | `User` | `createdBy` | Quién dibujó la zona |
| `Event` | `Site` | `site` | Dónde ocurre el evento |
| `Event` | `User` | `createdBy` | Quién lo programó |
| `Review` | `Site` | `site` | Qué lugar se está reseñando |
| `Review` | `User` | `user` | Quién escribió la reseña |

#### `user.model.js` — lo importante

```js
email: {
    type: String,
    required: true,
    unique: true,      // crea un índice único en MongoDB
    lowercase: true,   // "Juan@X.com" y "juan@x.com" son el mismo correo
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "El correo no tiene un formato valido."]
},
password: {
    type: String,
    required: true,
    select: false      // las consultas NO lo traen salvo que se pida
}
```

Y en `toJSON`:

```js
transform(doc, ret) {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.password;   // cinturón y tirantes
    return ret;
}
```

`select: false` ya evita que el hash salga, pero `delete ret.password` lo garantiza incluso
en el caso en que alguien lo pida explícitamente con `.select("+password")` y después
devuelva el documento por error. Es barato y cierra la puerta del todo.

#### `site.model.js` — el `Point`

```js
location: {
    type: {
        type: String,
        enum: ["Point"],
        default: "Point"
    },
    coordinates: {
        type: [Number],   // [longitud, latitud]
        required: true
    }
}

siteSchema.index({ location: "2dsphere" });
```

Ese `type: { type: ... }` anidado no es un error de dedo. `type` es palabra reservada de
Mongoose: para declarar un campo que **se llame** `type`, hay que envolverlo así.

#### `zone.model.js` — el `Polygon`

```js
area: {
    type: {
        type: String,
        enum: ["Polygon"],
        default: "Polygon"
    },
    coordinates: {
        type: [[[Number]]],   // lista de anillos, anillo de puntos, punto de 2 números
        required: true
    }
}

zoneSchema.index({ area: "2dsphere" });
```

Los **tres** niveles de corchetes son la parte que más confunde:

```
[                              ← lista de anillos
  [                            ← anillo exterior
    [-101.688, 21.113],        ← punto 1   [lng, lat]
    [-101.673, 21.114],        ← punto 2
    [-101.672, 21.127],        ← punto 3
    [-101.688, 21.113]         ← cierre: idéntico al punto 1
  ]
]
```

### Paso 5 — Seguridad: bcrypt

Todo el cifrado vive en `services/auth.service.js`. Se puso en el service y no en un hook
`pre("save")` del modelo por una razón concreta: así es **visible**. Cuando alguien lea el
registro, la línea del hash está ahí, en la misma función; no hay que saber que existe un
hook escondido en otro archivo.

```js
const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;

async register(data) {
    const email = String(data.email).trim().toLowerCase();

    const existing = await UserModel.findOne({ email });

    if (existing) {
        throw new AppError(409, "Ya existe una cuenta registrada con ese correo.");
    }

    const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);

    const user = await UserModel.create({
        name: String(data.name).trim(),
        email,
        password: passwordHash,     // ← el hash, nunca el texto
        role: "visitante"
    });

    return { user, token: this.signToken(user) };
}
```

Qué produce `bcrypt.hash("RutaViva2026", 10)`:

```
$2b$10$N9qo8uLOickgx2ZMRZoMye.IjZAgcfl7p92ldGxad68LJZdL17lhW
 │   │  └───────────────┬──────────────┘└────────┬────────┘
 │   │                  sal (22 car.)        hash (31 car.)
 │   └── rondas: 2^10 = 1024 iteraciones
 └────── versión del algoritmo
```

La sal viaja **dentro** del hash. Por eso `compare` no necesita guardarla por separado.

Y el login:

```js
async login(data) {
    const email = String(data.email).trim().toLowerCase();

    // select("+password") porque el esquema lo tiene en select: false
    const user = await UserModel.findOne({ email }).select("+password");

    if (!user) {
        throw new AppError(401, "Correo o contrasena incorrectos.");
    }

    const passwordMatches = await bcrypt.compare(data.password, user.password);

    if (!passwordMatches) {
        throw new AppError(401, "Correo o contrasena incorrectos.");
    }

    return { user, token: this.signToken(user) };
}
```

**El mensaje de error es el mismo en los dos casos, y eso es deliberado.** Si dijera
«ese correo no está registrado» en un caso y «contraseña incorrecta» en el otro, cualquiera
podría averiguar qué correos tienen cuenta probándolos uno a uno. Se llama *enumeración de
usuarios* y es una fuga de información real.

### Paso 6 — Seguridad: JWT

```js
signToken(user) {
    return jwt.sign(
        { sub: user.id, name: user.name, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "8h" }
    );
}
```

En el payload **no va la contraseña ni nada sensible**, porque el payload de un JWT es
simplemente Base64: se lee pegándolo en jwt.io. Lo que protege el token no es que sea
ilegible, es que está **firmado**.

El portero es `middlewares/auth.middleware.js`:

```js
function authenticate(req, res, next) {
    const header = req.headers.authorization || "";

    if (!header.startsWith("Bearer ")) {
        return next(new AppError(401, "Falta el token de sesion. Inicia sesion para continuar."));
    }

    const token = header.slice(7).trim();

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);

        req.user = {
            id: payload.sub,
            name: payload.name,
            email: payload.email,
            role: payload.role
        };

        next();
    } catch (error) {
        next(error);   // el errorHandler lo traduce a un 401 legible
    }
}
```

Y se engancha **una sola vez** en `routes/index.js`:

```js
function routerApi(app) {
    const apiRouter = express.Router();

    app.use("/api", apiRouter);

    apiRouter.use("/auth", authRouter);       // público

    apiRouter.use(authenticate);              // ← frontera

    apiRouter.use("/categories", categoriesRouter);
    apiRouter.use("/sites", sitesRouter);
    apiRouter.use("/zones", zonesRouter);
    apiRouter.use("/events", eventsRouter);
    apiRouter.use("/reviews", reviewsRouter);
}
```

Esa línea suelta en medio es la frontera entre lo público y lo privado. Todo lo que se
registre **después** queda protegido sin tener que repetir nada en cada endpoint. Y el
orden importa: si `authenticate` fuera antes de `/auth`, nadie podría iniciar sesión nunca,
porque para iniciar sesión hace falta no tener token todavía.

### Paso 7 — Los validadores

Cada entidad tiene su validador en `middlewares/`. Todos siguen el mismo patrón, heredado
del parcial 3:

```js
function validateSitePayload(options = {}) {
    const { partial = false } = options;

    return function sitePayloadValidator(req, res, next) {
        // partial = false → POST : exige los campos obligatorios
        // partial = true  → PATCH: exige al menos uno y valida solo lo enviado
    };
}
```

Es una **fábrica de middlewares**: la función externa recibe la configuración y devuelve
el middleware de verdad. Así el mismo código sirve para `POST` y para `PATCH`:

```js
router.post("/", validateSitePayload(), ...);
router.patch("/:id", validateSitePayload({ partial: true }), ...);
```

Qué comprueba cada validador:

| Comprobación | Por qué |
|---|---|
| Campos obligatorios presentes (solo en `POST`) | Un sitio sin coordenadas no tiene sentido |
| Al menos un campo (solo en `PATCH`) | Un `PATCH` vacío no es un error del servidor, es un error de quien llama |
| Tipos y longitudes | Que el nombre sea texto de 4 a 90 caracteres |
| Rangos numéricos | Latitud entre −90 y 90, longitud entre −180 y 180 |
| Valores de enum | `cost` solo puede ser `gratuito` o `de_pago` |
| Forma de los `ObjectId` | `mongoose.isValidObjectId()` antes de tocar la base |
| **Campos no permitidos** | Si el cuerpo trae algo que no está en `ALLOWED_FIELDS`, se rechaza |

Esa última merece explicación. En `review.validator.js`, `ALLOWED_FIELDS` es
`["site", "rating", "comment"]` — **`user` no está**. Si alguien intentara:

```json
{ "site": "...", "rating": 5, "user": "000000000000000000000000" }
```

el validador responde `400: Campos no permitidos: user`. El autor de una reseña sale
siempre de `req.user.id`, es decir, del token. **Nunca del cuerpo de la petición.**

Y todos los errores se acumulan en un arreglo y se devuelven juntos:

```js
if (errors.length > 0) {
    return next(new AppError(400, "La informacion enviada no es valida.", errors));
}
```

Devolverlos todos de golpe es mejor que parar en el primero: el usuario corrige una vez en
vez de descubrir los problemas de uno en uno.

### Paso 8 — Los services

Aquí vive toda la lógica. Un service por entidad, exportado como una instancia ya creada
(`module.exports = new SitesService()`), igual que en los parciales anteriores.

#### Los filtros (`sites.service.js`)

```js
async buildQuery(filters = {}) {
    const { search = "", category = "all", cost = "all", zone = "all" } = filters;

    const query = {};

    if (category && category !== "all") query.category = category;
    if (cost && cost !== "all") query.cost = cost;

    const text = String(search).trim();

    if (text) {
        const regex = new RegExp(escapeRegex(text), "i");

        query.$or = [{ name: regex }, { description: regex }, { schedule: regex }];
    }

    if (zone && zone !== "all") {
        const zoneDocument = await ZoneModel.findById(zone);

        if (!zoneDocument) {
            throw new AppError(404, `No se encontro la zona con id: ${zone}`);
        }

        query.location = {
            $geoWithin: { $geometry: zoneDocument.area }
        };
    }

    return query;
}
```

Lo que se construye es un **objeto de consulta de MongoDB**, no un filtrado en memoria.
La diferencia no se nota con 16 sitios; se nota con 16 000. La base tiene índices y nosotros
no.

El filtro por zona es el más interesante del proyecto:

1. Se lee el documento de la zona para sacar su polígono.
2. Se le pide a MongoDB los puntos contenidos en él.
3. MongoDB resuelve la contención usando el índice `2dsphere` de `location`.

**No hay ninguna columna que diga a qué zona pertenece cada sitio.** Si mañana se redibuja
una zona para que abarque dos calles más, los sitios que entran cambian solos. Si fuera una
referencia guardada, habría que recalcularla a mano.

#### El `populate`

```js
const POPULATE = [
    { path: "category", select: "name color icon" },
    { path: "createdBy", select: "name email" }
];

async getAll(filters = {}) {
    const query = await this.buildQuery(filters);

    return SiteModel.find(query).populate(POPULATE).sort({ createdAt: -1 });
}
```

El segundo argumento (`select`) importa: sin él vendría el documento completo del usuario.
Con él solo llegan nombre y correo.

Esto es lo que hace posible el requisito de la tabla: **la categoría se muestra por su
nombre, no por su ObjectId**. Si el service no hiciera `populate`, en la tabla saldría
`6b0ca76f2df586d01d5e068f` y no habría forma de arreglarlo desde el frontend sin pedir
cada categoría por separado.

Y en eventos el `populate` es **anidado**:

```js
{
    path: "site",
    select: "name location category",
    populate: { path: "category", select: "name color icon" }
}
```

Evento → sitio → categoría, dos saltos en una sola llamada.

#### El borrado en cascada

```js
async delete(id) {
    const site = await this.getById(id);

    await EventModel.deleteMany({ site: site._id });
    await ReviewModel.deleteMany({ site: site._id });

    await site.deleteOne();

    return site;
}
```

MongoDB no tiene `ON DELETE CASCADE`. Si no se borraran, los eventos y reseñas de ese sitio
quedarían apuntando a un `ObjectId` que ya no existe: `populate` devolvería `null` y la
tabla mostraría filas rotas.

#### El borrado protegido

Al revés, hay casos donde borrar **no** debe permitirse:

```js
async delete(id) {
    const category = await this.getById(id);

    const sitesUsing = await SiteModel.countDocuments({ category: category._id });

    if (sitesUsing > 0) {
        throw new AppError(
            409,
            `No se puede eliminar la categoria "${category.name}" porque ${sitesUsing} sitio(s) la estan usando.`,
            ["Cambia esos sitios de categoria o eliminalos primero."]
        );
    }

    await category.deleteOne();

    return category;
}
```

Borrar en cascada aquí sería desastroso: desaparecerían 3 sitios por borrar una etiqueta.
El `409` con el conteo exacto le dice al usuario qué tiene que hacer antes.

#### Comprobar que las referencias existen

```js
async assertCategoryExists(categoryId) {
    const exists = await CategoryModel.exists({ _id: categoryId });

    if (!exists) {
        throw new AppError(404, `No se encontro la categoria con id: ${categoryId}`);
    }
}
```

El validador solo comprueba que el `ObjectId` tenga **la forma correcta**, no que apunte a
algo. Mongoose tampoco lo comprueba: acepta cualquier `ObjectId` en un campo `ref`. Sin
esta comprobación se podrían crear sitios con una categoría inventada.

### Paso 9 — Los routers

Los routers son deliberadamente aburridos. Reciben, llaman, responden:

```js
router.post("/", validateSitePayload(), async (req, res, next) => {
    try {
        const site = await sitesService.create(req.body, req.user.id);

        res.status(201).json({
            message: "Sitio registrado correctamente",
            data: site
        });
    } catch (error) {
        next(error);
    }
});
```

Tres reglas que se respetan en los seis routers:

1. **Ningún router habla con Mongoose.** Si un router importara un modelo, la lógica se
   estaría escapando de la capa de servicios.
2. **Ningún router responde un error.** Siempre `next(error)`.
3. **Las rutas fijas van antes que las dinámicas.** `/geojson` y `/stats` se declaran antes
   que `/:id`, o Express interpretaría la palabra «geojson» como un id y el service
   respondería `404`.

### Paso 10 — El manejo centralizado de errores

Tres middlewares al final de `app.js`, en este orden exacto:

```js
app.use(notFoundHandler);   // no coincidió ninguna ruta → 404
app.use(logErrors);         // deja constancia en la consola
app.use(errorHandler);      // arma LA respuesta
```

Express reconoce los dos últimos como manejadores de error porque reciben **cuatro**
argumentos, `(err, req, res, next)`. Es una convención del framework, no una anotación.

`errorHandler` traduce lo que no es `AppError`:

| Error de origen | Se convierte en |
|---|---|
| `mongoose.Error.ValidationError` | `400` con la lista de campos que fallaron |
| `mongoose.Error.CastError` | `400` indicando el campo mal tipado |
| Código `11000` (índice único) | `409` «Ya existe un registro con esos datos» |
| `jwt.JsonWebTokenError` | `401` «El token de sesion no es valido» |
| `jwt.TokenExpiredError` | `401` «La sesion expiro. Vuelve a iniciar sesion» |
| `SyntaxError` con `body` | `400` «El cuerpo JSON tiene un error de sintaxis» |
| Cualquier otra cosa | `500` genérico |

Y la respuesta siempre tiene la misma forma:

```json
{
  "error": {
    "status": 400,
    "message": "La informacion enviada no es valida.",
    "details": [
      "El nombre debe ser texto de al menos 4 caracteres.",
      "La latitud debe estar entre -90 y 90."
    ],
    "path": "/api/sites",
    "timestamp": "2026-11-29T22:30:28.938Z"
  }
}
```

Un detalle de seguridad: **un `500` nunca expone el detalle interno**.

```js
const message = statusCode === 500 ? "Error interno del servidor" : error.message;
```

Un `500` suele venir de algo roto por dentro, y su mensaje puede filtrar rutas de archivos,
nombres de colecciones o la cadena de conexión. Hacia dentro se registra todo; hacia fuera,
nada.

### Paso 11 — El seed

`npm run seed` deja la base en un estado conocido. Lo interesante es el **orden**:

```
usuarios  →  categorías  →  zonas  →  sitios  →  eventos y reseñas
```

No es casual. Hay entidades que apuntan a otras por `ObjectId`, y un `ObjectId` no existe
hasta que el documento se inserta. Pero los archivos `.seed.js` no pueden escribir ids que
todavía no existen, así que usan **llaves legibles**:

```js
// sites.seed.js
{
    name: "Teatro Manuel Doblado",
    category: "teatro",       // ← llave, no ObjectId
    createdBy: "giorgio",     // ← llave, no ObjectId
    coordinates: [-101.6829, 21.1232]
}
```

Y `seed.js` va construyendo mapas conforme inserta:

```js
const byKey = new Map();

categoriesSeed.forEach((category, index) => byKey.set(category.key, inserted[index]._id));
```

Para los eventos y reseñas el mapa es por **nombre del sitio**, y si un nombre no existe el
seed se detiene con un mensaje claro en vez de insertar basura:

```js
if (!siteId) {
    throw new Error(
        `El evento "${event.title}" apunta al sitio "${event.site}", que no existe en sites.seed.js`
    );
}
```

Las contraseñas del seed están **en claro en el archivo**, pero nunca llegan así a MongoDB:

```js
const documents = await Promise.all(
    usersSeed.map(async (user) => ({
        name: user.name,
        email: user.email.toLowerCase(),
        password: await bcrypt.hash(user.password, SALT_ROUNDS),
        role: user.role
    }))
);
```

Y al final, lo que hace que el filtro por zona funcione:

```js
await Promise.all([
    UserModel.syncIndexes(),
    CategoryModel.syncIndexes(),
    SiteModel.syncIndexes(),
    ZoneModel.syncIndexes(),
    EventModel.syncIndexes(),
    ReviewModel.syncIndexes()
]);
```

`syncIndexes()` crea en MongoDB los índices declarados en los esquemas: los dos `unique` y
los dos `2dsphere`. **Sin los `2dsphere`, `$geoWithin` falla.** Declararlos en el esquema no
los crea; hay que sincronizarlos.

Las tres zonas del seed están dibujadas a propósito para que contengan a los sitios del
seed. Así el filtro por zona devuelve resultados desde el primer arranque y se puede
comprobar que funciona sin tener que dibujar nada.

### Paso 12 — El arranque

```js
async function startServer() {
    let databaseName;

    try {
        databaseName = await connectDatabase();
    } catch (error) {
        console.error("  ✖  No se pudo conectar a MongoDB.");
        process.exit(1);
    }

    server = app.listen(PORT);

    server.on("listening", () => printBanner(databaseName));
    server.on("error", onServerError);
}
```

**Primero MongoDB, después el puerto.** Un servidor que acepta peticiones sin base detrás
responde `500` a todo: más vale no arrancar y que se note.

El banner se imprime desde el evento `listening` y no desde el callback de `listen()`
porque **Express 5 invoca ese callback aunque el bind falle**. Se descubrió al arrancar con
el puerto 3000 ocupado: salía el banner diciendo «ONLINE» y acto seguido el error.

Y el cierre ordenado:

```js
["SIGINT", "SIGTERM"].forEach((signal) => process.on(signal, () => shutdown(signal)));
```

`SIGINT` es el Ctrl+C; `SIGTERM` es lo que manda PM2 al reiniciar. Se termina de atender lo
que está en vuelo, se cierra MongoDB y se sale. El `setTimeout(..., 5000).unref()` fuerza
la salida si alguna conexión se niega a soltar.

---

## 7. Desarrollo del frontend, paso a paso

### Paso 1 — Por qué React + Vite

La rúbrica prohíbe HTML y JS sueltos. Entre Angular, React y Vue se eligió **React con
Vite** por tres razones concretas:

1. **Sigue siendo JavaScript.** Angular obliga a TypeScript, decoradores y RxJS: tres cosas
   nuevas antes de escribir la primera línea útil.
2. **Leaflet se integra igual que siempre.** Se descartó `react-leaflet` a propósito (ver
   paso 5): usando Leaflet directo, todo lo aprendido en los parciales anteriores se
   escribe exactamente igual.
3. **Vite compila en segundos** y `npm run build` produce una carpeta `dist/` de archivos
   estáticos que cualquier servidor web sirve sin configuración especial.

```bash
npm create vite@latest frontend -- --template react
cd frontend
npm install react-router-dom leaflet @geoman-io/leaflet-geoman-free
```

### Paso 2 — El cliente de API (`api/client.js`)

Un solo archivo habla con el backend. Todo lo demás lo llama a él.

```js
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

async function request(method, path, body) {
    const headers = {};
    const token = getToken();

    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (token) headers.Authorization = `Bearer ${token}`;

    const response = await fetch(API_URL + path, { method, headers, body: ... });

    const payload = await response.json();

    if (!response.ok) {
        const error = payload?.error || {};

        throw new ApiError(response.status, error.message, error.details);
    }

    return payload;
}
```

Lo importante es la última parte: **convierte un error HTTP en una excepción**. `fetch` no
lanza con un `400`; sigue adelante tan tranquilo y hay que acordarse de revisar
`response.ok` cada vez. Al lanzar aquí, en los componentes basta con:

```js
try {
    await api.createSite(payload);
} catch (error) {
    setFormError(error);   // trae .message y .details del backend
}
```

Hay un caso que `fetch` sí distingue: cuando no hubo respuesta en absoluto —servidor
apagado, sin internet, CORS bloqueado antes de llegar—. Ahí `fetch` lanza un `TypeError`
genérico, y se traduce a algo entendible:

```js
catch {
    throw new ApiError(0, "No se pudo conectar con el servidor. Revisa tu conexion.");
}
```

Y `toQuery` construye la cadena de filtros saltándose lo vacío:

```js
Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    if (value === "" || value === "all") return;

    search.append(key, value);
});
```

Así la URL queda `?search=teatro` y no `?search=teatro&category=all&cost=all&zone=all`.

### Paso 3 — La sesión (`context/AuthContext.jsx`)

El contexto guarda el usuario y expone `login`, `register` y `logout`. El token vive en
`localStorage` para que la sesión sobreviva a un F5.

La parte que merece explicación es la restauración:

```js
useEffect(() => {
    async function restoreSession() {
        if (!getToken()) {
            setLoading(false);
            return;
        }

        try {
            const response = await api.me();
            setUser(response.data);
        } catch {
            clearToken();     // caducado o inválido
            setUser(null);
        } finally {
            setLoading(false);
        }
    }

    restoreSession();
}, []);
```

**Que exista un token guardado no significa que siga siendo válido.** Pudo caducar, o el
usuario pudo ser borrado. Por eso se pregunta al backend con `GET /api/auth/me` antes de
dar la sesión por buena.

El estado `loading` arranca en `true` y existe por un motivo práctico: entre que la página
carga y el backend contesta pasan unos cientos de milisegundos. Sin `loading`,
`ProtectedRoute` vería `isAuthenticated: false` y redirigiría al login — **cada vez que se
recarga la página**, aunque la sesión fuera válida.

### Paso 4 — Las rutas y el guardia

```jsx
<Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/registro" element={<RegisterPage />} />

    <Route path="/mapa" element={<Private><MapPage /></Private>} />
    <Route path="/catalogos" element={<Private><CatalogPage /></Private>} />
    <Route path="/estadisticas" element={<Private><StatsPage /></Private>} />

    <Route path="/" element={<Navigate to="/mapa" replace />} />
    <Route path="*" element={<Navigate to="/mapa" replace />} />
</Routes>
```

Y `ProtectedRoute`:

```jsx
if (loading) return <spinner />;

if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
}

return children;
```

Dos detalles:

- `replace` evita que el botón «atrás» del navegador devuelva a la vista protegida.
- `state={{ from }}` recuerda a dónde quería ir, para mandarlo ahí tras iniciar sesión.

**Esta protección es solo cosmética y conviene decirlo claro.** Quien sepa abrir las
herramientas de desarrollo puede saltársela. La protección real es el middleware
`authenticate` del backend: sin token válido, la API responde `401` y no hay datos que ver.
`ProtectedRoute` existe para la experiencia de uso, no para la seguridad.

### Paso 5 — Leaflet dentro de React (la parte difícil)

Este es el punto más delicado del frontend, y el que hay que saber explicar.

**El problema.** Leaflet manipula el DOM por su cuenta: crea divs, los mueve, los borra.
React también quiere mandar sobre el DOM, y lo hace comparando su árbol virtual con el
real. Si los dos tocan los mismos nodos, se pisan.

**La solución**, que es la estándar con cualquier librería ajena a React:

1. React renderiza **un div vacío** y promete no volver a tocarlo.
2. Leaflet se adueña de ese div a través de una referencia (`useRef`).
3. Todo lo que hace Leaflet ocurre dentro de `useEffect`, el único lugar donde React permite
   efectos secundarios.

```jsx
const containerRef = useRef(null);
const mapRef = useRef(null);

useEffect(() => {
    const map = L.map(containerRef.current, { center: INITIAL_CENTER, zoom: INITIAL_ZOOM });

    // ... tileLayers, layerGroups, controles, escuchadores ...

    mapRef.current = map;

    return () => {
        map.remove();        // ← función de limpieza
        mapRef.current = null;
    };
}, []);

return <div ref={containerRef} className="map-canvas" />;
```

El `[]` vacío significa «ejecútate una sola vez». La función de limpieza se ejecuta al
desmontar el componente: **sin ella**, al navegar a Catálogos y volver al Mapa, Leaflet se
quejaría de que el contenedor ya está inicializado.

Dentro de ese efecto, todo se escribe **igual que en los parciales anteriores**:

```js
const streetLayer = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {...});
const sitesLayer = L.layerGroup().addTo(map);
L.control.layers(baseLayers, overlays, { collapsed: false }).addTo(map);
L.control.scale({ imperial: false }).addTo(map);
```

#### El problema del stale closure

Los escuchadores se registran una sola vez, en ese primer efecto. Si dentro llamáramos
directo a `onEditSite`, quedaría congelada **la versión de esa función que existía en el
primer render**. Es el clásico *stale closure*: meses después, el botón Editar del popup
abriría el formulario con datos viejos y nadie entendería por qué.

La solución es guardar las funciones en una `ref` que se reescribe en cada render:

```jsx
const handlers = useRef({});

handlers.current = { onPickCoordinates, onEditSite, onDeleteSite, onPolygonDrawn, onDeleteZone };

// Y dentro del escuchador:
map.on("click", (event) => {
    handlers.current.onPickCoordinates?.(latitude, longitude);
});
```

`handlers.current` siempre apunta a la versión más reciente, porque la línea de asignación
se ejecuta en cada render.

#### Los cuatro efectos de redibujado

```jsx
useEffect(() => { /* repintar sitios  */ }, [sites]);
useEffect(() => { /* repintar zonas   */ }, [zones]);
useEffect(() => { /* marcador temporal*/ }, [selectedCoordinates]);
useEffect(() => { /* volar a un sitio */ }, [focusSiteId, sites]);
```

Cada uno vacía su capa y la vuelve a pintar:

```js
layer.clearLayers();

sites.forEach((site) => {
    const [longitude, latitude] = site.location.coordinates;   // ← ojo al orden

    const marker = L.circleMarker([latitude, longitude], {     // ← Leaflet al revés
        radius: 9,
        color: "#ffffff",
        weight: 2,
        fillColor: site.category?.color || "#6b625a",
        fillOpacity: 0.95
    });

    marker.bindTooltip(site.name, { direction: "top", offset: [0, -10] });
    marker.bindPopup(buildSitePopup(site, handlers), { maxWidth: 300 });
    marker.addTo(layer);
});
```

Vaciar y repintar entero es menos eficiente que comparar qué cambió, pero con decenas de
marcadores la diferencia es imperceptible y el código es mucho más simple de leer y de
defender.

Para las zonas se usa `L.geoJSON`, que entiende la geometría tal como sale de MongoDB:

```js
const polygon = L.geoJSON(
    { type: "Feature", geometry: zone.area, properties: {} },
    { style: { color: zone.color, weight: 2, fillColor: zone.color, fillOpacity: 0.12 } }
);
```

**Aquí no hay ningún `.reverse()`**, y es importante entender por qué: `L.geoJSON` sabe que
GeoJSON viene en `[lng, lat]` y hace la conversión él solo. Solo hay que voltear a mano
cuando se construye un `L.marker` o un `L.circleMarker`, que reciben `[lat, lng]`.

#### Los popups

Se construyen con `document.createElement` y no con una cadena de HTML, por dos razones:

```js
const editButton = document.createElement("button");
editButton.textContent = "Editar";
editButton.addEventListener("click", () => handlers.current.onEditSite?.(site));
```

1. **Los botones funcionan.** Dentro de una cadena habría que recurrir a `onclick` con una
   función global, que es exactamente el tipo de cosa que React viene a evitar.
2. **`textContent` escapa el texto.** Si alguien registrara un sitio llamado
   `<img src=x onerror=alert(1)>`, con `innerHTML` el navegador ejecutaría eso. Con
   `textContent` se muestra como texto. Es una inyección de XSS almacenado, y se cierra
   gratis simplemente eligiendo bien el método.

Este popup es lo que cubre el requisito de **editar y eliminar «dando clic sobre el popup»**.

### Paso 6 — El dibujo de polígonos con Geoman

```js
import "@geoman-io/leaflet-geoman-free";
import "@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.css";

map.pm.addControls({
    position: "topleft",
    drawPolygon: true,
    drawRectangle: true,
    drawMarker: false,
    drawCircle: false,
    drawCircleMarker: false,
    drawPolyline: false,
    drawText: false,
    editMode: false,
    dragMode: false,
    cutPolygon: false,
    rotateMode: false,
    removalMode: false
});

map.pm.setLang("es");
```

Se apagan todas las herramientas menos polígono y rectángulo: círculos, líneas y texto no
tienen dónde guardarse en nuestro modelo de datos, y dejar botones que no hacen nada es
peor que no tenerlos.

Cuando el usuario termina de dibujar, Geoman dispara `pm:create`:

```js
map.on("pm:create", (event) => {
    const geojson = event.layer.toGeoJSON();
    const ring = geojson.geometry.coordinates[0];

    map.removeLayer(event.layer);          // quitar el dibujo temporal

    handlers.current.onPolygonDrawn?.(ring);
});
```

Tres cosas pasan aquí:

- `event.layer` es un `L.Polygon` normal de Leaflet, así que `toGeoJSON()` devuelve la
  geometría ya en orden `[lng, lat]` y con **el anillo cerrado**. Leaflet añade el punto de
  cierre solo. No hay que convertir nada.
- `coordinates[0]` saca el anillo exterior de la lista de anillos.
- Se quita el polígono recién dibujado del mapa. Lo que se va a mostrar es el que devuelva
  el backend después de guardarlo, no este dibujo temporal. Si no se quitara, al guardar
  habría dos polígonos encimados.

Después, `ZoneModal` pide el nombre —la rúbrica dice «dibuja zonas **y les asigna un
nombre**»— y `POST /api/zones` lo guarda. Al recargar la aplicación, `GET /api/zones` las
trae de vuelta: **permanecen hasta que el usuario las elimine**.

### Paso 7 — El estado de la pantalla principal

Todo el estado de `MapPage` vive en `MapPage`. Los hijos no guardan nada propio: reciben
datos por props y avisan por callbacks.

```jsx
const [sites, setSites] = useState([]);
const [zones, setZones] = useState([]);
const [categories, setCategories] = useState([]);
const [filters, setFilters] = useState(EMPTY_FILTERS);
const [form, setForm] = useState(EMPTY_FORM);
```

Se hizo así porque **el mapa, el formulario y la tabla tienen que estar siempre de
acuerdo**. Si cada uno llevara su copia de los sitios, en cuanto se borrara uno se
desincronizarían: desaparecería del mapa pero seguiría en la tabla.

Y la regla de oro de esta pantalla:

> Después de cada operación que escribe —crear, editar, borrar— se vuelve a pedir la lista
> al backend. No se parchea el arreglo local a mano.

```js
await api.createSite(payload);
setFormSuccess("Sitio registrado correctamente.");
setForm(EMPTY_FORM);
await loadSites();        // ← se vuelve a preguntar
```

Es una petición de más, pero garantiza que lo que se ve en pantalla es **exactamente** lo
que hay en MongoDB. Parchear el arreglo local es más rápido y más frágil: en cuanto el
backend hace algo que el frontend no anticipó —aplicar un `trim`, rellenar un valor por
defecto, cambiar `updatedAt`— las dos versiones divergen.

Y esto es, literalmente, el requisito de la tabla en tiempo real: `SitesTable` no pide
nada por su cuenta, solo pinta `sites`. Cuando `loadSites()` actualiza el estado, React
repinta la tabla sola. **Sin recargar la página.**

#### El debounce de los filtros

```js
const loadSites = useCallback(async () => {
    const response = await api.getSites(filters);
    setSites(response.data);
}, [filters]);

useEffect(() => {
    const timer = setTimeout(loadSites, 300);

    return () => clearTimeout(timer);
}, [loadSites]);
```

Sin el `setTimeout`, escribir «teatro» lanzaría seis peticiones, una por letra. El `return`
cancela el temporizador anterior si el usuario sigue escribiendo: solo sobrevive el último,
el que se dispara 300 ms después de que dejó de teclear.

El `useCallback` no es decorativo. Sin él, `loadSites` sería una función nueva en cada
render, el `useEffect` lo vería como una dependencia cambiada y se dispararía en bucle
infinito.

#### Un formulario para crear y para editar

```js
const isEditing = Boolean(form.id);

if (form.id) {
    await api.updateSite(form.id, payload);
} else {
    await api.createSite(payload);
}
```

No hacen falta dos formularios. La única diferencia es si `form.id` tiene valor, y eso lo
decide `handleEditSite`:

```js
function handleEditSite(site) {
    const [longitude, latitude] = site.location.coordinates;

    setForm({
        id: site.id,
        name: site.name,
        category: site.category?.id || "",   // ← el select necesita el id, no el objeto
        // ...
        latitude,
        longitude
    });
}
```

Ese `site.category?.id` tiene truco: el backend devuelve la categoría **poblada**, como un
objeto `{ id, name, color, icon }`. Pero el `<select>` del formulario trabaja con ids. Hay
que sacar el id del objeto al cargar, y mandar solo el id al guardar.

Y al enviar, se construye el payload a mano:

```js
const payload = {
    name: form.name,
    description: form.description,
    category: form.category,
    cost: form.cost,
    schedule: form.schedule,
    latitude: Number(form.latitude),
    longitude: Number(form.longitude)
};
```

No se manda `form` entero. Si se colara el `id` dentro del cuerpo, el validador lo
rechazaría como «campo no permitido»: **el id viaja en la URL, no en el JSON**.

### Paso 8 — Los tres CRUD (`CatalogPage.jsx`)

Las tres pestañas comparten mecánica: formulario a la izquierda, tabla a la derecha, y el
mismo formulario sirve para crear y editar.

Para no repetir nueve veces el mismo `try/catch`, hay un envoltorio:

```js
async function run(action, successMessage, resetForm) {
    setError(null);
    setSuccess(null);
    setSaving(true);

    try {
        await action();

        setSuccess(successMessage);
        resetForm?.();
        await loadAll();
    } catch (apiError) {
        setError(apiError);
    } finally {
        setSaving(false);
    }
}
```

Y cada operación se reduce a una llamada:

```js
run(
    () => categoryForm.id
        ? api.updateCategory(categoryForm.id, payload)
        : api.createCategory(payload),
    categoryForm.id
        ? "Categoria actualizada correctamente."
        : "Categoria creada correctamente.",
    () => setCategoryForm(EMPTY_CATEGORY)
);
```

En la tabla de eventos se ve el `populate` anidado funcionando:

```jsx
{event.site?.category && (
    <span className="chip" style={{ borderColor: event.site.category.color }}>
        {event.site.category.icon} {event.site.category.name}
    </span>
)}
```

Evento → sitio → categoría, sin ninguna petición extra desde el navegador.

### Paso 9 — Las estadísticas

Todos los números los calcula MongoDB en `GET /api/sites/stats` con `countDocuments()`.
Aquí no se cuenta nada en memoria, y la diferencia importa: contar en el frontend obligaría
a traerse los documentos completos solo para hacerles `.length`.

Las dos gráficas están hechas con CSS puro, sin ninguna librería:

```jsx
<span className="bar-fill" style={{ width: `${(item.total / maxCategory) * 100}%`, background: item.color }} />
```

Y la dona, con `conic-gradient`:

```jsx
<div style={{ background: `conic-gradient(#12754b 0% ${freePercent}%, #d9a441 ${freePercent}% 100%)` }}>
```

Para dos visualizaciones no compensa añadir Chart.js y sus 200 KB.

---

## 7b. El sistema de diseño: de Stitch al CSS

La interfaz no se improvisó pantalla por pantalla. Se diseñó primero y se
programó después, que es el orden que evita acabar con cinco vistas que no se
parecen entre sí.

### Paso 1 — Las cinco pantallas, diseñadas antes de programarlas

Se usó **Google Stitch** para generar los cinco diseños a partir de
descripciones escritas. Los prompts están en
[`PROMPTS-STITCH.md`](PROMPTS-STITCH.md) y el resultado en la carpeta
`stitch/`, con el `code.html` y la captura de cada pantalla.

La clave de que las cinco salieran coherentes fue repetir **un mismo bloque de
estilo al principio de cada prompt**: paleta, tipografías, radios, sombras y
espaciados. Sin ese bloque, cada pantalla habría tenido su propio criterio.

El sistema resultante se llama **Terracotta Editorial** y está documentado en
`stitch/.../terracotta_editorial/DESIGN.md`.

### Paso 2 — De Tailwind a CSS propio

Stitch entrega el HTML con **Tailwind cargado por CDN**: cada elemento lleva
veinte clases utilitarias. Se tomó la decisión de **traducir el sistema a CSS
propio** en vez de instalar Tailwind, por tres razones:

| Razón | Explicación |
|---|---|
| Defensa oral | Tailwind no se vio en el semestre. Un `className="card"` se explica; un `className="bg-surface-container-lowest rounded-xl p-5 shadow-sm"` obliga a explicar primero Tailwind |
| Legibilidad del JSX | Con clases semánticas el componente se lee de un vistazo; con utilidades, el marcado tapa la estructura |
| Sin dependencias nuevas | El proyecto ya tiene React, Leaflet y Geoman. Una herramienta más de compilación es una más que puede fallar en el despliegue |

Lo que **no** se cambió fueron los valores. Colores, radios, tamaños de letra y
espaciados son exactamente los del sistema de diseño.

### Paso 3 — Los tokens como variables CSS

Todo el sistema vive en un bloque `:root` de `global.css`:

```css
:root {
    --background: #fbf9f6;          /* lienzo de la página   */
    --surface-lowest: #ffffff;      /* tarjetas, modales     */
    --surface-low: #f5f3f0;         /* campos de formulario  */
    --surface-variant: #e4e2df;     /* bordes y divisores    */

    --on-surface: #1b1c1a;          /* texto principal       */
    --on-surface-variant: #58423b;  /* texto secundario      */

    --primary: #932e07;             /* terracota oscuro, hover */
    --primary-container: #b4451f;   /* relleno de los botones  */
    --secondary: #2a6864;           /* verde azulado           */
    --tertiary-fixed: #ffdeaa;      /* oro                     */
    /* ... */
}
```

**Ningún color está escrito a mano más abajo en el archivo.** Cambiar el aspecto
de la aplicación entera es cambiar esas líneas. Esto no es un capricho de
orden: es lo que permitió aplicar el diseño de Stitch sobre una interfaz que ya
estaba programada, sin tocar un solo componente.

La nomenclatura (`surface`, `on-surface`, `primary`, `on-primary`) viene de
Material Design: el prefijo `on-` indica *el color que va encima de*. Texto
`--on-primary` sobre fondo `--primary` siempre tiene contraste suficiente.

### Paso 4 — Las decisiones visuales que vale la pena saber explicar

| Decisión del diseño | Por qué se ve así |
|---|---|
| **Campos sin borde, con fondo gris** | Un formulario con diez campos y diez bordes de 1 px se ve como una reja. El relleno (`--surface-low`) separa igual de bien y pesa mucho menos. Al enfocar, el campo pasa a blanco con anillo terracota |
| **Serif para títulos, sans para todo lo demás** | Playfair Display da el aire editorial de guía cultural; Inter mantiene legible la interfaz. Mezclar dos familias solo funciona si cada una tiene un trabajo claro |
| **Etiquetas en minúsculas de 11 px y mayúsculas** | `label-sm` con `letter-spacing: 0.04em`. Ocupan poco, no compiten con el contenido y se leen como etiquetas, no como texto |
| **Control segmentado para el costo** | Dos opciones excluyentes se leen mejor viéndolas las dos a la vez que abriendo un desplegable |
| **Chips de color para categoría y costo** | Un dato categórico se reconoce por color antes que por texto. El color del chip **sale de la base de datos**, del campo `color` de la categoría: cambiarlo en el catálogo lo cambia en la tabla, en el mapa y en la leyenda a la vez |
| **Tiempo relativo en la tabla** | "hace 2 h" se procesa más rápido que "29 nov 2026, 16:30". A partir de una semana ya no aporta y se muestra la fecha |
| **Aviso dentro del formulario, confirmación en toast** | Un error tiene que quedarse junto al campo que hay que corregir; un éxito solo necesita confirmarse y desaparecer. Por eso los errores van en `Alert` y los aciertos en `Toast`, que se cierra solo a los 4 segundos |

### Paso 5 — Los iconos

Se usan **Material Symbols**, la familia de iconos de Google, cargada como una
fuente desde `index.html`. El truco de esta familia es que **el nombre del
icono va como contenido del elemento**:

```jsx
<span className="material-symbols-outlined">search</span>
```

se dibuja como una lupa, no como la palabra "search". El componente `Icon.jsx`
envuelve eso para no repetir la clase en cada uso:

```jsx
<Icon name="filter_list" size="sm" />
```

Dentro de los popups de Leaflet, que se construyen con `createElement`, se usa
una función auxiliar equivalente, porque ahí no se puede renderizar JSX.

### Paso 6 — Lo que se quitó del diseño generado, a propósito

Stitch rellenó las pantallas con elementos que parecían reales pero no lo son.
**Se eliminaron todos**, y conviene saber por qué por si el profesor compara el
diseño con la aplicación:

| Elemento del diseño | Por qué no está en la aplicación |
|---|---|
| "Sincronizado con inventario INAH", "Patrimonio INAH", "Consejo Editorial de León", "Datos sincronizados con la Dirección de Hospitalidad y Turismo" | Afirman un convenio con instituciones reales que no existe. Poner el nombre de un instituto público en una aplicación escolar es atribuirse un respaldo que no se tiene |
| Botones "Exportar reporte" e "Historial de cambios" | No hay nada detrás. Un botón que no hace nada es peor que no tenerlo |
| Insignias "+2 mtd", "Abril", "4.7 Prom." en las tarjetas de estadísticas | Eran cifras inventadas. La única que se conservó es el promedio de calificaciones, porque **se calcula de verdad** a partir de las reseñas |

Lo que sí se añadió respecto al diseño, porque hacía falta de verdad:

- **Paginación** en la tabla de sitios: 16 filas no caben cómodas de golpe.
- **Botón de filtrar por zona** en la lista lateral, además del borrar.
- **"Ver todos en el mapa"**, que encuadra todos los sitios visibles con
  `flyToBounds`.
- **Resumen de filtros activos** bajo el buscador, para que nunca pase el
  "no aparece nada y no entiendo por qué".

### Paso 7 — La fotografía del panel de acceso

El panel izquierdo del login lleva una fotografía de la ciudad con un degradado
encima. La imagen se carga desde `frontend/public/hero-leon.jpg`, un archivo
**local**, no una URL externa.

Se hizo así porque una imagen traída de internet rompería la pantalla de acceso
el día que ese servidor falle, y porque el despliegue va detrás de un túnel
donde conviene depender de lo menos posible. Si el archivo no existe, el panel
se muestra solo con el degradado y **la aplicación funciona igual**: es una
degradación elegante, no un error.

---

## 8. Decisiones de diseño y por qué se tomaron así

| Decisión | Alternativa descartada | Por qué |
|---|---|---|
| Leaflet directo con `useRef` | `react-leaflet` | Todo lo aprendido en los parciales se escribe igual. `react-leaflet` tiene su propia API declarativa: habría que aprender una capa nueva para hacer lo mismo |
| `bcryptjs` | `bcrypt` | JavaScript puro, no necesita compilarse. En Windows y en la VM se instala sin herramientas de compilación |
| Hash en el service | Hook `pre("save")` del modelo | Es visible. Quien lea `register()` ve la línea del hash ahí mismo, sin tener que saber que existe un hook en otro archivo |
| JWT en `localStorage` | Cookie `httpOnly` | La cookie es más segura frente a XSS, pero obliga a `sameSite`, `secure` y `credentials: "include"` con el frontend en otro dominio. Para el alcance del curso, `localStorage` es lo que se puede explicar y defender |
| Filtro de zona con `$geoWithin` | Campo `zone` guardado en cada sitio | Con geometría, redibujar una zona cambia solos los sitios que contiene. Con una referencia guardada habría que recalcularla a mano cada vez |
| Recargar la lista tras cada escritura | Parchear el arreglo local | Garantiza que la pantalla refleja la base. Parchear es más rápido y diverge en cuanto el backend hace algo no anticipado |
| Borrado en cascada en sitios | Dejar eventos y reseñas huérfanos | Quedarían apuntando a un `ObjectId` inexistente y `populate` devolvería `null` |
| Borrado **protegido** en categorías | Cascada también aquí | Desaparecerían 3 sitios por borrar una etiqueta. El `409` dice exactamente cuántos la usan |
| Popups con `createElement` | Cadena de HTML con `innerHTML` | Los botones funcionan con `addEventListener`, y `textContent` escapa el texto: cierra una vía de XSS almacenado |
| Validar en navegador **y** en servidor | Solo en uno | El navegador da respuesta inmediata; el servidor es el único que de verdad protege, porque se puede llamar a la API con `curl` |
| Mismo mensaje de error en el login | Distinguir correo y contraseña | Distinguirlos permite enumerar qué correos tienen cuenta |
| Un solo `errorHandler` | Responder errores en cada router | Todos los errores tienen la misma forma y hay un único lugar que cambiar |
| 5 vistas en lugar de 3 | Las 3 mínimas | Los 3 CRUD no caben con holgura en la vista del mapa, y las estadísticas dan una razón para que existan los datos |

---

## 9. Pruebas realizadas

Se escribió una batería automatizada que ataca la API levantada contra una base real y
comprueba **72 condiciones**. Todas pasan.

```
--- AUTENTICACION ---
  OK   registro crea cuenta -> 201
  OK   registro devuelve token
  OK   registro NO devuelve el hash
  OK   correo duplicado -> 409
  OK   registro invalido -> 400
  OK   400 trae lista de detalles
  OK   login correcto -> 200
  OK   GET /me con token -> 200
  OK   token falsificado -> 401

--- CRUD 1 - CATEGORIAS ---
  OK   listado -> 200 con 6 categorias
  OK   crear -> 201
  OK   nombre duplicado -> 409
  OK   payload invalido -> 400
  OK   editar -> 200
  OK   borrar categoria EN USO -> 409
  OK   borrar categoria libre -> 200
  OK   categoria inexistente -> 404

--- SITIOS - UBICACIONES GeoJSON Point ---
  OK   listado -> 200 con 16 sitios
  OK   categoria viene resuelta con populate (nombre, no ObjectId)
  OK   createdBy viene resuelto con populate
  OK   geojson -> FeatureCollection
  OK   feature tiene geometry Point [lng, lat]

--- FILTROS (resueltos en el backend) ---
  OK   ?search=teatro encuentra resultados
  OK   search NO distingue mayusculas
  OK   search con parentesis no revienta -> 200
  OK   ?category filtra por categoria
  OK   ?cost=de_pago filtra
  OK   ?cost invalido -> 400
  OK   ?zone Centro Historico -> 11 sitios ($geoWithin)
  OK   ?zone Zona Norte -> 2 sitios
  OK   filtros combinados (zona + costo + texto)
  OK   ?zone inexistente -> 404

--- CRUD DE UBICACIONES ---
  OK   crear sitio -> 201
  OK   se guardo como [longitud, latitud]
  OK   sitio sin categoria -> 400
  OK   sitio con categoria inexistente -> 404
  OK   latitud fuera de rango -> 400
  OK   editar sitio -> 200
  OK   editar solo la latitud conserva la longitud
  OK   PATCH vacio -> 400

--- ZONAS - GeoJSON Polygon ---
  OK   geojson de zonas -> FeatureCollection
  OK   geometry es Polygon con 3 niveles de arreglo
  OK   crear zona -> 201
  OK   poligono SIN cerrar -> 400
  OK   poligono con menos de 4 puntos -> 400
  OK   editar vertices de la zona -> 200
  OK   los vertices nuevos SI se guardaron (markModified)
  OK   la zona de prueba redibujada ya contiene sitios
  OK   borrar zona -> 200

--- CRUD 2 - EVENTOS ---
  OK   listado -> 200 con 8 eventos
  OK   populate anidado: evento -> sitio -> categoria
  OK   crear evento -> 201
  OK   fecha invalida -> 400
  OK   evento con sitio inexistente -> 404
  OK   ?site filtra eventos por sitio
  OK   editar evento -> 200

--- CRUD 3 - RESENAS ---
  OK   listado -> 200 con 10 resenas
  OK   populate de sitio y usuario
  OK   crear resena -> 201
  OK   el autor se tomo del token, no del cuerpo
  OK   rating fuera de 1-5 -> 400
  OK   intentar inyectar 'user' en el cuerpo -> 400
  OK   otro usuario (no admin) no puede borrar la resena ajena -> 403
  OK   el autor si puede editar su resena -> 200

--- BORRADO EN CASCADA Y ESTADISTICAS ---
  OK   stats -> 200
  OK   stats trae conteo por categoria
  OK   borrar sitio -> 200
  OK   su evento se borro en cascada -> 404
  OK   su resena se borro en cascada -> 404
  OK   volvemos a los 16 sitios originales

--- RUTAS INEXISTENTES ---
  OK   ruta inexistente -> 404
  OK   el 404 dice que ruta fallo

==================================================
  RESULTADO:  72 pruebas OK   0 fallidas
==================================================
```

### Lo que cada bloque demuestra

| Bloque | Qué queda probado |
|---|---|
| Autenticación | bcrypt funciona, el hash nunca sale, los correos no se duplican, un token falsificado no pasa |
| Categorías | El CRUD completo, el índice único, y que no se puede borrar una categoría en uso |
| Sitios | `populate` resuelve las relaciones, el GeoJSON sale bien formado y las coordenadas se guardan en `[lng, lat]` |
| Filtros | Los cuatro funcionan por separado y combinados, y `$geoWithin` devuelve exactamente los sitios dentro de cada polígono |
| Zonas | El anillo debe estar cerrado, los vértices se pueden reemplazar y `markModified` hace su trabajo |
| Eventos | El `populate` anidado llega hasta la categoría del sitio |
| Reseñas | El autor sale del token y no se puede suplantar; los permisos de edición se respetan |
| Cascada | Borrar un sitio se lleva sus eventos y reseñas |

### Pruebas manuales en el navegador

Además de la batería, se comprobó a mano:

| Qué se probó | Resultado esperado |
|---|---|
| Entrar a `/mapa` sin sesión | Redirige a `/login` |
| Recargar con sesión válida | Se mantiene dentro, sin parpadeo del login |
| Borrar el token de `localStorage` y recargar | Vuelve al login |
| Clic en el mapa | Se rellenan latitud y longitud, aparece el marcador arrastrable |
| Arrastrar el marcador temporal | Las coordenadas se actualizan |
| Editar desde el popup | El formulario se carga con los datos y cambia a «Editando» |
| Eliminar desde el popup | Aparece la confirmación y el marcador desaparece |
| Crear un sitio | Aparece en el mapa **y** en la tabla, sin recargar |
| Dibujar un polígono | Se abre el diálogo del nombre; al guardar queda pintado |
| Recargar la página | Las zonas siguen ahí |
| Filtrar por zona | Solo quedan los sitios dentro del polígono, en mapa y tabla |
| Apagar el backend y usar la app | Mensaje «No se pudo conectar con el servidor» |

---

## 10. Despliegue

Los tres componentes se publican en el servidor propio: MongoDB ya corre ahí, el backend
se gestiona con PM2 y el frontend compilado lo sirve Nginx. Ambos salen a internet por un
túnel de Cloudflare.

### 10.1 MongoDB

MongoDB 7 corre en la VM. Se crea la base y un usuario propio para la aplicación:

```bash
mongosh
```

```js
use rutaviva

db.createUser({
  user: "rutaviva_app",
  pwd:  "UNA_CONTRASENA_LARGA_Y_ALEATORIA",
  roles: [{ role: "readWrite", db: "rutaviva" }]
})
```

Un usuario con `readWrite` **solo sobre `rutaviva`**: si la aplicación se viera
comprometida, no podría tocar las demás bases del servidor.

> **Nota sobre la rúbrica.** El enunciado dice literalmente «MongoDB Atlas con Mongoose».
> Se optó por el MongoDB del servidor propio porque el equipo ya lo administra y porque así
> los tres componentes viven en la misma máquina. **El código no distingue entre los dos**:
> Mongoose, los esquemas, los índices `2dsphere` y las consultas son idénticos. Migrar a
> Atlas es cambiar una sola línea del `.env`:
>
> ```bash
> MONGODB_URI=mongodb+srv://USUARIO:PASSWORD@cluster0.xxxxx.mongodb.net/rutaviva?retryWrites=true&w=majority
> ```
>
> El `.env.example` trae las dos opciones comentadas.

### 10.2 Backend con PM2

```bash
# En la VM
git clone <URL_DEL_REPOSITORIO> rutaviva
cd rutaviva/backend

npm ci --omit=dev
cp .env.example .env
nano .env                  # MONGODB_URI, JWT_SECRET y FRONTEND_ORIGINS reales

npm run seed               # solo la primera vez

sudo npm install -g pm2
pm2 start src/index.js --name rutaviva-api
pm2 save
pm2 startup                # y ejecutar la línea que imprime
```

El `.env` de producción:

```bash
PORT=3000
NODE_ENV=production
FRONTEND_ORIGINS=https://rutaviva.angelonesto.com
MONGODB_URI=mongodb://rutaviva_app:LA_CONTRASENA@127.0.0.1:27017/rutaviva?authSource=rutaviva
JWT_SECRET=<salida de: openssl rand -hex 32>
JWT_EXPIRES_IN=8h
BCRYPT_SALT_ROUNDS=10
```

**`FRONTEND_ORIGINS` es el error de despliegue más común.** Si se queda con el valor de
desarrollo, el navegador bloqueará todas las peticiones del frontend publicado y la
aplicación aparecerá vacía sin ningún error visible en la interfaz — solo en la consola
del navegador.

Comandos útiles:

```bash
pm2 logs rutaviva-api      # ver la bitácora
pm2 restart rutaviva-api   # tras cambiar el .env
pm2 status
```

### 10.3 Frontend compilado

```bash
cd rutaviva/frontend

npm ci
cp .env.example .env
nano .env                  # VITE_API_URL=https://api-rutaviva.angelonesto.com

npm run build              # produce dist/
```

**`VITE_API_URL` se lee en tiempo de compilación, no de ejecución.** Queda incrustada en el
bundle. Si se cambia, hay que volver a compilar: reiniciar nada no sirve de nada.

### 10.4 Nginx

```nginx
# /etc/nginx/sites-available/rutaviva

server {
    listen 80;
    server_name rutaviva.angelonesto.com;

    root /home/onesto/rutaviva/frontend/dist;
    index index.html;

    # Imprescindible para React Router: cualquier ruta que no sea un archivo
    # real devuelve index.html y React decide qué pintar. Sin esto, recargar
    # en /mapa o /catalogos daría un 404 de Nginx.
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Los assets llevan hash en el nombre, así que se pueden cachear fuerte
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}

server {
    listen 80;
    server_name api-rutaviva.angelonesto.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host              $host;
        proxy_set_header X-Real-IP         $remote_addr;
        proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/rutaviva /etc/nginx/sites-enabled/
sudo nginx -t          # comprobar la sintaxis ANTES de recargar
sudo systemctl reload nginx
```

### 10.5 Salida a internet con Cloudflare Tunnel

```bash
cloudflared tunnel login
cloudflared tunnel create rutaviva
```

`~/.cloudflared/config.yml`:

```yaml
tunnel: <ID_DEL_TUNEL>
credentials-file: /home/onesto/.cloudflared/<ID_DEL_TUNEL>.json

ingress:
  - hostname: rutaviva.angelonesto.com
    service: http://localhost:80

  - hostname: api-rutaviva.angelonesto.com
    service: http://localhost:80

  - service: http_status:404
```

```bash
cloudflared tunnel route dns rutaviva rutaviva.angelonesto.com
cloudflared tunnel route dns rutaviva api-rutaviva.angelonesto.com

sudo cloudflared service install
sudo systemctl enable --now cloudflared
```

Cloudflare pone el certificado HTTPS, así que los dos dominios salen en `https://` sin
tener que gestionar Let's Encrypt.

### 10.6 Lista de verificación antes de entregar

| # | Comprobación | Cómo |
|---|---|---|
| 1 | La API responde desde fuera | `curl https://api-rutaviva.angelonesto.com/api/health` → `"status":"OK"` |
| 2 | El frontend carga desde fuera | Abrir el dominio en el navegador |
| 3 | Recargar en `/mapa` no da 404 | Navegar y pulsar F5 |
| 4 | El login funciona | Entrar con `profesor@rutaviva.mx` |
| 5 | CORS está bien | Que no haya errores de CORS en la consola del navegador |
| 6 | Los datos están cargados | 16 sitios, 3 zonas, 8 eventos, 10 reseñas |
| 7 | `.env` no está en el repositorio | `git ls-files \| grep "\.env$"` → vacío |
| 8 | Los `.env.example` sí están | `git ls-files \| grep env.example` → dos líneas |
| 9 | Todo sobrevive a un reinicio | `sudo reboot` y repetir del 1 al 6 |

El punto 9 es el que más se olvida. PM2 necesita `pm2 save` + `pm2 startup`, y cloudflared
necesita `systemctl enable`. Sin eso, la aplicación se cae al primer reinicio del servidor
y el profesor se encuentra con una página muerta.

---

## 11. Receta para replicar el proyecto desde cero

Para quien quiera reconstruirlo sin copiar la carpeta.

### 1. Backend

```bash
mkdir -p rutaviva/backend/src/{config,models,middlewares,routes,services,data,utils}
cd rutaviva/backend
npm init -y
npm install express cors dotenv mongoose bcryptjs jsonwebtoken
npm install --save-dev nodemon
```

Orden de escritura de los archivos. Cada uno solo depende de los anteriores, así que se
puede probar sobre la marcha:

| # | Archivo | Qué hace |
|---|---|---|
| 1 | `utils/appError.js` | El error con `statusCode` y `details` |
| 2 | `utils/escapeRegex.js` | Sanea el texto de `?search` |
| 3 | `config/database.js` | `connectDatabase` / `disconnectDatabase` |
| 4 | `middlewares/error.handler.js` | `notFound`, `logErrors`, `errorHandler` |
| 5 | `middlewares/auth.middleware.js` | Verifica el JWT |
| 6 | `models/user.model.js` | Correo único, `password` con `select: false` |
| 7 | `models/category.model.js` | Nombre único, color hex |
| 8 | `models/zone.model.js` | `Polygon` + `2dsphere` |
| 9 | `models/site.model.js` | `Point` + `2dsphere` + ref a `Category` |
| 10 | `models/event.model.js` | Ref a `Site` y a `User` |
| 11 | `models/review.model.js` | Ref a `Site` y a `User` |
| 12 | `middlewares/*.validator.js` | Uno por entidad |
| 13 | `services/auth.service.js` | bcrypt + JWT |
| 14 | `services/*.service.js` | Uno por entidad |
| 15 | `routes/*.router.js` | Uno por entidad |
| 16 | `routes/index.js` | Registra todo y coloca `authenticate` |
| 17 | `app.js` | Express, CORS, bitácora, `/api/health` |
| 18 | `index.js` | Conecta MongoDB y abre el puerto |
| 19 | `data/*.seed.js` | Los datos |
| 20 | `data/seed.js` | Carga y sincroniza índices |

```bash
cp .env.example .env && nano .env
npm run seed
npm run dev
```

### 2. Frontend

```bash
cd ..
npm create vite@latest frontend -- --template react
cd frontend
npm install react-router-dom leaflet @geoman-io/leaflet-geoman-free
```

| # | Archivo | Qué hace |
|---|---|---|
| 1 | `src/api/client.js` | `fetch` + token + `ApiError` |
| 2 | `src/context/AuthContext.jsx` | Sesión compartida |
| 3 | `src/components/Icon.jsx` | Envoltorio de Material Symbols |
| 4 | `src/components/Alert.jsx` | Mensajes de error dentro de las tarjetas |
| 5 | `src/components/Toast.jsx` | Confirmaciones flotantes que se cierran solas |
| 6 | `src/components/ProtectedRoute.jsx` | Guardia de rutas |
| 7 | `src/components/Navbar.jsx` | Navegación y sesión |
| 8 | `src/components/Footer.jsx` | Pie de las vistas internas |
| 9 | `src/components/AuthAside.jsx` | Panel izquierdo de login y registro |
| 10 | `src/pages/LoginPage.jsx` | Vista 1 |
| 11 | `src/pages/RegisterPage.jsx` | Vista 2 |
| 12 | `src/App.jsx` | Mapa de rutas |
| 13 | `src/main.jsx` | Monta React con los dos proveedores |
| 14 | `src/components/MapCanvas.jsx` | Leaflet + Geoman |
| 15 | `src/components/FiltersBar.jsx` | Buscador y filtros |
| 16 | `src/components/SiteForm.jsx` | Alta y edición |
| 17 | `src/components/SitesTable.jsx` | Tabla en tiempo real, con paginación |
| 18 | `src/components/ZoneModal.jsx` | Nombre de la zona |
| 19 | `src/components/ConfirmDialog.jsx` | Confirmación de borrado |
| 20 | `src/pages/MapPage.jsx` | Vista 3, orquesta todo lo anterior |
| 21 | `src/pages/CatalogPage.jsx` | Vista 4, los 3 CRUD |
| 22 | `src/pages/StatsPage.jsx` | Vista 5 |
| 23 | `src/styles/global.css` | Tokens del sistema de diseño y componentes |

```bash
cp .env.example .env && nano .env
npm run dev
```

---

## 12. Problemas que aparecieron y cómo se resolvieron

Estos son reales, surgieron durante el desarrollo, y conviene conocerlos porque son
exactamente el tipo de cosa que se puede preguntar en la defensa.

### 1. Los vértices editados de una zona no se guardaban

**Síntoma.** `PATCH /api/zones/:id` con coordenadas nuevas respondía `200`, pero al volver
a leer la zona salían los vértices viejos.

**Causa.** Mongoose detecta cambios comparando campos, pero **no mira dentro de arreglos
anidados**. `zone.area.coordinates = [nuevoAnillo]` no marca el documento como modificado,
así que `save()` no escribía nada.

**Solución.**

```js
zone.area.coordinates = [ring];
zone.markModified("area");   // ← avisar a Mongoose a mano
await zone.save();
```

Hay una prueba automatizada específica para esto: *«los vertices nuevos SI se guardaron
(markModified)»*.

### 2. El banner decía ONLINE con el puerto ocupado

**Síntoma.** Con otro proceso en el 3000, salía el banner completo y justo después el error
`EADDRINUSE`.

**Causa.** Express 5 invoca el callback de `listen()` aunque el bind falle.

**Solución.** Imprimir desde el evento `listening`, que solo ocurre de verdad:

```js
server = app.listen(PORT);

server.on("listening", () => printBanner(databaseName));
server.on("error", onServerError);
```

### 3. Buscar «Teatro (centro)» rompía la API

**Síntoma.** Un `?search=` con paréntesis devolvía `500`.

**Causa.** El texto del usuario se metía tal cual en un `new RegExp()`. Los paréntesis se
interpretaban como un grupo de captura y un texto como `(((` lanzaba una excepción al
construir la expresión.

**Solución.** `escapeRegex`, heredado del parcial 3:

```js
return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
```

### 4. El login devolvía siempre «contraseña incorrecta»

**Síntoma.** Con la contraseña correcta, `bcrypt.compare` daba `false`.

**Causa.** El esquema tiene `password: { select: false }`, así que `findOne({ email })`
devolvía el documento **sin** el campo. Se comparaba contra `undefined`.

**Solución.**

```js
const user = await UserModel.findOne({ email }).select("+password");
```

El `+` dice «además de lo normal, trae también este campo».

### 5. El botón Editar del popup abría datos viejos

**Síntoma.** Tras crear un sitio, el popup de otro marcador cargaba el formulario con el
estado anterior.

**Causa.** El clásico *stale closure*. El escuchador se registró en el efecto de montaje y
se quedó con la versión de `onEditSite` que existía en el primer render.

**Solución.** Guardar los callbacks en una `ref` reescrita en cada render y leer siempre
`handlers.current.onEditSite`.

### 6. Al volver al mapa, Leaflet reventaba

**Síntoma.** Navegar a Catálogos y volver daba
`Map container is already initialized`.

**Causa.** El efecto de montaje volvía a llamar a `L.map()` sobre un div que Leaflet ya
había tomado, porque el mapa anterior nunca se destruyó.

**Solución.** La función de limpieza del efecto:

```js
return () => {
    map.remove();
    mapRef.current = null;
};
```

### 7. Escribir en el buscador lanzaba una petición por letra

**Solución.** Debounce de 300 ms con `setTimeout` + `clearTimeout` en el `return` del
efecto.

### 8. El `<input type="datetime-local">` salía vacío al editar un evento

**Causa.** Ese input exige el formato `2026-02-14T20:00`, y MongoDB devuelve ISO completo
en UTC (`2026-02-14T20:00:00.000Z`).

**Solución.** Una función que recorta y pasa a hora local:

```js
function toDateTimeLocal(value) {
    const date = new Date(value);
    const offset = date.getTimezoneOffset() * 60000;

    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}
```

### 9. El filtro por zona no devolvía nada

**Causa.** Faltaba el índice `2dsphere` en `location`. Declararlo en el esquema no lo crea
en MongoDB.

**Solución.** `syncIndexes()` al final del seed.

### 10. El `<select>` de categoría salía vacío al editar un sitio

**Causa.** El backend devuelve la categoría **poblada**, como objeto. El `<select>` compara
su `value` con los `value` de las `<option>`, que son ids. Un objeto nunca coincide con un
id.

**Solución.** Sacar el id al cargar el formulario:

```js
category: site.category?.id || ""
```

---

## 13. Conclusiones

### Giorgio Lissandro Téllez Barrón

Lo que más me costó de este proyecto fue entender que GeoJSON guarda las coordenadas al
revés de como las decimos. Durante el desarrollo tuve marcadores apareciendo en el océano
Índico más de una vez, y siempre era lo mismo: un `[lat, lng]` donde iba un `[lng, lat]`.
Lo que acabó resolviéndolo no fue memorizar la regla, sino decidir que el volteo ocurriera
**en un solo lugar de cada dirección** —el service al escribir, el componente al leer— y en
ningún otro. Esa decisión, que al principio parecía una formalidad, es la que hizo que el
bug dejara de repetirse. Me llevo la idea de que cuando algo se puede equivocar en veinte
sitios, el arreglo no es tener cuidado veinte veces: es hacer que solo se pueda tocar en
uno.

### Guillermo Hernández Pérez

Mi parte fue la seguridad, y lo que más me cambió la forma de ver las cosas fue entender
por qué bcrypt es **deliberadamente lento**. Venía de pensar que un algoritmo bueno era un
algoritmo rápido, y resulta que aquí es justo al contrario: la lentitud es la defensa,
porque encarece el ataque por fuerza bruta. El otro detalle que me marcó fue el mensaje de
error del login. Mi primera versión decía «ese correo no está registrado» y «contraseña
incorrecta» por separado, porque me parecía más útil para el usuario. Entender que eso
permite averiguar qué correos tienen cuenta me enseñó que en seguridad la información que
das sin querer también cuenta, y que a veces ser menos servicial es lo correcto.

### Samuel Yoshua Guzmán Gutiérrez

Yo trabajé sobre todo en las relaciones entre entidades, y lo que me quedó claro es que en
MongoDB las relaciones **no se cuidan solas**. Veníamos de los parciales donde cada entidad
vivía aislada, y aquí de pronto había que preguntarse qué pasa cuando borras algo de lo
que cuelgan otras cosas. Lo interesante es que la respuesta no fue siempre la misma: al
borrar un sitio hay que arrastrar sus eventos y reseñas, pero al borrar una categoría hay
que **impedirlo** y explicar por qué, porque si no desaparecerían tres sitios por quitar
una etiqueta. Tener que decidir caso por caso, en vez de aplicar una regla general, fue lo
que me hizo entender de verdad lo que significa que la base no tenga integridad
referencial.

### Ángel David Onesto Frías

Lo que más me sirvió fue meter Leaflet dentro de React sin usar `react-leaflet`. Fue la
decisión más incómoda del proyecto —la librería existe justo para eso— pero entender por
qué hacía falta `useRef` y una función de limpieza me enseñó cómo convive React con
cualquier código que toca el DOM por su cuenta, que es algo que me va a servir mucho más
allá de los mapas. También me llevo el `$geoWithin`. Mi primer diseño guardaba un campo
`zone` en cada sitio, que es lo obvio viniendo de bases relacionales, y habría funcionado
hasta el día en que alguien redibujara una zona. Calcular la pertenencia con geometría en
vez de guardarla es lo que hace que la ubicación sea de verdad el centro de la aplicación
y no un dato más de la tabla.

---

## A. Anexo: referencia rápida de comandos

### Desarrollo

```bash
# Backend
cd backend
npm install
cp .env.example .env
npm run seed                 # recargar la base de cero
npm run dev                  # http://localhost:3000

# Frontend
cd frontend
npm install
cp .env.example .env
npm run dev                  # http://localhost:5173
npm run build                # compilar a dist/
npm run preview              # servir dist/ para comprobar
```

### Comprobaciones rápidas de la API

```bash
# Salud
curl http://localhost:3000/api/health

# Login y guardar el token
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"profesor@rutaviva.mx","password":"RutaViva2026"}' \
  | node -pe "JSON.parse(require('fs').readFileSync(0)).data.token")

# Listar sitios
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/sites

# Filtrar
curl -H "Authorization: Bearer $TOKEN" \
  "http://localhost:3000/api/sites?search=teatro&cost=de_pago"

# GeoJSON para el mapa
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/sites/geojson

# Probar que la protección funciona (debe dar 401)
curl -i http://localhost:3000/api/sites
```

### MongoDB

```bash
mongosh "mongodb://127.0.0.1:27017/rutaviva"
```

```js
show collections
db.sites.countDocuments()
db.sites.findOne()
db.sites.getIndexes()                        // confirmar el 2dsphere

// Probar $geoWithin a mano
const zona = db.zones.findOne({ name: "Centro Historico" })
db.sites.find({ location: { $geoWithin: { $geometry: zona.area } } }).count()
```

### Producción

```bash
pm2 status
pm2 logs rutaviva-api
pm2 restart rutaviva-api

sudo nginx -t
sudo systemctl reload nginx
sudo systemctl status cloudflared
```

### Generar un secreto para JWT

```bash
openssl rand -hex 32
```

---

## Entregables

| # | Entregable | Dónde está |
|---|---|---|
| 1 | Liga de la aplicación publicada | https://rutaviva.angelonesto.com |
| 2 | Usuario de prueba | `profesor@rutaviva.mx` / `RutaViva2026` |
| 3 | Repositorio público con `README.md` y `.env.example` | https://github.com/SinckCode/RutaViva |
| 4 | Reporte del desarrollo en PDF | Este documento, exportado a PDF |
