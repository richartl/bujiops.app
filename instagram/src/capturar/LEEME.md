# De dónde salen las capturas de `capturas/`

Son la app real corriendo sin backend, con datos inventados (nunca de un
taller real). Se regeneran desde el repositorio del producto:

```bash
# Recepción (motos, celulares y bicis)
cd bujia-platform/frontend && npm ci && npx vite --port 5199
S=/ruta/de/salida node recepcion.cjs motos      # escribe en $S/cap/
S=/ruta/de/salida node recepcion.cjs celulares

# Seguimiento del cliente
cd bujia-platform/tracking-public && npm ci && npm run build:css && npx tsx __giros.mts
S=/ruta/de/salida node seguimiento.cjs
```

Los datos viven en `frontend/e2e/harness/vitrina-recepcion-giros.data.ts` y
en `tracking-public/__giros.mts`.
