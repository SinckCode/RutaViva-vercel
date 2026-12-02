# Cómo trabajamos en este repositorio

Proyecto final de **Aplicación de Sistemas Geo-Referenciados** · Grupo 712 · Universidad La Salle Bajío

---

## El equipo

| Integrante | Cuenta de GitHub | Rama | Issue |
|---|---|---|---|
| Ángel David Onesto Frías | `SinckCode` | `onesto` | [#5](../../issues/5) |
| Guillermo Hernández Pérez | `Guillermo045` | `Guillermo045` | [#1](../../issues/1) |
| Samuel Yoshua Guzmán Gutiérrez | `Seamed` | `Samuel` | [#2](../../issues/2) |
| Giorgio Lissandro Téllez Barrón | `giorgiotebn03-art` | `Giorgio` | [#3](../../issues/3) |

---

## Reparto del trabajo

Cada quien tiene **una parte del backend y una parte del frontend**, no una capa
entera. Se hizo así a propósito: en la revisión se puede preguntar cualquier cosa
a cualquiera, y quien solo haya tocado el servidor no va a poder explicar el mapa.

### Ángel — infraestructura, datos y la capa visual común

| Backend | Frontend |
|---|---|
| `src/index.js` (arranque y cierre ordenado) | `styles/global.css` (el sistema de diseño) |
| `src/app.js` (CORS, bitácora, `/api/health`) | `components/Navbar.jsx` |
| `src/config/database.js` | `components/Footer.jsx` |
| `src/data/` (los seis seeds y `seed.js`) | `components/Icon.jsx` |
| `src/middlewares/error.handler.js` | `components/Toast.jsx` |
| `src/utils/` (`appError`, `escapeRegex`) | `pages/StatsPage.jsx` |
| `getStats()` de `sites.service.js` | |

También: el despliegue en el servidor y el respaldo de la base.

### Guillermo — autenticación y seguridad

| Backend | Frontend |
|---|---|
| `src/services/auth.service.js` (bcrypt, JWT) | `pages/LoginPage.jsx` |
| `src/middlewares/auth.middleware.js` | `pages/RegisterPage.jsx` |
| `src/middlewares/auth.validator.js` | `context/AuthContext.jsx` |
| `src/models/user.model.js` | `components/ProtectedRoute.jsx` |
| `src/routes/auth.router.js` | `components/AuthAside.jsx` |

### Samuel — mapa, zonas y geometría

| Backend | Frontend |
|---|---|
| `src/models/site.model.js` (GeoJSON Point) | `components/MapCanvas.jsx` |
| `src/models/zone.model.js` (GeoJSON Polygon) | `components/ZoneModal.jsx` |
| `src/services/zones.service.js` | `components/SiteForm.jsx` |
| `src/middlewares/zone.validator.js` | `components/FiltersBar.jsx` |
| `src/middlewares/site.validator.js` | |
| `buildQuery()` de `sites.service.js` (el `$geoWithin`) | |
| `src/routes/zones.router.js`, `sites.router.js` | |

### Giorgio — los tres CRUD internos y las relaciones

| Backend | Frontend |
|---|---|
| `src/services/categories.service.js` | `pages/CatalogPage.jsx` |
| `src/services/events.service.js` | `components/SitesTable.jsx` |
| `src/services/reviews.service.js` | `components/Alert.jsx` |
| `src/models/category.model.js`, `event.model.js`, `review.model.js` | `components/ConfirmDialog.jsx` |
| Sus tres validadores y sus tres routers | |

---

## Configurar git con tu identidad

**Una vez por persona, en tu propia máquina, antes del primer commit.**
Si no lo haces, tus commits salen a nombre de quien clonó el repo y no apareces
en el historial.

```bash
git clone https://github.com/SinckCode/RutaViva.git
cd RutaViva
```

Y ahora **tu** par de líneas:

```bash
# Ángel
git config user.name  "SinckCode"
git config user.email "99137335+SinckCode@users.noreply.github.com"

# Guillermo
git config user.name  "Guillermo045"
git config user.email "150700594+Guillermo045@users.noreply.github.com"

# Samuel
git config user.name  "Seamed"
git config user.email "103855819+Seamed@users.noreply.github.com"

# Giorgio
git config user.name  "giorgiotebn03-art"
git config user.email "230295485+giorgiotebn03-art@users.noreply.github.com"
```

Compruébalo antes de seguir:

```bash
git config user.name && git config user.email
```

El correo `noreply` sirve para que GitHub reconozca el commit como tuyo sin
publicar tu correo real. Tiene que ser exactamente
`<ID>+<login>@users.noreply.github.com`; si te equivocas en un dígito, el commit
sale como «autor desconocido» y no cuenta en la gráfica de contribuciones.

---

## Flujo de trabajo

```bash
# 1. Cámbiate a tu rama
git switch TU_RAMA

# 2. Trae lo último de main por si alguien ya fusionó
git pull origin main

# 3. Trabaja en los archivos de tu reparto

# 4. Commits pequeños, en español, con el formato  área: qué hiciste
git add backend/src/services/auth.service.js
git commit -m "auth: registrar la fecha del último inicio de sesión"

# 5. Sube tu rama
git push origin TU_RAMA

# 6. Abre el Pull Request hacia main
gh pr create --base main --head TU_RAMA --title "..." --body "..."
```

### Mensajes de commit

Formato `área: qué se hizo`, minúscula y en español. Las áreas son
`auth`, `mapa`, `zonas`, `catalogos`, `tabla`, `stats`, `infra`, `docs`, `ui`.

```
auth: limitar los intentos de inicio de sesión fallidos
mapa: mostrar el área aproximada del polígono al nombrarlo
catalogos: impedir dos reseñas del mismo usuario en un sitio
infra: añadir el conteo de documentos a /api/health
```

Lo que no: `cambios`, `update`, `fix`, `asdf`, `.`

---

## Antes de hacer push, revisa

- [ ] `git config user.email` es **el tuyo**, no el de otro
- [ ] **No subes ningún `.env`.** Compruébalo con `git status` antes del `add`
- [ ] **No subes tokens ni contraseñas**, ni en código, ni en comentarios, ni en capturas
- [ ] El backend arranca: `cd backend && npm run dev`
- [ ] El frontend compila: `cd frontend && npm run build`
- [ ] Si tocaste un modelo o un seed, corriste `npm run seed` y sigue funcionando

---

## Puesta en marcha local

```bash
cd backend  && npm install && cp .env.example .env && npm run seed && npm run dev
cd frontend && npm install && cp .env.example .env && npm run dev
```

Usuario de prueba: `profesor@rutaviva.mx` / `RutaViva2026`

Detalle completo de las variables de entorno en el [`README.md`](README.md).

---

## Antes de la revisión

La rúbrica dice que **cualquier integrante puede ser cuestionado sobre cualquier
parte del proyecto**, y que si el equipo no puede explicar un fragmento, se
considera plagio. Tu issue trae al final las preguntas más probables de tu área.

| Documento | Para qué |
|---|---|
| [`docs/GUIA-PROYECTO-FINAL.md`](docs/GUIA-PROYECTO-FINAL.md) | El desarrollo paso a paso y el porqué de cada decisión. **Lectura obligatoria** |
| § 6 | Backend: modelos, bcrypt, JWT, validadores, servicios, errores, seed |
| § 7 | Frontend: cliente de API, sesión, Leaflet en React, los CRUD |
| § 7b | El sistema de diseño |
| § 12 | Los diez problemas que aparecieron y cómo se resolvieron — **son las preguntas más probables** |
