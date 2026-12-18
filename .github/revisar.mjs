#!/usr/bin/env node
// Revisión de la vitrina: links rotos, SEO y datos estructurados.
//
//   node .github/revisar.mjs              revisa lo local (sin red)
//   node .github/revisar.mjs --externos   además pide por red cada link externo
//
// Node puro, sin dependencias. Vive en `.github/` a propósito: el paso
// `upload-pages-artifact` excluye esa carpeta, así que no se publica.
// Con expresiones regulares basta; si algún día hace falta un parser, la
// página ya creció más de lo que este repositorio quiere.
//
// Errores (exit 1): algo que rompe la página o la hace invisible.
// Avisos: algo que conviene saber pero no bloquea (y todo lo de la red, porque
// la red de CI es caprichosa y un 503 ajeno no debe frenar una publicación).

import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DOMINIO = 'https://bujiops.app/';
const EXTERNOS = process.argv.includes('--externos');
const EN_ACTIONS = !!process.env.GITHUB_ACTIONS;

const errores = [];
const avisos = [];
const error = (m) => { errores.push(m); console.log(EN_ACTIONS ? `::error::${m}` : `✗ ERROR: ${m}`); };
const aviso = (m) => { avisos.push(m); console.log(EN_ACTIONS ? `::warning::${m}` : `! AVISO: ${m}`); };

