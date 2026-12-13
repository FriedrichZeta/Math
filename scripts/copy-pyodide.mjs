// Copies the Pyodide runtime (Python compiled to WebAssembly) from node_modules into
// public/pyodide/, so the site serves Python itself instead of relying on a CDN.
// Runs automatically before `npm run dev` and `npm run build`.
import { copyFile, mkdir, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'node_modules', 'pyodide');
const target = join(root, 'public', 'pyodide');
const files = ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'];

await mkdir(target, { recursive: true });
for (const file of files) {
  const from = join(source, file);
  const to = join(target, file);
  const [a, b] = await Promise.all([stat(from), stat(to).catch(() => null)]);
  if (b && b.size === a.size && b.mtimeMs >= a.mtimeMs) continue; // already up to date
  await copyFile(from, to);
}
console.log(`Pyodide ready in public/pyodide (${files.length} files).`);
