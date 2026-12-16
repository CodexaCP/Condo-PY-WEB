// PostToolUse: aplica Prettier solo a archivos nuevos o que ya cumplían el formato en HEAD.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, relative, resolve } from 'node:path';

const input = JSON.parse(readFileSync(0, 'utf8'));
const target = input.tool_input?.file_path;
if (!target) process.exit(0);

const root = process.env.CLAUDE_PROJECT_DIR || input.cwd;
const file = resolve(root, target);
const rel = relative(root, file).replace(/\\/g, '/');
if (!/^src\/.*\.(ts|html)$/.test(rel) || !existsSync(file)) process.exit(0);

try {
    const prettier = createRequire(join(root, 'package.json'))('prettier');
    const info = await prettier.getFileInfo(file, { ignorePath: join(root, '.prettierignore') });
    if (info.ignored) process.exit(0);

    const config = await prettier.resolveConfig(file, { editorconfig: true });
    const options = { ...config, filepath: file, endOfLine: 'auto' };

    let original = null; // null = archivo nuevo
    try {
        original = execFileSync('git', ['show', `HEAD:${rel}`], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 20 * 1024 * 1024 });
    } catch {}
    if (original !== null && !(await prettier.check(original, options))) process.exit(0);

    const actual = readFileSync(file, 'utf8');
    const salida = await prettier.format(actual, options);
    if (salida !== actual) {
        writeFileSync(file, salida);
        console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: `Prettier reformateó ${rel}.` } }));
    }
} catch (e) {
    console.error(`Prettier no pudo procesar ${rel}: ${e.message}`.slice(0, 1500));
    process.exit(2);
}
