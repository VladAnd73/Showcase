// Lint without dependencies:
//  1. every .js/.mjs file parses (node --check)
//  2. package.json pins exact versions (no ^, ~, *, ranges, tags)
//  3. no style="" or inline handlers in render templates (CSP forbids them)
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

let failed = 0;
const fail = (msg) => { console.error(`lint: ${msg}`); failed++; };

const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '*.js', '*.mjs'], { encoding: 'utf8' })
  .split('\n').filter(Boolean);
for (const f of files) {
  try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); }
  catch (e) { fail(`${f} does not parse\n${e.stderr}`); }
}

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
for (const field of ['dependencies', 'devDependencies', 'optionalDependencies']) {
  for (const [name, v] of Object.entries(pkg[field] || {})) {
    if (!/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(v)) fail(`${name}@${v} in ${field} is not an exact version`);
  }
}

for (const f of files.filter((f) => f.startsWith('src/render/'))) {
  const s = readFileSync(f, 'utf8');
  if (/\sstyle\s*=\s*["'`$]/.test(s)) fail(`${f}: style="" attribute (CSP forbids inline styles)`);
  if (/\son(click|load|error|submit|change|input|key\w+|mouse\w+)\s*=/.test(s)) fail(`${f}: inline event handler`);
}

if (failed) process.exit(1);
console.log(`lint: ok (${files.length} files)`);
