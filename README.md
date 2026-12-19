# La página pública de BujiOps

**BujiOps** es el sistema donde un taller controla sus órdenes y reparaciones: motos, bicicletas, máquinas de
coser, instrumentos musicales, carpintería, celulares y cómputo.

Este repositorio es sólo la página que explica el producto. Una sola página
estática: `index.html`, `base.css` y las imágenes. Sin build, sin dependencias,
sin JavaScript (el bloque JSON-LD del `<head>` son datos para buscadores, no
código que se ejecute). Se publica en GitHub Pages, en **https://bujiops.app/**.

Para verla en local basta un servidor estático — `file://` no la sirve igual:

```bash
python3 -m http.server 4500
# → http://localhost:4500
```

## Cómo se publica

Cualquier push a `main`. **La primera vez hay que prender Pages a mano**:
*Settings → Pages → Build and deployment → Source:* **GitHub Actions** (no
"Deploy from a branch": el workflow sube un artefacto). Automatizarlo no se
puede — el token de Actions no tiene permiso para crear el sitio— y mientras no
esté prendido el workflow falla con *"Get Pages site failed"*, que no dice que
Pages esté apagado.

Ya prendido, antes de subir corre `node .github/revisar.mjs` (con `--externos`
también pide por red los links de afuera). Atrapa que falte **una imagen que el
HTML referencia** —deja un hueco blanco que nadie nota hasta que lo ve un
prospecto—, anclas rotas, SEO faltante o fuera de límites, un JSON-LD con precios
distintos a los de la página, y avisa si el WhatsApp sigue siendo el de ejemplo.
El workflow lo corre solo. La skill `seo-vitrina`
(`.claude/skills/seo-vitrina/SKILL.md`) dice qué más revisar a mano.

## La tarjeta de WhatsApp

`img/og.jpg` es lo que se ve al pegar el link en WhatsApp, y se arma con la
misma captura del tablero que usa la página (`og.mjs` en el repositorio del
producto). Dos cosas que no son obvias:

- **`og:image` tiene que ser URL absoluta.** WhatsApp no resuelve rutas
  relativas. El dominio ya es el propio, `https://bujiops.app/`; si vuelve a
  cambiar, se cambia a mano en `index.html` (`og:image`, `og:url`, canonical,
  JSON-LD), en `sitemap.xml` y en `robots.txt`.
- **Va en JPEG, no en WebP.** El previsualizador de WhatsApp no decodifica WebP
  de forma confiable, y una tarjeta que no carga es peor que no tenerla.

## Cómo se contacta

WhatsApp `52 5618622447` y correo `bujiopsapp@gmail.com`. El número está en cuatro
lugares: tres en `index.html` (el botón del héroe, el del cierre y el pie)
y uno en `404.html`; si cambia, se cambian todos.

**Ojo con el formato del link de WhatsApp.** Para México se usa `wa.me/52` + los
diez dígitos. El prefijo `1` que se usaba antes (`521…`) ya no hace falta en la
mayoría de los números; si alguno no abre la conversación, se prueba con él.

## Por qué está hecha así

- **Todas las pantallas son capturas del producto corriendo**, no maquetas. Se
  generan montando los componentes reales del producto; el detalle del método vive
  en el repositorio del producto. Una maqueta enseña lo que el diseñador quiso,
  no lo que el producto hace.
- **Los nombres, folios y montos son inventados.** Nunca datos de un taller real
  en material público.
- **El botón principal es "Crea tu taller gratis"**
  (→ `front.bujiops.app/registro`): el registro propio ya está abierto. WhatsApp
  queda como acción secundaria ("O escríbenos por WhatsApp"), por donde se
  resuelven dudas. En 390 px el botón se repite en una barra fija que aparece
  al bajar (CSS puro, `animation-timeline`; sin soporte queda visible siempre).
  La página no promete pago con tarjeta ni dice cómo se cobra.
- **Sin tipografía web.** El link llega por WhatsApp con datos móviles: una
  familia descargada cuesta entre 40 y 90 KB y un salto de texto al cargar,
  justo en los segundos que deciden si la persona se queda. La pila del sistema
  cuesta 0 KB.
- **El mensaje (refresh 2026-12): tiempo.** La página promete lo que el dueño
  deja de escribir, de sumar y de contestar, en cuatro temas y en este orden:
  **Recibir** (cuatro pasos desde el celular), **Tu lista de precios**
  (servicios y refacciones con el precio puesto), **Abonos** (cada abono con su
  fecha; el saldo se calcula solo) y **Seguimiento** (la página del cliente, sin
  app ni contraseña). Después «Empiezas hoy» (tres pasos), **«Y además»** (tablero,
  registro previo del cliente, página propia del taller, quién te debe, cuentas
  del mes, desempeño y nómina: título y una línea, sin captura salvo el tablero),
  los giros, los precios y ocho preguntas. No se dice el tamaño del taller, ni
  cifras de ahorro, ni que el sistema mande WhatsApp o cobre solo. Todo lo que
  se afirma sale del brief aprobado; si se añade algo, se verifica contra el
  producto.
