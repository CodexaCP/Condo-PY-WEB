// PreToolUse: bloquea ediciones en archivos generados o administrados por herramientas.
import { readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';

const input = JSON.parse(readFileSync(0, 'utf8'));
const target = input.tool_input?.file_path || input.tool_input?.notebook_path;
if (!target) process.exit(0);

const root = process.env.CLAUDE_PROJECT_DIR || input.cwd;
const rel = relative(root, resolve(root, target)).replace(/\\/g, '/').toLowerCase();

const reglas = [
    [/^(dist|\.angular|node_modules)\//, 'está en una carpeta generada; edita el código fuente.'],
    [/^package-lock\.json$/, 'lo administra npm; usa `npm install`.'],
    [/^src\/assets\/config\.json$/, 'no se publica; la configuración local va en public/assets/config.json.']
];
const regla = reglas.find(([re]) => re.test(rel));
if (regla) {
    console.error(`Edición bloqueada: ${rel} ${regla[1]}`);
    process.exit(2);
}
