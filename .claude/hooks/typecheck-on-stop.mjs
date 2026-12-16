// Stop: typecheck (con plantillas) si hay cambios sin commitear en src/ que aún no se verificaron.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
const salidaGit = git('diff', '--name-only', '-z', 'HEAD', '--', 'src') + git('ls-files', '--others', '--exclude-standard', '-z', '--', 'src');
const files = [...new Set(salidaGit.split('\0'))].filter((f) => /\.(ts|html)$/.test(f)).sort();
if (!files.length) process.exit(0);

const hash = createHash('sha1').update(git('rev-parse', 'HEAD'));
for (const f of files) hash.update(f).update(existsSync(join(root, f)) ? readFileSync(join(root, f)) : 'borrado');
const key = hash.digest('hex');
const cache = join(tmpdir(), `claude-typecheck-${createHash('sha1').update(root).digest('hex').slice(0, 12)}`);
// Mismo estado ya revisado (pasara o no): no se repite. También evita bucles.
if (existsSync(cache) && readFileSync(cache, 'utf8') === key) process.exit(0);

const run = (script, project) => spawnSync(process.execPath, [join(root, 'node_modules', script), '-p', project, '--noEmit', '--pretty', 'false'], { cwd: root, encoding: 'utf8' });
const resultados = [];
if (files.some((f) => !f.endsWith('.spec.ts'))) resultados.push(run('@angular/compiler-cli/bundles/src/bin/ngc.js', 'tsconfig.app.json'));
resultados.push(run('typescript/bin/tsc', 'tsconfig.spec.json'));

writeFileSync(cache, key);
const fallos = resultados.filter((r) => r.status !== 0);
if (fallos.length) {
    console.error('El typecheck falló:\n' + fallos.map((r) => (r.stdout || '') + (r.stderr || '')).join('\n').slice(0, 4000));
    process.exit(2);
}
