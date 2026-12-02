# Prompts para Google Stitch — RutaViva

Guía cultural georreferenciada de León, Guanajuato.
Proyecto final · Aplicación de Sistemas Geo-Referenciados · Universidad La Salle Bajío

---

## Cómo usarlos

1. Entra a <https://stitch.withgoogle.com> y crea un proyecto **Web** (no Mobile).
2. Genera las pantallas **en el orden de este archivo**. La pantalla 1 fija el estilo; las siguientes lo heredan mejor si ya existe.
3. **Pega el bloque `ESTILO BASE` al inicio de cada prompt.** Es lo que hace que las 5 pantallas se vean como la misma aplicación y no como 5 apps distintas. Es literalmente copiar y pegar, no lo edites entre pantallas.
4. Si una pantalla sale mal, usa el chat de edición de Stitch en vez de regenerar desde cero: *"make the left sidebar narrower"*, *"add a column X to the table"*.
5. Los prompts están en inglés porque Stitch responde bastante mejor así, pero **todos los textos de la interfaz están especificados en español**, que es como deben salir.

### Qué necesito de vuelta

Cualquiera de estas tres, en orden de utilidad para mí:

| Opción | Cómo se obtiene | Qué tan útil |
|---|---|---|
| **Código HTML/CSS** | Botón `</> Code` → *Copy code* en cada pantalla | Lo mejor. Saco colores, espaciados y estructura exactos |
| **Captura PNG** | Screenshot de cada pantalla | Suficiente. Reconstruyo el CSS a ojo |
| **Figma** | *Export to Figma* y me pasas el link | Sirve, pero necesito que el archivo sea público |

Lo ideal: el código de las 5 pantallas, pegado en archivos `stitch/01-login.html`, `stitch/02-mapa.html`, etc. dentro de `ProyectoFinal/`. Yo me encargo de convertirlo a componentes de React.

### Lo que NO se puede perder del diseño

Cada elemento de esta lista vale puntos de la rúbrica. Si Stitch te devuelve una pantalla bonita pero sin alguno de estos, hay que pedirle que lo agregue:

- Vista propia de login **y** de registro, separadas.
- Buscador por texto + filtro por categoría + un tercer filtro (aquí es **zona**).
- Formulario de sitio con nombre, descripción, categoría y **coordenadas visibles**.
- **Popup sobre el mapa con botones Editar y Eliminar** (la rúbrica lo pide explícitamente ahí, no solo en la tabla).
- **Tabla** de ubicaciones con todos los campos **menos el ID**, y la categoría **por nombre**, no por ObjectId.
- Herramienta de **dibujo de polígonos** y una lista de zonas con opción de borrarlas.
- Mensajes visibles de **éxito** y de **error**.
- Al menos **3 vistas** navegables.

---

## ESTILO BASE

> Pega este bloque **al principio de cada uno de los 5 prompts**, sin cambiarlo.

```
STYLE GUIDE — apply to every screen, keep it identical across screens:

Product: "RutaViva", a cultural tourism web app for the city of León, Guanajuato, Mexico.
It maps museums, churches, theatres, parks, monuments and food markets.

Platform: desktop web app, 1440px wide canvas. Not mobile.
Theme: light.

Color palette:
- page background #F7F5F2 (warm off-white)
- surfaces / cards #FFFFFF
- borders and dividers #E6E1DA
- primary #B4451F (terracotta — buttons, active states, links)
- primary hover #96381A
- secondary #1F5F5B (deep teal — secondary buttons, map accents)
- accent #D9A441 (gold — highlights, star ratings, badges)
- success #12754B on #E6F4EC
- danger #B42318 on #FDECEA
- text primary #231F1C, text muted #6B625A

Typography:
- Headings: "Playfair Display" serif, semibold
- Body, labels, buttons, tables: "Inter" sans-serif
- Base size 15px, labels 13px uppercase-ish with 0.02em letter spacing

Shape and spacing:
- border radius 10px on cards and inputs, 8px on buttons, 999px on chips
- soft shadows, very subtle: 0 1px 2px rgba(35,31,28,.06)
- 8px spacing grid, generous whitespace
- inputs have a 1px #E6E1DA border and a terracotta focus ring

Tone: editorial and warm, like a well-made city culture guide — not a corporate SaaS
dashboard, not a neon dark-mode app.

ALL INTERFACE TEXT MUST BE IN SPANISH (Mexican Spanish).
```

