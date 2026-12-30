---
name: portfolio-conventions
description: Convenciones de devopsuniverse-portfolio (Astro estático, EN/ES, GitHub Pages, diseño "Prisma"). Úsala antes de tocar CSS, colores, tipografía, layout, rutas /en/ y /es/, los archivos de src/data/, los artículos de src/content/posts/, los componentes, o de agregar una integración de Astro. Responde dónde va una regla CSS, por qué un estilo "no se aplica", qué token usar, qué strings se traducen y qué información no se publica.
---

# Convenciones del portafolio

Sitio Astro estático, bilingüe EN/ES, en GitHub Pages. Sin framework UI, sin Tailwind y sin más
dependencias que Astro. **Astro `^7.3.2`, requiere Node ≥ 22.12** (`engines` y el workflow de
deploy van juntos: si cambias uno, cambia el otro).

Objetivo de la página: conseguir clientes y trabajo remoto. Los artículos son el gancho y
"Hablemos" es la acción principal.

## 1. Qué NO se publica

El repo es **público**: vale para el código, los datos y los commits, no solo para el sitio.

- Nada de historial laboral, CV, empleadores ni nombres de clientes. Quien lo quiera lo pide en
  "Hablemos". No vuelvas a crear una página de trayectoria.
- Nada interno de clientes: recursos, datos, capturas.
- Nada de placeholders (`[REPLACE]`), proyectos de ejemplo ni artículos "próximamente".
- Un proyecto se publica solo si se puede mostrar o verificar. Si el repo es privado, no lleva link.
- Los resultados de laboratorio (`egressLab.ts`, artículos) salen de evidencia real. Si un dato
  viene de otra fuente que la captura, se dice.

## 2. Arquitectura de páginas

`src/pages/` solo tiene **wrappers de ~10 líneas**. El contenido vive en un componente por
página que recibe `lang`. **Nunca pongas markup ni estilos en `src/pages/`**: así EN y ES no
pueden divergir.

| Ruta | Componente |
|---|---|
| `/{lang}/` | `HomeSheet` (con `EgressLab`, `PostList`, `ClosingCta`) |
| `/{lang}/blog/` | `NotesSheet` (con `PostList`) |
| `/{lang}/blog/<slug>/` | `ArticleSheet` |
| `/{lang}/talks/` | `TalksSheet` (con `TalksMap`) |
| `/{lang}/portfolio/` | `WorkSheet` |
| `/{lang}/contact/` | `ContactSheet` ("Hablemos") |
| `/{lang}/rss.xml`, `/sitemap.xml` | `src/data/feeds.ts` |

- Página nueva = dos wrappers + un componente + una entrada en `navItems` de `Base.astro` + su
  ruta en `sitemap()` de `feeds.ts`.
- Toda ruta lleva prefijo de idioma y termina en `/`: el cambio de idioma y el `hreflang`
  reemplazan `/{lang}/` en el pathname.
- Las URLs retiradas se redirigen en `astro.config.mjs` (`redirects`), no se dejan en 404.
- `EgressLab` funciona sin JavaScript (radios + `:has()`). Mantenlo así.
- El mapa y la lista de charlas se enlazan por `data-country="<ISO alpha-2>"`; el script está en
  `TalksSheet`.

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
protagonista y por eso se **raciona**: una palabra del título, el botón principal, la insignia
"DA" y la opción activa del laboratorio. No lo uses de adorno en tarjetas, bordes o títulos.

```
--bg --bg-2 --bg-3          fondo / tarjeta / realce
--text --text-2 --text-3    título / cuerpo / meta
--rule --rule-2             borde visible / divisor suave
--accent --accent-soft      turquesa: links, activo, "permitido"
--bad --bad-soft            magenta: "bloqueado"
--accent-ink                texto sobre el degradado (casi negro, en los dos temas)
--prism / --prism-text      degradado de relleno / de texto (más oscuro en claro)
--halo-1 --halo-2           halo del fondo
--radius 20px  --gap        esquinas de tarjeta / separación entre secciones
```

Todo token de color existe en `:root` (claro) **y** en `html.dark`.

- El halo es un `background` del `body`. No lo pases a un elemento posicionado: así generó 260 px
  de scroll horizontal.
- Tipografía: **Sora** para todo; **JetBrains Mono** solo para código. Un único `<link>` a
  Google Fonts. No uses mono, mayúsculas ni tracking amplio para etiquetas. Space Grotesk se
  descartó por genérica.
- Primitivos: `.page-head`, `.lede`, `.prism`, `.card`, `.tags`/`.tag`, `.btn-row`, `.btn`,
  `.btn-primary`, `.btn-small`.

## 5. Datos y traducción

**Cero strings visibles en `.astro`.** Los textos de interfaz van en `ui[lang]` (`site.ts`), con
`en` y `es` simétricos. Nombres propios, tags, eventos y certificaciones no se traducen.

- `site.ts`: `siteConfig` y `ui`.
- `credentials.ts`: certificaciones. El total del home se calcula de la lista.
- `projects.ts`: `kind` es `lab | demo | oss`. Sin `links`, muestra el aviso de repo privado.
- `talks.ts`: la página muestra **solo título, evento, lugar y tags**. No agregues descripciones.
  `date` solo ordena la lista y no se muestra.
- `egressLab.ts`: veredictos reales del laboratorio.
- `worldMap.ts`: **generado**, no lo edites. Se regenera con `scripts/generate-world-map.mjs`; sus
  dependencias se instalan con `npm i --no-save world-atlas topojson-client d3-geo i18n-iso-countries`.

## 6. Artículos

Una carpeta por artículo y un archivo por idioma: `src/content/posts/<slug>/{es,en}.md`. El
frontmatter lo valida `src/content.config.ts`.

- `draft: true` lo muestra solo en `npm run dev`. Aun así, lo que subes a este repo es público.
- Escribe siempre los dos idiomas con el mismo `<slug>`.
- `validated` dice dónde y con qué versiones se probó.
- Estructura: el problema, lo que se probó con su evidencia, lo que **no** resuelve y qué hacer.
- Al publicar: actualiza `date` y quita `draft` en los dos archivos.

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