- **Imágenes WebP**, `loading="lazy"` y bandas lejanas con
  `content-visibility:auto`. Medido el 2026-12-19 con Chromium: a 390 px la
  página **carga con ~253 KB** (HTML + CSS + las dos pantallas del héroe, el
  historial y las del primer bloque); recorrerla entera son **~560 KB** a 390 y
  **~635 KB** a 1280, que sólo se pagan si alguien se queda a verla toda.
  Las capturas del seguimiento del cliente (`tel-identidad`, `tel-historial`,
  `tel-refacciones`, `tel-cuenta`) están reducidas a 600 px de ancho (bajaron de
  ~120 KB a ~35 KB cada una): se pintan a ~190–290 px, así que 600 cubre la
  pantalla de 2x sin pagar de más. **Ninguna imagen se repite** en la página.
  **Advertencia de los `--ih`:** `contain-intrinsic-size` mide la caja de
  contenido, sin el relleno de la banda; los `--ih` de `base.css` (por banda y
  por ancho, a 390 y a 1280) están medidos así y mantienen bien puestas las
  anclas `#precios`, `#funciones`, `#preguntas` y `#ademas` (medido: a menos de
  1 px en ambos anchos). **Si cambia el contenido o la altura de una banda —un
  texto, una captura, una pregunta—, hay que volver a medirlos** (se nota
  porque el menú aterriza corrido). Entre 861 y 1100 px la banda de precios
  cambia de altura y el `--ih` de escritorio queda aproximado.
- **De dónde salen las capturas.** Las del seguimiento del cliente, el tablero y
  los rubros (de siempre) salen del producto corriendo. Las nuevas del refresh
  de 2026-12 —la recepción en cuatro pasos (`recepcion-1-cliente`,
  `recepcion-2-hoja-servicios`, `recepcion-3-orden`, `recepcion-4-fotos`) y el
  catálogo de refacciones (`cat-refacciones-tel`)— salen de los bancos
  `frontend/e2e/harness/vitrina-recepcion` y `vitrina-catalogo` del repositorio
  `bujia-platform`, con datos inventados de «Taller Santa Cecilia». Se enmarcan
  (teléfono o ventana) y se recortan con el propio marco, nunca se editan ni se
  dibuja encima. Las capturas de la página propia del taller, el registro del
  cliente, la cobranza, el desempeño del equipo, las finanzas y la nómina
  salieron de la página: «Y además» las describe sólo con texto.
- **Dos teléfonos lado a lado.** En el héroe, «El tuyo» (recepción) y «El de tu
  cliente» (identidad + historial apilados): el segundo es 1.2 veces más ancho
  porque su pila es más baja, y así los dos marcos miden lo mismo sin recortar ni
  rellenar. En los bloques, las tiras de dos teléfonos se deslizan en 390 px y
  llevan `tabindex="0"` y `role="region"` (**axe lo exige**: sin eso salta
  `scrollable-region-focusable`); en escritorio no se desplazan, así que ahí son
  un punto de foco de más que no se pudo quitar sin JavaScript.
- **La paleta y los contrastes son los del producto.** Quien entra por aquí tiene que
  aterrizar en el producto sin sentir que cambió de empresa. El mínimo del texto
  secundario **cambia con la superficie**: en fondo claro es `slate-500`, sobre
  `slate-900/950` es `slate-400`. El par se invierte y usar el mismo en las dos
  reprueba en una — ya pasó una vez aquí.
- **Las bandas alternan de tono** y nunca se repite uno dos veces seguidas
  (blanco y papel cuentan como el mismo): héroe claro → oscuro → papel →
  oscuro → papel → oscuro → papel → oscuro → blanco → oscuro. La primera
  versión era blanca de arriba abajo y por eso se veía sosa. La ventana del
  tablero del héroe se monta sobre la primera banda oscura.
- **Las capturas van dentro de un marco** (ventana o teléfono), recortadas por
  el propio marco, sin desvanecidos que las nublen. Así dejan de leerse como
  una imagen pegada y se leen como una pantalla. Es el recurso más barato y el
  de más efecto de todos los que usa este mercado.
- **Los precios salen del catálogo del producto**, no de la nada. Si cambian
  allá, cambian aquí.

## Antes de dar por buena una versión

```
node .github/revisar.mjs --externos         sin errores (skill `seo-vitrina`)
axe (wcag2a, wcag2aa, wcag21aa, wcag22aa)   sin faltas, en 1280 y en 390
desbordamiento horizontal                    ninguno
ninguna imagen en blanco                     ni una
peso al cargar en móvil                      ~253 KB hoy (tope 385); que no suba sin motivo
página entera                                ≤1.2 MB en 390 y en 1280
```

Y la prueba que decide: **abre la página en el teléfono y no hagas scroll**. Si
un tallerista que no te conoce no entiende qué es y qué gana en diez segundos,
sobra texto o falta imagen.

## Una advertencia para quien edite el texto

La página **afirma cosas sobre el producto**: que sirve para tal rubro, que el
cliente ve su saldo, que los estados los configura el taller. Cada afirmación
tiene que ser verdad **hoy**, no en el roadmap.

Vivir en un repositorio aparte hace fácil olvidarlo: aquí no está el código que
lo respalda. **Antes de publicar un cambio de copy, verifica la afirmación
contra el producto**, no contra lo que recuerdas. Un prospecto que se registra
por algo que no existe se va a la semana, y ésa es la baja más cara porque ya se
pagó por conseguirla.