---

## Pantalla 1 — Inicio de sesión

```
[PEGA AQUÍ EL BLOQUE "ESTILO BASE"]

SCREEN: Login page for RutaViva.

Split-screen layout, full viewport height.

LEFT PANEL (45% width):
A full-bleed photograph of the Templo Expiatorio of León, Guanajuato at dusk,
covered by a dark terracotta-to-black vertical gradient overlay so text reads clearly.
Over the image, top-left: the "RutaViva" wordmark in Playfair Display white, next to a
small line-art logo mark combining a map pin and a compass rose.
Vertically centered on the panel, white text:
  Headline: "Descubre el León que no sale en las postales"
  Subtitle: "Mapa colaborativo de sitios culturales, eventos y rutas de la ciudad."
Bottom-left, small and semi-transparent: "16 sitios · 3 zonas · 8 eventos registrados".

RIGHT PANEL (55% width), centered card of max 420px:
  - Small label above the title: "RUTAVIVA"
  - H1 "Iniciar sesión"
  - Muted subtitle "Entra con tu cuenta para ver el mapa y registrar sitios."
  - An inline error alert box (danger colors, with a small warning icon):
    "Correo o contraseña incorrectos."
  - Field: label "Correo electrónico", text input, placeholder "profesor@rutaviva.mx",
    small envelope icon inside the input on the left.
  - Field: label "Contraseña", password input with dots, a lock icon on the left and an
    eye icon on the right to toggle visibility.
  - Full-width primary button "Entrar".
  - A thin divider with the word "o" centered on it.
  - Centered muted text: "¿No tienes cuenta?" followed by a terracotta link "Regístrate".

FOOTER of the right panel, very small muted text, centered, three lines:
  "Universidad La Salle Bajío · Aplicación de Sistemas Geo-Referenciados"
  "Giorgio Téllez · Guillermo Hernández · Samuel Guzmán · Ángel Onesto"
  "Grupo 712 · 2026"

Also show a loading variation of the primary button: disabled, with a small spinner and
the text "Entrando...".
```

---

## Pantalla 2 — Registro

```
[PEGA AQUÍ EL BLOQUE "ESTILO BASE"]

SCREEN: Sign-up page for RutaViva.
Use EXACTLY the same split-screen layout, same left photographic panel and same card
style as the login screen — this is the sibling screen, it must look like the same app.

RIGHT PANEL card:
  - Small label "RUTAVIVA"
  - H1 "Crear cuenta"
  - Muted subtitle "Regístrate para aportar sitios y reseñas al mapa."
  - A success alert box (green colors, check icon): "Cuenta creada correctamente."
  - Field: label "Nombre completo", input, placeholder "María Hernández".
  - Field: label "Correo electrónico", input, placeholder "maria@ejemplo.com".
  - Field: label "Contraseña", password input, with muted helper text below:
    "Mínimo 8 caracteres."
  - Field: label "Confirmar contraseña", password input. Show this one in an ERROR state:
    red border plus small red helper text "Las contraseñas no coinciden."
  - Full-width primary button "Crear cuenta".
  - Centered muted text "¿Ya tienes cuenta?" with a terracotta link "Inicia sesión".

Same small three-line footer as the login screen.
```

---

## Pantalla 3 — Mapa (pantalla principal)

> Es la pantalla con más peso en la rúbrica. Si Stitch se satura, pídesela en dos partes: primero el mapa con la barra lateral, y luego la tabla de abajo como pantalla aparte.

