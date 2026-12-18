---
name: seo-vitrina
description: Revisar SEO, links rotos y la tarjeta de WhatsApp de la vitrina pública (bujiops.app). Usar ANTES de publicar cualquier cambio a index.html, 404.html o base.css, y cuando pidan revisar SEO, links rotos, la vista previa de WhatsApp o "por qué no salgo en Google".
---

# SEO y links de la vitrina

La página es estática y vive en **https://bujiops.app/** (GitHub Pages; el
`github.io` redirige con 301). No hay build: lo que está en el repo es lo que se
sirve, así que toda revisión es sobre esos archivos.

## 1. Correr la revisión

```bash
node .github/revisar.mjs              # local, sin red
node .github/revisar.mjs --externos   # además pide por red los links externos
```

Node puro, sin dependencias. Sale con código 1 si hay errores. El mismo comando
corre en `.github/workflows/publicar.yml` antes de publicar.

## 2. Qué revisa solo

- Imágenes, CSS y archivos locales referenciados en `index.html` y `404.html`
  que no existen; anclas `#x` sin id.
- Title (≤65), description (≤160), canonical, `og:url`, `og:image`, un solo h1.
- Que canonical, `og:url`, `og:image`, `twitter:image` y el `Sitemap:` de
  `robots.txt` empiecen con `https://bujiops.app/`.
- Que existan `robots.txt`, `sitemap.xml` y `404.html`, y que el sitemap
  coincida con el canonical.
- Que el JSON-LD parsee y sus precios coincidan con los de la sección `#precios`.
- Aviso (no bloquea): links externos caídos y el WhatsApp de ejemplo
  `wa.me/5210000000000`.

## 3. Qué hay que revisar a mano

- **La tarjeta de WhatsApp sigue cargando**: pega el link en un chat y mira que
  salgan imagen, título y descripción. WhatsApp cachea; si cambiaste la imagen,
  prueba con `https://bujiops.app/?v=2`.
- **Title y description dicen la verdad del producto hoy**, no lo que sale en el
  roadmap. Verifícalo contra el producto, no de memoria.
- **Los precios del JSON-LD se cambian junto con los de la página.** El script
  avisa si no coinciden, pero no sabe si los dos están bien.
- **`404.html` usa rutas absolutas** (`/base.css`, `/`): GitHub Pages lo sirve
  desde cualquier ruta, y una relativa dejaría la página sin estilos.
- Abrir la página en el teléfono, sin scroll: ¿se entiende qué es en diez
  segundos?

## 4. Reglas fijas

- Dominio canónico: `https://bujiops.app/` (con `https` y barra final), en todas
  partes.
- `og:image` es **JPEG** (no WebP) y **URL absoluta**: WhatsApp no resuelve
  rutas relativas ni decodifica WebP de forma confiable.
- `description` ≤160 caracteres; `title` ≤65.
- **Un solo `<h1>`.**
- La página sigue **sin JavaScript**: el bloque JSON-LD es dato, no código.
- No inventar reseñas, `aggregateRating` ni nada que la página no diga.

## 5. Lo que NO está hecho todavía

- **No hay Search Console ni analítica.** No se puede saber si Google indexó la
  página, con qué búsquedas llega la gente ni cuántos hacen clic. Hasta que se
  den de alta (verificar el dominio en Search Console y enviar el sitemap), todo
  lo de SEO es hipótesis sin medir: no prometas resultados.
- El script no mide posiciones, velocidad ni accesibilidad; para eso están los
  presupuestos de peso y axe del README.
