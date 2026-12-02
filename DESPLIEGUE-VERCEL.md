# Despliegue de respaldo: Vercel + MongoDB Atlas

Esta carpeta es una **copia** de `RutaViva/`. El despliegue original sigue intacto en
el servidor propio (PM2 + Nginx + túnel de Cloudflare, con el MongoDB del homelab).
Esta copia existe para tener el proyecto en línea **sin depender de ese servidor**:

| | Original | Esta copia |
|---|---|---|
| Backend | Proceso de Node con PM2 en la VM | Servicio `backend` en Vercel |
| Frontend | `dist/` servido por Nginx | Servicio `frontend` en Vercel |
| Base de datos | MongoDB 7 en el homelab | MongoDB Atlas (M0 gratuito) |
| Dominio | `rutaviva.angelonesto.com` vía Cloudflare | el que asigne Vercel |
| Si se apaga el servidor | se cae | sigue en pie |

---

## Qué se cambió respecto al original

Son **cinco** cambios puntuales. El resto del código —las seis capas del backend, los modelos,
los servicios, los componentes de React— es idéntico.

| Archivo | Cambio |
|---|---|
| `vercel.json` | Nuevo. Declara los dos servicios, el enrutado y el respaldo del SPA |
| `backend/src/middlewares/database.middleware.js` | Nuevo. Abre la conexión con MongoDB desde la propia petición |
| `backend/src/app.js` | Registra ese middleware para todo `/api` y acepta las peticiones del mismo origen en CORS |
| `frontend/src/api/client.js` | La URL base ahora puede ser vacía, para usar rutas relativas |
| `frontend/.env.example` · `backend/.env.example` | Notas sobre qué se configura en Vercel |

### Por qué hace falta el middleware de base de datos

Es el cambio menos evidente de los cinco, y sin él la aplicación se despliega pero no
funciona: `/api/health` responde `503` y cualquier consulta real acaba en `500`.

En el servidor propio manda `src/index.js`: conecta MongoDB y **solo entonces** abre el
puerto. En Vercel no hay proceso permanente — la aplicación de Express se convierte en
una Function— y, sobre todo, Vercel elige el punto de entrada **por nombre**, en este
orden:

```
app.js · index.js · server.js · src/app.js · src/index.js · src/server.js
```

Este proyecto tiene **los dos**: `src/app.js`, que solo exporta la aplicación, y
`src/index.js`, que es quien llama a `connectDatabase()`. Vercel se queda con el primero
de la lista, `src/app.js`, y **`src/index.js` no se ejecuta nunca**. Resultado: nadie
abre la conexión y Mongoose deja las consultas esperando hasta agotar el tiempo.

El arreglo es no depender de quién arranca la aplicación. El middleware abre la conexión
desde la primera petición que la necesite y guarda la **promesa**, de modo que dos
peticiones simultáneas en un contenedor frío esperen la misma en vez de abrir una cada
una. En el servidor propio, donde `index.js` ya conectó, comprueba `readyState === 1` y
pasa de largo: allí no cambia nada.

> El primer acceso tras un rato de inactividad tarda algo más —se ve en el log como un
> `/api/health` de ~1.7 s— porque es el que abre la conexión. Los siguientes van rápidos.

### Por qué cambió `client.js`

Los dos servicios comparten dominio, así que el navegador pide a `/api/sites` sobre su
propio origen. La base correcta es la **cadena vacía**. El código original decía:

```js
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
```

y la cadena vacía es *falsy*: el build de producción habría caído al `localhost:3000`
del visitante. Ahora se distingue "no configurada" de "configurada como vacía", y el
respaldo depende de si la compilación es de desarrollo o de producción.

### CORS no desaparece por compartir dominio

Era tentador pensar que, al servirse todo desde el mismo dominio, CORS dejaba de
importar. No es así, y el síntoma fue de los que despistan: **`/api/health` respondía y
el login no**, contra el mismo servidor y en la misma sesión.

La razón es que el navegador manda la cabecera `Origin` en toda petición cuyo método no
sea `GET` ni `HEAD`, **aunque sea del mismo origen**:

| Petición | Método | ¿Manda `Origin`? | Qué pasaba |
|---|---|---|---|
| `/api/health` | `GET` | No | pasaba CORS sin mirar la lista |
| `/api/auth/login` | `POST` | Sí | la lista blanca la rechazaba con `403` |

Es decir, el backend rechazaba por CORS al propio sitio que servía la página. En el
servidor propio no ocurre porque allí el frontend y la API están en dominios distintos y
la lista blanca tiene que autorizar de verdad.

El arreglo es conceptual, no un parche de configuración: una petición del mismo origen
no es lo que CORS vigila. La lista blanca existe para decidir qué **otros** sitios pueden
llamar a la API, así que el mismo origen se acepta siempre, comparando el `Origin` con el
host al que llegó la petición. Las peticiones de otros dominios siguen recibiendo `403`.

Ventaja añadida: funciona igual en las URL de *preview* que Vercel genera por despliegue,
sin tener que ir añadiéndolas a mano a `FRONTEND_ORIGINS`.

### Por qué el respaldo del SPA va DENTRO del servicio

Las rutas de React Router (`/login`, `/mapa`, `/catalogos`) no son archivos. En Nginx eso
se resuelve con `try_files $uri /index.html`, y en Vercel con un rewrite a `index.html`
— pero en modo `services` ese rewrite **no puede ir arriba**. La documentación lo dice
sin rodeos:

> *Routing into a service is final. If no route matches inside the service, Vercel does
> not fall back to your other top-level rewrites.*

