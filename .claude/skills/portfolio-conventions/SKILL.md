---
name: portfolio-conventions
description: Convenciones de devopsuniverse-portfolio (Astro estático, EN/ES, GitHub Pages, diseño "Prisma"). Úsala antes de tocar CSS, colores, tipografía, layout, rutas /en/ y /es/, los archivos de src/data/, los artículos de src/content/posts/, los componentes, o de agregar una integración de Astro. Responde dónde va una regla CSS, por qué un estilo "no se aplica", qué token usar, qué strings se traducen y qué información no se publica.
---

# Convenciones del portafolio

Sitio Astro estático, bilingüe EN/ES, en GitHub Pages. Sin framework UI, sin Tailwind y sin más
dependencias que Astro. **Astro `^7.3.2`, requiere Node ≥ 22.12** (`engines` y el workflow de
deploy van juntos: si cambias uno, cambia el otro).

**La web muestra, no vende.** El trabajo a la vista (laboratorios, charlas, artículos, open source)
es lo que convence. Consecuencias:

- No hay lista de servicios, ni "te ayudo a…", ni "¿tienes un proyecto?", ni formas de contratar.
- Cada trabajo se cuenta como un caso: qué problema había, qué se hizo, qué pasó y qué no resuelve,
  con una pieza de evidencia real a la vista (un registro, una política, un formulario, un PR).
- Los fallos también se cuentan.
- "Hablemos" existe y es fácil de encontrar, pero invita a conversar sobre lo que se vio.

**El protagonista es el blog, no David.** La marca es **DevOps Universe** (`siteConfig.name`): barra,
pie, pestañas, RSS e imagen para redes. El inicio dice de qué trata el blog, sin "Soy David…" ni
cargo. Quién lo escribe se cuenta solo en "Sobre mí" y "Hablemos".

**Hay artículos y laboratorios, no proyectos** (decisión de David). Un laboratorio es un entorno que se
arma para responder una pregunta y su página cuenta todo lo que se hizo. Un artículo enseña un tema o cuenta una
experiencia: no tiene que salir de un laboratorio, así que los textos generales del blog no dicen "lo que probé". No hay sección de proyectos: si un texto
menciona uno, enlaza a su repositorio de GitHub, solo si es público. Las contribuciones a código abierto
van en "Sobre mí", en una frase y sin enlaces a PRs.

**No todo es Kubernetes.** Es un tema más, junto a seguridad, nube, plataformas, automatización,
observabilidad y agentes de IA. No lo pongas en titulares generales.

## 1. Qué NO se publica

El repo es **público**: vale para el código, los datos y los commits, no solo para el sitio.

- Nada de historial laboral, CV, empleadores ni nombres de clientes. Quien lo quiera lo pide en
  "Hablemos". No vuelvas a crear una página de trayectoria.
- Nada interno de clientes: recursos, datos, capturas.
- Nada de placeholders (`[REPLACE]`), ejemplos de relleno ni artículos "próximamente".
- Un laboratorio se publica solo si se puede mostrar o verificar. Si el repo es privado, no lleva link ni aviso.
- Los resultados de laboratorio (`egressLab.ts`, artículos) salen de evidencia real. Si un dato
  viene de otra fuente que la captura, se dice.

## 2. Arquitectura de páginas

`src/pages/` solo tiene **wrappers de ~10 líneas**. El contenido vive en un componente por
página que recibe `lang`. **Nunca pongas markup ni estilos en `src/pages/`**: así EN y ES no
pueden divergir.

| Ruta | Componente |
|---|---|
| `/{lang}/` | `HomeSheet` (con `Scene` "universe", `Bento`, `PostList`, `ClosingCta`) |
| `/{lang}/blog/` | `NotesSheet` (con `PostList`) |
| `/{lang}/blog/<slug>/` | `ArticleSheet` (con `Prose`, y `EgressLab` si el artículo lleva `lab: egress`) |
| `/{lang}/talks/` | `TalksSheet` (con `TalksMap`) |
| `/{lang}/labs/` | `LabsSheet`, la lista (con `Scene` "layers", `TileArt`) |
| `/{lang}/labs/<slug>/` | `LabSheet` (con `CaseEvidence`, `LabMeta`, `Prose`) |
| `/{lang}/about/` | `AboutSheet` ("Sobre mí", con open source y certificaciones) |
| `/{lang}/topics/<id>/` | `TopicSheet` (con `Scene` "topic", `PostList`) |
| `/{lang}/contact/` | `ContactSheet` ("Hablemos") |
| `/og/<slug>-<lang>/` | `OgCard`, solo en `npm run dev` |
| `/{lang}/rss.xml`, `/sitemap.xml` | `src/data/feeds.ts` |

- Página nueva = dos wrappers + un componente + una entrada en `navItems` de `Base.astro` + su
  ruta en `sitemap()` de `feeds.ts`.
