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

Son **tres** archivos. El resto del código —las seis capas del backend, los modelos,
los servicios, los componentes de React— es idéntico.

| Archivo | Cambio |
|---|---|
| `vercel.json` | Nuevo. Declara los dos servicios y el enrutado |
| `frontend/src/api/client.js` | La URL base ahora puede ser vacía, para usar rutas relativas |
| `frontend/.env.example` · `backend/.env.example` | Notas sobre qué se configura en Vercel |

### Por qué cambió `client.js`

Los dos servicios comparten dominio, así que el navegador pide a `/api/sites` sobre su
propio origen. La base correcta es la **cadena vacía**. El código original decía:

```js
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
```

y la cadena vacía es *falsy*: el build de producción habría caído al `localhost:3000`
del visitante. Ahora se distingue "no configurada" de "configurada como vacía", y el
respaldo depende de si la compilación es de desarrollo o de producción.

Efecto lateral agradable: al ser mismo origen, **CORS deja de existir** en esta copia.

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
   | `FRONTEND_ORIGINS` | el dominio que asigne Vercel |

   **`PORT` no se define**: lo inyecta Vercel y `src/index.js` lo lee de
   `process.env.PORT`.

4. En el servicio **`frontend`** no hace falta ninguna variable. Si llegas a definir
   `VITE_API_URL`, déjala **vacía** — cualquier valor rompería el mismo-origen.
5. **Deploy**.

## 5. Comprobar

```bash
curl https://<tu-proyecto>.vercel.app/api/health     # 200 y "conectado"
curl https://<tu-proyecto>.vercel.app/api/sites      # 401 sin token
```

En el navegador: entrar con `profesor@rutaviva.mx` / `RutaViva2026`, abrir `/mapa`,
y recargar estando en `/mapa` (el rewrite `/(.*)` → `frontend` hace el mismo papel que
`try_files $uri /index.html` en Nginx).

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