```
[PEGA AQUÍ EL BLOQUE "ESTILO BASE"]

SCREEN: Main map workspace of RutaViva. This is the densest screen of the app.

TOP NAVBAR, fixed, white, 64px tall, bottom border:
  - Left: logo mark + "RutaViva" wordmark in Playfair Display.
  - Center: three text nav items — "Mapa" (active, terracotta with an underline),
    "Catálogos", "Estadísticas".
  - Right: a circular avatar with the initials "PI", the name "Profesor Invitado" with a
    small gold chip "admin" next to it, and a ghost button "Cerrar sesión".

BODY: two columns below the navbar, filling the remaining height.

LEFT SIDEBAR — fixed 380px wide, page background, scrollable, 16px gap between cards:

  CARD 1, titled "Buscar y filtrar":
    - A search input, full width, magnifier icon inside on the left,
      placeholder "Nombre, descripción u horario".
    - Label "Categoría" + select showing "Todas las categorías".
      (Its options are: Todas, Museo, Templo, Teatro y escena, Parque y plaza,
      Monumento, Gastronomía.)
    - Two selects side by side in one row:
      "Costo" showing "Todos" (options Todos / Gratuito / De pago) and
      "Zona" showing "Todas" (options Todas / Centro Histórico /
      Corredor Forum Cultural / Zona Norte Recreativa).
    - A bottom row with a gold chip "16 resultados" on the left and a small ghost
      button "Limpiar filtros" on the right.

  CARD 2, titled "Registrar sitio", with a small terracotta chip "Nuevo" on the right of
  the title:
    - A muted helper line with a pin icon: "Haz clic sobre el mapa para tomar las
      coordenadas."
    - Field "Nombre del sitio", input, placeholder "Teatro Manuel Doblado".
    - Field "Categoría", select, each option prefixed with a colored dot and an emoji:
      🏛️ Museo, ⛪ Templo, 🎭 Teatro y escena, 🌳 Parque y plaza, 🗿 Monumento,
      🍽️ Gastronomía.
    - Field "Descripción", textarea 3 rows, with a character counter "0 / 300" at the
      bottom right of the textarea.
    - Field "Costo", rendered as a two-option segmented control: "Gratuito" | "De pago",
      with "Gratuito" selected.
    - Field "Horario", input, placeholder "Martes a domingo 10:00 - 18:00".
    - A two-column row: "Latitud" and "Longitud", both numeric inputs, filled with
      21.122300 and -101.680500, styled with a monospace font and a subtle grey fill to
      read as auto-filled from the map.
    - Two buttons in a row: primary "Guardar sitio" (wide) and ghost "Cancelar".

  CARD 3, titled "Zonas", with a small counter chip "3":
    - Three rows, each: a 14px rounded color swatch (purple, blue, green), the zone name
      in medium weight, a muted count underneath ("11 sitios", "3 sitios", "2 sitios"),
      and a small grey trash icon button on the right. Names:
      "Centro Histórico", "Corredor Forum Cultural", "Zona Norte Recreativa".
    - Below them, a full-width dashed-border button with a pentagon/polygon icon:
      "Dibujar nueva zona".

MAIN MAP AREA — fills all remaining width, rounded 10px, inset 16px from the edges:
  A realistic street map of downtown León, Guanajuato (OpenStreetMap look: pale beige
  landmass, white roads, light green parks, thin grey labels).
  On top of it:
    - About 12 circular markers, 18px, white 2px ring, filled with the category colors
      (purple #7A5AF8, orange #F79009, red #D92D20, green #12B76A, blue #1570EF,
      pink #EE46BC), clustered around the historic centre.
    - 3 translucent polygons with 2px solid borders in purple, blue and green, each with
      a small permanent label showing the zone name.
    - Zoom + / − control, top-left.
    - A vertical drawing toolbar directly under the zoom control, with polygon, rectangle,
      edit and delete icons; the polygon icon is active/highlighted.
    - A layers control, top-right, expanded, showing two radio options
      "Mapa de calles" / "Mapa humanitario" and two checkboxes
      "Sitios culturales" / "Zonas turísticas".
    - A legend card, bottom-left, white, titled "Categorías", with the six colored dots
      and their Spanish labels.
    - A floating pill, bottom-center, dark translucent, monospace:
      "Coordenadas seleccionadas: 21.122300, -101.680500".
    - ONE OPEN LEAFLET POPUP anchored to a marker near the centre, white card with a tail,
      260px wide, containing:
        · title "Teatro Manuel Doblado" in Playfair Display
        · a row of two chips: "🎭 Teatro y escena" (red tinted) and "De pago" (gold tinted)
        · two muted lines: "Martes a domingo 10:00 - 18:00" and
          "21.123200, -101.682900" in monospace
        · a short description paragraph, 2 lines, truncated
        · a divider, then two small buttons side by side:
          "Editar" (secondary teal) and "Eliminar" (danger red outline)

BOTTOM SECTION — full width, below the map, a white card:
  Header row: H2 "Sitios registrados" on the left, a muted line
  "Se actualiza automáticamente al crear, editar o eliminar" below it, and on the right a
  gold chip "16 resultados" plus a ghost button "Ver todos en el mapa".
  A data table with a sticky light-grey header, zebra striped rows, 15px text:
    Columns: Nombre | Categoría | Descripción | Costo | Horario | Latitud | Longitud |
             Registrado por | Actualizado | Acciones
    - "Categoría" cells are chips with the emoji and the category color tint.
    - "Costo" cells are chips: green "Gratuito" or gold "De pago".
    - Latitud/Longitud in monospace, 6 decimals.
    - "Acciones" is three small square icon buttons: a crosshair (locate), a pencil
      (edit) and a trash (delete, red on hover).
  Six real rows:
    1. Catedral Basílica de Nuestra Señora de la Luz | ⛪ Templo | gratuito | 21.122200 | -101.680800
    2. Templo Expiatorio del Sagrado Corazón | ⛪ Templo | gratuito | 21.119000 | -101.684300
    3. Teatro Manuel Doblado | 🎭 Teatro y escena | de pago | 21.123200 | -101.682900
    4. Museo de Arte e Historia de Guanajuato | 🏛️ Museo | de pago | 21.126500 | -101.662800
    5. Arco de la Calzada | 🗿 Monumento | gratuito | 21.115200 | -101.681900
    6. Mercado Aldama | 🍽️ Gastronomía | gratuito | 21.124500 | -101.678600

FLOATING TOAST, top-right under the navbar: a white card with a green left border, a
check icon, the bold text "Sitio registrado correctamente" and a small × to dismiss.
```