- Toda ruta lleva prefijo de idioma y termina en `/`: el cambio de idioma y el `hreflang`
  reemplazan `/{lang}/` en el pathname.
- Las URLs retiradas se redirigen en `astro.config.mjs` (`redirects`), no se dejan en 404.
- El menú no lleva "Inicio": para eso está el logo. "Artículos", el RSS del pie y `/blog/` en el
  sitemap aparecen solos cuando hay un artículo publicado. En `npm run dev` los borradores cuentan.
- Cada charla tiene como ancla su `slug` (`/talks/#<slug>`).
- `EgressLab` funciona sin JavaScript (radios + `:has()`). Mantenlo así.
- El mapa y la lista de charlas se enlazan por `data-country="<ISO alpha-2>"`; el script está en
  `TalksSheet`. Una charla ilumina solo su fila y su país; un país ilumina todas sus charlas.

## 3. CSS

| Lugar | Para qué |
|---|---|
| `<style is:global>` en `Base.astro` | tokens, base, barra, pie y primitivos compartidos |
| `<style>` del componente (scoped) | lo propio de ese componente |

Orden único: `@layer tokens, base, layout, components;`. El estilo scoped va **sin capa** y por
eso siempre gana. Consecuencias:

- **Cero `!important`.** Si una regla no se aplica, revisa el selector.
- Nada de `style=` inline para color o tipografía: rompe el cambio de tema.
- ¿Lo usan dos o más componentes? Va en `Base.astro`. ¿Uno solo? En su `<style>`.

## 4. Diseño "Prisma"

Oscuro por defecto, con tema claro disponible. El degradado magenta → turquesa es el
protagonista y por eso se **raciona**: la insignia del planeta, el botón principal de cada bloque y la
opción activa del laboratorio. Las escenas animadas son la excepción: usan
los colores del degradado en planetas y capas. Los títulos van en un solo color y el "Hablemos" de la barra lleva
borde simple. No lo uses de adorno en tarjetas, cierres, bordes o títulos.

Sin puntos medios ("A · B") en los textos visibles ni en los títulos de pestaña.

```
--bg --bg-2 --bg-3          fondo / tarjeta / realce
--text --text-2 --text-3    título / cuerpo / meta
--rule --rule-2             borde visible / divisor suave
--accent --accent-soft      turquesa: links, activo, "permitido"
--bad --bad-soft            magenta: "bloqueado"
--accent-ink                texto sobre el degradado (casi negro, en los dos temas)
--prism                     degradado de relleno
--halo-1 --halo-2           halo del fondo
--radius 20px  --gap        esquinas de tarjeta / separación entre secciones
```

Todo token de color existe en `:root` (claro) **y** en `html.dark`.

- La portada es el universo de temas, no los laboratorios: debajo, `Bento.astro` enlaza el último
  artículo, los laboratorios y las charlas en tarjetas de distinto tamaño. La evidencia de cada caso vive en Laboratorios y en los artículos.
- `Scene.astro` es el marco de las escenas (canvas 2D, sin librerías). `src/scripts/scene.ts` pone
  tamaño, paleta por tema y pausa; `universe.ts`, `topic.ts` y `layers.ts` dibujan. Se detienen fuera de
  pantalla, con el botón y con `prefers-reduced-motion`: mantén las tres.
- **En el universo nada se cruza**: todos los planetas giran a la misma velocidad, así su separación no
  cambia, y sus lugares en `planets.ts` se buscaron para que en una vuelta completa ningún planeta ni
  nombre toque a otro, a la galaxia o al texto. Si cambias un lugar, un nombre o un tamaño, mide una vuelta
  entera en varios anchos, en ES y EN.
- **El centro es el blog** (`galaxy.ts`): una galaxia que enlaza a Artículos, con una estrella por cada artículo,
  laboratorio y charla, del color de su primer tema. Todo lo que aparece en el universo significa algo.
- David descartó los planetas realistas y los mundos grandes con figuras geométricas: los planetas son pequeños y van en órbita.
- El último artículo es la tarjeta grande del bento; si hay más, van en la lista de abajo. Cada dibujo de
  `TileArt.astro` explica su publicación: una nueva lleva el suyo o va sin dibujo, nunca uno de adorno.
  En celular los laboratorios van sin dibujo y el resumen del artículo se corta en tres líneas: así la Bitácora no se hace eterna.
- Cada planeta es un enlace real (`<a>`) que `universe.ts` mueve sobre su dibujo: funciona con mouse,
  teclado, toque y sin JavaScript. Al apuntarlo, el universo se detiene.
- A los temas también se llega desde "Temas" en la barra (un `<details>`, funciona sin JavaScript), desde el
  menú del celular y desde cada artículo. Las tres listas salen de `topicIds`.
- Un tema nuevo necesita su entrada en `topics.ts` (nombre, frase y certificaciones), su planeta en
  `planets.ts`, su ícono en `TopicIcon.astro`, su figura en `scripts/figures/<id>.ts` y su id en `content.config.ts`. No agregues un tema sin contenido que mostrar.
