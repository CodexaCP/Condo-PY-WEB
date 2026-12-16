# Condo-PY-WEB (panel web de Expenses)

## Codebase Memory (obligatorio)

Antes de leer código usá Codebase Memory: `get_architecture` → `search_graph` → `trace_path` → `query_graph` → `get_code_snippet`.
Leé archivos solo si falta la información o las herramientas no están. Nunca escanees el repo ni leas directorios recursivamente.
Para modificar: ubicá los afectados con `trace_path`, leé solo esos y cambiá lo mínimo. Preferí `search_graph`/`query_graph` a grep.

## Stack

Angular 21 (standalone, **zoneless**, `outputMode: static` con prerender), TypeScript 5.9 strict, PrimeNG 21 (Aura), Tailwind 4,
base plantilla Sakai. Firebase, chart.js 4.4.2 (fija), pdfjs-dist, xlsx. Jasmine + Karma.

## Comandos

- Instalar `npm install` · Dev `npm start` (:4200) · Build `npm run build` → `dist/sakai-ng/`
- Typecheck: `npx tsc --noEmit -p tsconfig.app.json` (specs: `-p tsconfig.spec.json`)
- Test: `npm test -- --watch=false --browsers=ChromeHeadless`
- Lint: **no hay** (`eslint.config.js` no funciona con ESLint 9).
- Formato: `npx prettier --write <archivos>`. No usar `npm run format`: reescribe todo el repo.

## Entorno

- La URL de la API sale de `public/assets/config.json` (ignorado; copiar de `config.json.example`).
- **Sin ese archivo el dev local usa la API de producción.** `src/assets/config.json` no se publica.
- Túneles (ngrok, devtunnels): agregar el host en `allowedHosts` de `angular.json`.

## Estructura (lo no obvio)

- Arranque en `src/` (`app.config.ts`, `app.routes.ts`, `app.routes.server.ts`), no en `src/app/`.
- `src/app/pages/condo/` panel; `landing/`, `demo/`, `verify/`, `auth/` son públicas.
- `pages/{crud,uikit,dashboard,documentation,empty,service}` y `pages.routes.ts` son restos de la plantilla.
- `promo-2027/` (tiene su CLAUDE.md) y `marketing/` no son parte de la app.

## Reglas propias
- UI, estilos, zoneless y prerender: `../.claude/rules/web-ui.md`. Consumo de API: `../.claude/rules/clientes-api.md`.
- `core/firebase.config.ts` y `public/firebase-messaging-sw.js` deben coincidir.
- `angular.json` figura en `.gitignore` pero **está versionado**.
- `.gitmodules` declara `src/assets` como submódulo, pero son archivos normales: no ejecutar comandos de submódulo.
- No editar `dist/`, `.angular/`, `node_modules/`. Commits sin `Co-Authored-By`.