---

## Pantalla 4 — Catálogos (los 3 CRUD)

```
[PEGA AQUÍ EL BLOQUE "ESTILO BASE"]

SCREEN: "Catálogos" management screen of RutaViva — the admin screen where the three
internal catalogues are maintained.

Same fixed top navbar as the map screen, but now the center nav item "Catálogos" is the
active one (terracotta, underlined).

PAGE HEADER:
  H1 "Catálogos" in Playfair Display, and a muted subtitle underneath:
  "Categorías, eventos y reseñas de la plataforma."

TAB BAR directly below, three tabs with a bottom indicator line:
  "Categorías" (active) · "Eventos" · "Reseñas"
  Each tab has a small grey count chip next to its name: 6, 8, 10.

CONTENT, two columns with a 24px gap — left 360px, right flexible:

  LEFT, a white card titled "Nueva categoría" with a chip "Nuevo":
    - Field "Nombre", input, placeholder "Museo".
    - Field "Descripción", textarea 2 rows.
    - Field "Color": a row with a native-looking color swatch button filled #7A5AF8 and
      a monospace text input showing "#7A5AF8".
    - Field "Icono": a row of six selectable emoji tiles — 🏛️ ⛪ 🎭 🌳 🗿 🍽️ — with the
      first one selected (terracotta ring around it).
    - Buttons: primary "Guardar categoría" and ghost "Cancelar".

  RIGHT, a white card titled "Categorías registradas":
    A table, sticky header, zebra rows:
      Columns: Icono | Nombre | Descripción | Color | Sitios | Acciones
      - Icono: the emoji large, centered.
      - Color: a small rounded swatch plus its hex in monospace.
      - Sitios: a grey count chip.
      - Acciones: pencil and trash icon buttons.
    Six rows:
      🏛️ Museo        | Recintos con acervo permanente o exposiciones temporales | #7A5AF8 | 3
      ⛪ Templo        | Arquitectura religiosa de valor histórico                | #F79009 | 3
      🎭 Teatro y escena | Foros, teatros y espacios de artes escénicas           | #D92D20 | 2
      🌳 Parque y plaza  | Espacios públicos abiertos y áreas verdes              | #12B76A | 4
      🗿 Monumento     | Hitos urbanos, esculturas y arquitectura emblemática     | #1570EF | 2
      🍽️ Gastronomía   | Mercados y puntos de cocina tradicional leonesa          | #EE46BC | 2
    Show the "Museo" row in a hover/selected state, and next to its trash icon a small
    tooltip in danger colors: "No se puede eliminar: 3 sitios la usan".

SECOND VARIATION of this same screen, with the "Eventos" tab active instead:
  LEFT card titled "Nuevo evento": fields "Título", "Sitio" (select showing
  "Teatro Manuel Doblado"), "Fecha y hora" (datetime input showing 14/02/2026 20:00),
  "Precio" (number input with a "$" prefix, value 450), "Descripción" (textarea).
  RIGHT card "Eventos programados", table with columns:
  Título | Sitio | Categoría | Fecha | Precio | Registrado por | Acciones
  Five rows, including:
    Temporada de Ópera de León | Teatro Manuel Doblado | 🎭 Teatro y escena | 14 feb 2026, 20:00 | $450
    Noche de Museos | Museo de Arte e Historia | 🏛️ Museo | 06 mar 2026, 19:00 | Gratis
    Feria Estatal de León | Poliforum León | 🎭 Teatro y escena | 09 ene 2027, 18:00 | $80
  Prices of 0 render as a green "Gratis" chip instead of a number.
```