- Los planetas viven solo en el inicio. La página de un tema muestra una **figura propia de ese tema**
  (muralla en capas, nube, plantilla, engranajes, panel, robot, velero). Cada figura se carga solo en su página, cabe
  en unas 11 unidades y se dibuja con `iso.ts` (bloques, cilindros, bases) y `flow.ts` (líneas, luz, sólidos); `sea.ts` es el
  mar de Kubernetes. Cada figura mezcla formas rectas y curvas: ni todo bloques ni todo ondas.
- Usa `clear()` para que nada quede detrás del texto: una estrella entre dos palabras parece un punto.
- Una sección a todo el ancho usa `100cqw` (el `body` es el contenedor), nunca `100vw`.
- El halo es un `background` del `body`. No lo pases a un elemento posicionado: así generó 260 px
  de scroll horizontal.
- Tipografía: **Sora** para todo; **JetBrains Mono** solo para código. Un único `<link>` a
  Google Fonts. No uses mono, mayúsculas ni tracking amplio para etiquetas. Space Grotesk se
  descartó por genérica.
- Primitivos: `.page-head`, `.lede`, `.card`, `.tags`/`.tag`, `.row-head`, `.btn-row`, `.btn`,
  `.btn-primary`, `.btn-small`.

## 5. Datos y traducción

**Cero strings visibles en `.astro`.** Los textos de interfaz van en `ui[lang]` (`site.ts`), con
`en` y `es` simétricos. Nombres propios, tags, eventos y certificaciones no se traducen.

**Las indicaciones de David no son texto del sitio.** Dicen qué debe lograr una sección, no cómo
escribirla: redacta para quien visita la página y no copies ni parafrasees el pedido.

- `site.ts`: `siteConfig` y `ui`.
- `credentials.ts`: certificaciones, visibles en "Sobre mí". No publiques totales ni años de
  experiencia.
- `labs.ts`: la ficha de cada laboratorio (título, resumen, fechas, temas). Su historia completa va en
  `src/content/labs/<slug>/{es,en}.md`: la pregunta, qué se armó, qué pasó, qué salió mal y qué no resuelve. Si tiene
  artículo, la página cuenta cómo se armó y enlaza al artículo para la explicación. `talk` y `post` lo enlazan con su charla y su
  artículo (este, solo si está publicado). `links` es para un repositorio público.
- `evidence.ts`: la evidencia de cada laboratorio, por `slug`, copiada de la fuente real.
- `talks.ts`: la página muestra **solo título, evento, lugar y tags**. No agregues descripciones.
  `date` solo ordena la lista y no se muestra.
- `topics.ts`: los siete temas. Artículos, laboratorios y charlas declaran los suyos en `topics`.
- `egressLab.ts`: veredictos reales del laboratorio.
- `worldMap.ts`: **generado**, no lo edites. Se regenera con `scripts/generate-world-map.mjs`; sus
  dependencias se instalan con `npm i --no-save world-atlas topojson-client d3-geo i18n-iso-countries`.

## 6. Artículos

Una carpeta por artículo y un archivo por idioma: `src/content/posts/<slug>/{es,en}.md`. El
frontmatter lo valida `src/content.config.ts`.

- `draft: true` lo muestra solo en `npm run dev`. Aun así, lo que subes a este repo es público.
- Escribe siempre los dos idiomas con el mismo `<slug>`.
- `art` es su dibujo de `TileArt.astro`, para la portada y la imagen de redes; `lab` es la figura interactiva del artículo.
- `validated` dice dónde y con qué versiones se probó. Si el artículo explica un tema y no probó nada, se omite.
- Estructura si cuenta una prueba: el problema, lo que se probó con su evidencia, lo que **no** resuelve y qué hacer.
  Si enseña un tema: qué es, para qué sirve, un ejemplo y cuándo no usarlo, con sus fuentes.
- Al publicar: actualiza `date`, quita `draft` en los dos archivos y crea su imagen para redes con
  `node scripts/og.mjs <slug>` (con `npm run dev` corriendo). Sin imagen propia, usa `og.png`.

## 7. Build y deploy

- `npm run dev | build | preview`. `site` y `base: "/"` no se cambian (dominio en `public/CNAME`).
- Push a `main` despliega con `npm ci`. Integraciones con `npx astro add`; dependencias nuevas,
  solo con el OK de David.
- El tema se aplica con un script `is:inline` en el `<head>` antes del primer paint.

## 8. Antes de dar por terminado un cambio visual

- Los dos temas y los dos idiomas.
- 375 px sin scroll horizontal: `document.documentElement.scrollWidth - clientWidth === 0`.
- `npm run build` limpio, y `dist/` sin `[REPLACE]` ni nombres de clientes.

## 9. Commits

Conventional commits con scope de área, en español: `feat(home):`, `fix(base):`, `docs(skill):`.