const leer = (f) => readFileSync(join(RAIZ, f), 'utf8');
const attr = (tag, nombre) => {
  const m = tag.match(new RegExp(`\\s${nombre}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i'));
  return m ? (m[2] ?? m[3]) : null;
};
const metas = (html) => [...html.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]);
const meta = (html, clave, valor) =>
  metas(html).find((t) => attr(t, clave)?.toLowerCase() === valor);
const contenido = (html, clave, valor) => {
  const t = meta(html, clave, valor);
  return t ? attr(t, 'content') : null;
};

// ── Archivos que tienen que existir ────────────────────────────────────────
for (const f of ['index.html', 'base.css', 'robots.txt', 'sitemap.xml', '404.html']) {
  if (!existsSync(join(RAIZ, f))) error(`Falta ${f} en la raíz del repositorio. Créalo: sin él la página no se publica bien o no se indexa.`);
}

const paginas = ['index.html', '404.html'].filter((f) => existsSync(join(RAIZ, f)));
const externos = new Map(); // url -> páginas donde aparece

for (const pagina of paginas) {
  const html = leer(pagina);
  // El JSON-LD no es HTML que enlazar: se quita antes de buscar referencias.
  const sinDatos = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<!--[\s\S]*?-->/g, '');

  // ── Referencias locales ──
  const refs = [];
  for (const tag of sinDatos.match(/<[a-z][^>]*>/gi) ?? []) {
    const nombre = tag.match(/^<([a-z0-9]+)/i)[1].toLowerCase();
    for (const a of ['src', 'href', 'srcset']) {
      const v = attr(tag, a);
      if (v == null) continue;
      const urls = a === 'srcset' ? v.split(',').map((x) => x.trim().split(/\s+/)[0]) : [v];
      for (const u of urls) refs.push({ nombre, a, u });
    }
  }
  const ids = new Set([...sinDatos.matchAll(/\sid\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]));

  for (const { nombre, a, u } of refs) {
    if (!u || u.startsWith('data:')) continue;
    if (/^https?:\/\//i.test(u)) {
      if (!externos.has(u)) externos.set(u, new Set());
      externos.get(u).add(pagina);
      continue;
    }
    if (/^(mailto:|tel:|javascript:)/i.test(u)) continue;
    if (u.startsWith('#')) {
      if (a === 'href' && u.length > 1 && !ids.has(u.slice(1)))
        error(`${pagina}: el ancla "${u}" no tiene ningún elemento con id="${u.slice(1)}". Agrega el id a la sección o corrige el link.`);
      continue;
    }
    const ruta = u.split(/[?#]/)[0];
    const archivo = ruta.startsWith('/') ? ruta.slice(1) : ruta;
    if (archivo === '') continue; // "/" = el inicio
    if (!existsSync(join(RAIZ, archivo)))
      error(`${pagina}: <${nombre} ${a}="${u}"> apunta a un archivo que no existe (${archivo}). Súbelo o corrige la ruta.`);
  }
}

// ── SEO de index.html ──────────────────────────────────────────────────────
let indexHtml = '';
if (existsSync(join(RAIZ, 'index.html'))) {
  indexHtml = leer('index.html');
  const h = indexHtml;
  const title = h.match(/<title>([\s\S]*?)<\/title>/i)?.[1].trim();
  const desc = contenido(h, 'name', 'description');
  const canonical = h.match(/<link\b[^>]*rel\s*=\s*["']canonical["'][^>]*>/i)?.[0];
  const canonicalUrl = canonical ? attr(canonical, 'href') : null;
  const ogUrl = contenido(h, 'property', 'og:url');
  const ogImg = contenido(h, 'property', 'og:image');
  const twImg = contenido(h, 'name', 'twitter:image');

  if (!title) error('index.html: falta <title>. Es lo primero que Google muestra de la página.');
  else if (title.length > 65) error(`index.html: el title mide ${title.length} caracteres (máximo 65); Google lo corta. Acórtalo.`);
  if (!desc) error('index.html: falta <meta name="description">. Sin ella Google inventa un extracto.');
  else if (desc.length > 160) error(`index.html: la description mide ${desc.length} caracteres (máximo 160); se corta en los resultados. Acórtala.`);
  if (!canonicalUrl) error('index.html: falta <link rel="canonical" href="https://bujiops.app/">. Evita que github.io compita con el dominio propio.');
  if (!ogUrl) error('index.html: falta <meta property="og:url">.');
  if (!ogImg) error('index.html: falta <meta property="og:image"> (la tarjeta de WhatsApp sale sin imagen).');
  const h1s = (h.match(/<h1[\s>]/gi) ?? []).length;
  if (h1s !== 1) error(`index.html: debe haber exactamente un <h1> y hay ${h1s}.`);

  for (const [nombre, v] of [['canonical', canonicalUrl], ['og:url', ogUrl], ['og:image', ogImg], ['twitter:image', twImg]]) {
    if (v && !v.startsWith(DOMINIO))
      error(`index.html: ${nombre} es "${v}" y debe empezar con ${DOMINIO} (dominio canónico, URL absoluta).`);
  }

  // ── robots.txt y sitemap ──
  if (existsSync(join(RAIZ, 'robots.txt'))) {
    const smRobots = leer('robots.txt').match(/^\s*Sitemap:\s*(\S+)/im)?.[1];
    if (!smRobots) error('robots.txt: falta la línea "Sitemap: https://bujiops.app/sitemap.xml".');
    else if (!smRobots.startsWith(DOMINIO)) error(`robots.txt: el Sitemap es "${smRobots}" y debe empezar con ${DOMINIO}.`);
  }
  if (existsSync(join(RAIZ, 'sitemap.xml'))) {
    const locs = [...leer('sitemap.xml').matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => m[1]);
    if (canonicalUrl && !locs.includes(canonicalUrl))
      error(`sitemap.xml: ninguna <loc> coincide con el canonical (${canonicalUrl}); encontré: ${locs.join(', ') || 'ninguna'}.`);
  }

  // ── JSON-LD ──
  const bloque = h.match(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/i)?.[1];
  if (!bloque) error('index.html: falta el bloque <script type="application/ld+json"> (datos estructurados).');
  else {
    let datos = null;
    try { datos = JSON.parse(bloque); }
    catch (e) { error(`index.html: el JSON-LD no es JSON válido (${e.message}). Revisa comas y comillas.`); }
    if (datos) {
      const nodos = datos['@graph'] ?? [datos];
      const ofertas = nodos.filter((n) => n['@type'] === 'SoftwareApplication').flatMap((n) => n.offers ?? []);
      if (!ofertas.length) error('index.html: el JSON-LD no trae offers en el SoftwareApplication.');
      else {
        const enJson = ofertas.map((o) => Number(o.price));
        const seccion = h.match(/<section\b[^>]*id="precios"[\s\S]*?<\/section>/i)?.[0] ?? '';
        const enHtml = [...seccion.matchAll(/class="precio"[^>]*>\s*\$([\d,]+)/gi)].map((m) => Number(m[1].replace(/,/g, '')));
        if (!enHtml.length) error('index.html: no encontré los .precio de la sección #precios para compararlos con el JSON-LD.');
        else if (JSON.stringify(enJson) !== JSON.stringify(enHtml))
          error(`index.html: los precios del JSON-LD (${enJson.join(', ')}) no coinciden con los de la sección de precios (${enHtml.join(', ')}). Cámbialos juntos.`);
      }
    }
  }

  if (/wa\.me\/5210000000000/.test(h) || (existsSync(join(RAIZ, '404.html')) && /wa\.me\/5210000000000/.test(leer('404.html'))))
    aviso('La página tiene el WhatsApp de ejemplo (wa.me/5210000000000). Nadie va a poder escribir.');
}

// ── Links externos (sólo con --externos) ───────────────────────────────────
let revisados = 0;
if (EXTERNOS) {
  const saltar = (u) => /^https?:\/\/wa\.me\//i.test(u);
  const pedir = async (url, method) => {
    const c = new AbortController();
    const t = setTimeout(() => c.abort(), 15000);
    try { return await fetch(url, { method, redirect: 'follow', signal: c.signal, headers: { 'user-agent': 'bujiops-revisar/1.0' } }); }
    finally { clearTimeout(t); }
  };
  for (const [url, donde] of externos) {
    if (saltar(url)) continue;
    revisados++;
    try {
      let r = await pedir(url, 'HEAD');
      if (!r.ok) r = await pedir(url, 'GET');
      if (!r.ok) aviso(`Link externo con respuesta ${r.status}: ${url} (en ${[...donde].join(', ')}). Puede ser pasajero; ábrelo a mano.`);
    } catch (e) {
      aviso(`Link externo sin respuesta: ${url} (en ${[...donde].join(', ')}): ${e.cause?.code ?? e.name}. Puede ser la red; ábrelo a mano.`);
    }
  }
}

// ── Resumen ────────────────────────────────────────────────────────────────
console.log('\n── Resumen ──');
console.log(`Páginas revisadas: ${paginas.join(', ') || 'ninguna'}`);
console.log(EXTERNOS ? `Links externos pedidos por red: ${revisados} (wa.me y mailto se saltan)` : 'Links externos: no se pidieron (usa --externos)');
console.log(`Errores: ${errores.length} · Avisos: ${avisos.length}`);
console.log(errores.length ? 'RESULTADO: falla. Arregla los errores de arriba.' : 'RESULTADO: bien.');
process.exit(errores.length ? 1 : 0);
