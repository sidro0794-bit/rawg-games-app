#!/usr/bin/env node
// Auditoría propia antes de subir a GitHub o fusionar a main (Tarea de Seguridad 3).
//
// Comprueba, SIN imprimir nunca la clave:
//   1. Que .env no está versionado y que .gitignore lo bloquea.
//   2. Que el valor real de RAWG_API_KEY (de .env o del entorno) no aparece en
//      ningún fichero versionado ni en dist/ (el bundle del navegador).
//   3. Que ningún fichero versionado contiene "RAWG_API_KEY=<algo>" ni "VITE_RAWG".
//   4. Que el código de src/ y api/ no usa métodos que insertan HTML.
//
// Uso: npm run audit:secrets   (sale con código 1 si encuentra algo)
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.cwd();
const findings = [];
const notes = [];

const fail = (message) => findings.push(message);

// --- Ficheros versionados (o que se van a versionar) ---
function trackedFiles() {
  const out = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' });
  return out.split('\n').filter(Boolean);
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const read = (file) => {
  try {
    return readFileSync(join(root, file), 'utf8');
  } catch {
    return '';
  }
};

const files = trackedFiles();
const distFiles = existsSync(join(root, 'dist')) ? walk(join(root, 'dist')).map((f) => relative(root, f)) : [];

// 1. .env fuera de git
if (files.some((f) => f === '.env' || /^\.env\.(?!example$)/.test(f))) {
  fail('Hay un fichero .env versionado o pendiente de añadir a git.');
}
try {
  execFileSync('git', ['check-ignore', '-q', '.env']);
} catch {
  fail('.gitignore no ignora .env.');
}

// 2. Valor real de la clave
function readKey() {
  if (process.env.RAWG_API_KEY?.trim()) return process.env.RAWG_API_KEY.trim();
  if (!existsSync(join(root, '.env'))) return '';
  const match = /^RAWG_API_KEY=(.*)$/m.exec(readFileSync(join(root, '.env'), 'utf8'));
  return match ? match[1].trim() : '';
}
const key = readKey();
if (key.length < 8) {
  notes.push('No hay clave en .env ni en el entorno: se omite la búsqueda del valor real.');
} else {
  for (const file of [...files, ...distFiles]) {
    if (read(file).includes(key)) fail(`El valor de RAWG_API_KEY aparece en ${file}`);
  }
}

// 3. Asignaciones de clave y prefijo VITE_
for (const file of files) {
  if (file === '.env.example' || file.startsWith('scripts/audit-secrets')) continue;
  const text = read(file);
  // [ \t] y no \s: \s también casa con el salto de línea y daría falsos positivos.
  if (/^[ \t]*RAWG_API_KEY[ \t]*=[ \t]*\S+/m.test(text)) fail(`${file} asigna un valor a RAWG_API_KEY`);
  if (/VITE_RAWG/.test(text) && !file.endsWith('.md')) fail(`${file} usa VITE_RAWG*: Vite metería la clave en el navegador`);
}
if (/^RAWG_API_KEY=\S/m.test(read('.env.example'))) fail('.env.example debe tener RAWG_API_KEY vacía');

// 4. Métodos que insertan HTML en el DOM
const forbidden = [
  ['dangerouslySetInnerHTML', /dangerouslySetInnerHTML/],
  ['innerHTML', /\.innerHTML\s*=/],
  ['outerHTML', /\.outerHTML\s*=/],
  ['insertAdjacentHTML', /insertAdjacentHTML\s*\(/],
  ['document.write', /document\.write\s*\(/],
];
const codeFiles = files.filter((f) => /^(src|api)\/.*\.(js|jsx|mjs)$/.test(f) && !/\.test\.(js|jsx)$/.test(f));
for (const file of codeFiles) {
  const text = read(file);
  for (const [name, pattern] of forbidden) {
    if (pattern.test(text)) fail(`${file} usa ${name} (prohibido: inserta HTML sin sanitizar)`);
  }
}

// --- Resultado ---
console.log(`Auditoría de secretos y XSS: ${files.length} ficheros versionados, ${distFiles.length} en dist/, ${codeFiles.length} de código.`);
for (const note of notes) console.log(`  · ${note}`);
if (findings.length) {
  console.error(`\n✗ ${findings.length} problema(s):`);
  for (const finding of findings) console.error(`  - ${finding}`);
  process.exit(1);
}
console.log('✓ Sin hallazgos: la clave no está en git ni en dist/ y no hay inserción de HTML.');