---

## Pantalla 5 — Estadísticas

```
[PEGA AQUÍ EL BLOQUE "ESTILO BASE"]

SCREEN: "Estadísticas" dashboard of RutaViva.

Same fixed top navbar, with "Estadísticas" as the active nav item.

PAGE HEADER: H1 "Estadísticas" and muted subtitle
"Resumen de lo que hay registrado en la base de datos."
On the right of the header, a muted timestamp line with a refresh icon:
"Actualizado hace unos segundos".

ROW OF 5 KPI TILES, equal width, white cards:
  each tile has a 36px soft-tinted rounded square with an icon, a large number in
  Playfair Display (32px), and a small uppercase muted label underneath.
    📍 16 — SITIOS CULTURALES      (terracotta tint)
    🗺️  3 — ZONAS TURÍSTICAS       (purple tint)
    🏷️  6 — CATEGORÍAS             (teal tint)
    🎫  8 — EVENTOS                (gold tint)
    ⭐ 10 — RESEÑAS                (pink tint)

BELOW, two cards side by side:

  LEFT (60%), titled "Sitios por categoría":
    A horizontal bar chart, 6 bars, each row shows the emoji + category name on the left,
    the bar in that category's own color, and the count at the end of the bar.
    Values: Parque y plaza 4, Museo 3, Templo 3, Teatro y escena 2, Monumento 2,
    Gastronomía 2. Light grey gridlines, no chartjunk.

  RIGHT (40%), titled "Acceso a los sitios":
    A donut chart split into two arcs — green "Gratuito" 11 and gold "De pago" 5 — with
    the total "16" in Playfair Display in the centre hole, and a legend below listing
    both with their counts and percentages (69% / 31%).

FULL-WIDTH CARD at the bottom, titled "Últimas reseñas":
  A list of five rows separated by thin dividers. Each row:
    - a 36px circular avatar with initials on a soft tinted background
    - the user name in medium weight, and underneath, muted, the site name
    - on the right, a row of 5 stars in gold (filled according to the rating) and,
      under it, a relative date in muted small text
    - below the name, the comment text in one truncated line
  Rows:
    MV · María Visitante · Catedral Basílica de Nuestra Señora de la Luz · ★★★★★ ·
       "Impecable por dentro. Vale la pena entrar temprano, cuando casi no hay gente."
    AO · Ángel Onesto · Templo Expiatorio · ★★★★★ ·
       "La cripta es lo más impresionante. Llevar efectivo para la cooperación."
    GT · Giorgio Téllez · Teatro Manuel Doblado · ★★★★☆ ·
       "Acústica excelente. Las butacas del segundo piso quedan un poco justas."
    GH · Guillermo Hernández · Museo de Arte e Historia · ★★★★★ ·
       "Las exposiciones temporales cambian seguido, siempre hay algo nuevo que ver."
    SG · Samuel Guzmán · Zoológico de León · ★★★☆☆ ·
       "Está bien cuidado, pero los fines de semana se llena demasiado."
```

