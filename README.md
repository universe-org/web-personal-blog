# devopsuniverse.cloud

DevOps Universe, el blog de David Aguirre: artículos, laboratorios y charlas de seguridad, nube y
plataformas. Estático, en español e inglés, hecho con [Astro](https://astro.build).

## Desarrollo

Requiere Node 22.12 o superior.

```bash
npm ci
npm run dev      # http://localhost:4321, incluye borradores
npm run build    # genera dist/, sin borradores
npm run preview
```

## Dónde está cada cosa

| Quiero cambiar | Archivo |
|---|---|
| Textos de interfaz (EN/ES), email y redes | `src/data/site.ts` |
| Charlas | `src/data/talks.ts` |
| Laboratorios | `src/data/labs.ts` y `src/content/labs/<slug>/{es,en}.md` |
| Evidencia de cada laboratorio | `src/data/evidence.ts` |
| Certificaciones y open source | `src/data/credentials.ts` |
| Un artículo | `src/content/posts/<slug>/{es,en}.md` |
| Imagen de un artículo para redes | `node scripts/og.mjs <slug>`, con `npm run dev` corriendo |
| Colores, tipografía, barra y pie | `src/layouts/Base.astro` |

Las reglas de diseño y de contenido están en
[`.claude/skills/portfolio-conventions/SKILL.md`](.claude/skills/portfolio-conventions/SKILL.md).

## Despliegue

Un push a `main` compila y publica en GitHub Pages (`.github/workflows/deploy.yml`). El dominio
`www.devopsuniverse.cloud` está en `public/CNAME`.