Es decir: el rewrite de nivel superior solo decide **a qué servicio** va la petición. Una
vez dentro, si `/login` no corresponde a ningún archivo, el servicio devuelve su propio
404 y ya no se vuelve a mirar la tabla de arriba. Por eso el respaldo se declara en el
propio servicio:

```json
"frontend": {
  "root": "frontend",
  "framework": "vite",
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

No rompe los archivos estáticos: Vercel consulta el sistema de archivos antes de aplicar
rewrites, así que `/assets/index-*.js` se sigue sirviendo tal cual y solo caen en
`index.html` las rutas que no existen como archivo.

---

## 1. MongoDB Atlas

1. <https://cloud.mongodb.com> → **Create** → plan **M0** (gratuito).
2. **Database Access** → *Add New Database User*. Usuario y contraseña propios.
   Si la contraseña lleva `@`, `:`, `/` o `#`, hay que escaparla en la URI.
3. **Network Access** → *Add IP Address* → **`0.0.0.0/0`**.
   No es opcional: las funciones de Vercel salen por IPs que cambian, así que no hay
   una lista blanca posible. La protección real es el usuario y la contraseña.
4. **Connect** → *Drivers* → copiar la cadena, que se ve así:

```
mongodb+srv://USUARIO:PASSWORD@cluster0.xxxxx.mongodb.net/rutaviva?retryWrites=true&w=majority
```

> Importante: el nombre de la base (`/rutaviva`) va **antes** del `?`. Si se omite,
> Mongoose escribe en la base `test`.

## 2. Cargar los datos en Atlas

Desde esta carpeta, en tu máquina:

```bash
cd backend
npm install
cp .env.example .env          # y pega la URI de Atlas en MONGODB_URI
npm run seed
```

Debe terminar con las seis colecciones cargadas y los índices sincronizados
(`syncIndexes()` crea los `2dsphere`, sin los cuales `$geoWithin` no funciona).

Comprobación:

```bash
npm run dev
curl http://localhost:3000/api/health
```

## 3. Subir la copia a GitHub

Es un repositorio **aparte** del original, para que el repo que se entrega quede limpio.

```bash
cd ..                         # raíz de RutaViva-vercel
git init
git add .
git commit -m "RutaViva: copia desplegable en Vercel + Atlas"
gh repo create RutaViva-vercel --public --source=. --push
```

Antes de subir, confirma que no se cuela ningún `.env`:

```bash
git status --short | grep -i env     # no debe aparecer ningún .env (solo .env.example)
```

## 4. Vercel

1. <https://vercel.com/new> → importar el repositorio recién creado.
2. Vercel lee `vercel.json` y detecta los dos servicios. **No** hay que tocar
   *Build Command* ni *Output Directory*: en modo `services` eso vive dentro de cada
   servicio, no en la pantalla del proyecto.
3. **Settings → Environment Variables**, en el servicio **`backend`**:

   | Variable | Valor |
   |---|---|
   | `MONGODB_URI` | la cadena de Atlas del paso 1 |
   | `JWT_SECRET` | una cadena larga y aleatoria (`openssl rand -hex 32`) |
   | `JWT_EXPIRES_IN` | `8h` |
   | `BCRYPT_SALT_ROUNDS` | `10` |
   | `NODE_ENV` | `production` |
   | `FRONTEND_ORIGINS` | opcional: el dominio que asigne Vercel. Las peticiones del mismo origen se aceptan solas, así que esta lista solo hace falta si algún **otro** sitio va a llamar a la API |

   **`PORT` no se define**: lo inyecta Vercel y `src/index.js` lo lee de
   `process.env.PORT`.

4. En el servicio **`frontend`** no hace falta ninguna variable. Si llegas a definir
   `VITE_API_URL`, déjala **vacía** — cualquier valor rompería el mismo-origen.
5. **Deploy**.

## 5. Comprobar

```bash
B=https://<tu-proyecto>.vercel.app

curl -s $B/api/health                                  # 200, "conectado" y los 6 conteos
curl -s -o /dev/null -w '%{http_code}\n' $B/api/sites  # 401 sin token
curl -s -o /dev/null -w '%{http_code}\n' $B/login      # 200: respaldo del SPA
curl -s -o /dev/null -w '%{http_code}\n' $B/mapa       # 200: respaldo del SPA
```

`/api/health` debe traer `sites=16, zones=3, categories=6, events=8, reviews=10`. Si
responde `503`, la base no está conectada: revisa `MONGODB_URI` en el servicio `backend`
y que la lista de acceso de Atlas esté en **Active** y no en *Pending*.

En el navegador: entrar con `profesor@rutaviva.mx` / `RutaViva2026`, abrir `/mapa` y
**recargar estando en `/mapa`** — esa recarga es la prueba del respaldo del SPA. Después,
hacer clic en el mapa para registrar un sitio: debe aparecer el marcador azul
arrastrable, no un recuadro de imagen rota.

---

## Notas

- **Arranques en frío.** El primer acceso tras un rato de inactividad tarda unos
  segundos: Vercel levanta el servicio y Mongoose abre la conexión con Atlas. Las
  peticiones siguientes van rápidas. Conviene abrir la aplicación un par de minutos
  antes de enseñarla.
- **M0 es compartido.** Es gratis y suficiente para la demostración, pero la latencia
  es mayor que la del MongoDB del homelab.
- **Los dos despliegues son independientes.** Cada uno tiene su base de datos: lo que
  se registre en la copia de Vercel no aparece en el original, y al revés.