---

## Prompts de apoyo (opcionales)

### Estados vacíos y de error

```
[PEGA AQUÍ EL BLOQUE "ESTILO BASE"]

SCREEN: a sheet of small reusable UI states for RutaViva, laid out on a grid, each one
labelled above with a small monospace caption. In Spanish:

1. Empty state for the sites table: a soft line-art illustration of a map with a
   magnifier, the heading "No encontramos sitios con esos filtros" and the muted line
   "Prueba con otro texto o limpia los filtros.", plus a ghost button "Limpiar filtros".
2. Empty state for zones: dashed-border card, polygon icon, "Todavía no hay zonas
   dibujadas", muted "Usa la herramienta de polígono del mapa para crear la primera."
3. Four toast notifications stacked: success "Sitio registrado correctamente",
   success "Zona guardada correctamente", danger "No se pudo eliminar la categoría",
   warning "La sesión expiró. Vuelve a iniciar sesión."
4. A validation error block as it appears under a form: a red tinted box with a title
   "La información enviada no es válida." and a bulleted list of three messages:
   "El nombre debe tener al menos 4 caracteres.", "La categoría es obligatoria.",
   "La latitud debe estar entre -90 y 90."
5. A confirmation dialog, 400px, centered, with a dimmed backdrop: title
   "¿Eliminar este sitio?", body "Se borrarán también sus eventos y reseñas. Esta acción
   no se puede deshacer.", buttons "Cancelar" (ghost) and "Eliminar" (danger).
6. A loading skeleton of the sites table: five shimmering grey placeholder rows.
```

### Modal de nombre de zona

```
[PEGA AQUÍ EL BLOQUE "ESTILO BASE"]

SCREEN: a centered modal dialog over a dimmed map background, 440px wide, for RutaViva.
Title "Nombra la zona que acabas de dibujar".
Muted subtitle "El polígono se guardará en la base de datos y volverá a cargarse cada
vez que abras la aplicación."
Fields:
  - "Nombre de la zona", input, placeholder "Centro Histórico".
  - "Descripción", textarea 2 rows, optional, with a muted "(opcional)" next to the label.
  - "Color", a row of six selectable color circles (purple, blue, green, gold, terracotta,
    pink) with the purple one selected, plus a monospace hex field "#7A5AF8".
  - A small read-only summary line in muted monospace: "6 vértices · área aprox. 2.4 km²".
Buttons at the bottom right: ghost "Descartar" and primary "Guardar zona".
```

---

## Si Stitch se queda corto

Stitch suele fallar en dos cosas de este proyecto:

1. **El mapa.** Casi nunca dibuja un mapa creíble; suele poner un rectángulo gris. No importa: el mapa real lo pinta Leaflet en tiempo de ejecución. De esa pantalla lo que necesito es **todo lo que rodea al mapa** (barra lateral, popup, leyenda, tabla). Si el mapa sale feo, ignóralo.
2. **La densidad.** La pantalla 3 tiene mucho. Si sale apretada o incompleta, pídesela por partes:
   - *"Only the left sidebar of the map screen, full height, with its three cards"*
   - *"Only the bottom table card of the map screen, full width"*
   - *"Only the Leaflet popup card, isolated on a neutral background"*

Con esas tres piezas yo armo la pantalla completa.
