// PostToolUse: recuerda los archivos que deben cambiar juntos (reglas del CLAUDE.md).
import { readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';

const input = JSON.parse(readFileSync(0, 'utf8'));
const target = input.tool_input?.file_path;
if (!target) process.exit(0);

const root = process.env.CLAUDE_PROJECT_DIR || input.cwd;
const rel = relative(root, resolve(root, target)).replace(/\\/g, '/');

const avisos = {
    'src/app/core/firebase.config.ts': 'debe coincidir con public/firebase-messaging-sw.js.',
    'public/firebase-messaging-sw.js': 'la configuración debe coincidir con src/app/core/firebase.config.ts, y las rutas con resolveNotificationRoute() de src/app/api/notifications-api.service.ts.',
    'src/app/api/notifications-api.service.ts': 'si cambió resolveNotificationRoute(), alinea las rutas de public/firebase-messaging-sw.js.',
    'src/app.routes.server.ts': 'si cambió la lista de rutas prerenderizadas, actualiza el script no-prerender de src/index.html.',
    'src/main.ts': 'no quites revealApp: sin él las rutas no prerenderizadas quedan en blanco.',
    'src/app.routes.ts': 'si es una pantalla del panel, revisa menú y visibilidad por rol en layout/component/app.menu.ts.'
};
if (Object.hasOwn(avisos, rel)) {
    console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: `${rel}: ${avisos[rel]}` } }));
}
