// Lint without dependencies:
//  1. every .js/.mjs file parses (node --check)
//  2. package.json pins exact versions (no ^, ~, *, ranges, tags)
//  3. no style="" or inline handlers in templates: src/render/ and src/pages/ (CSP forbids them)
//  4. no absolute /home/<user> path in src/ or scripts/build.mjs (the build reads only the repo)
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

const TEMPLATES = ['src/render/', 'src/pages/'];
for (const f of files.filter((f) => TEMPLATES.some((dir) => f.startsWith(dir)))) {
  const s = readFileSync(f, 'utf8');
  if (/\sstyle\s*=\s*["'`$]/.test(s)) fail(`${f}: style="" attribute (CSP forbids inline styles)`);
  if (/\son(click|load|error|submit|change|input|key\w+|mouse\w+)\s*=/.test(s)) fail(`${f}: inline event handler`);
}

// Any tracked or new file under src/ (not only JS: data, CSS, client code) and the build script.
const HOME_PATH = /(?:^|[^\w.~/-])(\/home\/[\w.-]+)/m;
const srcFiles = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', 'src', 'scripts/build.mjs'], { encoding: 'utf8' })
  .split('\n').filter(Boolean);
for (const f of srcFiles) {
  let s;
  try { s = readFileSync(f, 'utf8'); } catch { continue; } // deleted in the working tree
  const m = s.match(HOME_PATH);
  if (m) fail(`${f}: absolute /home path "${m[1]}" (src/ and the build must not reference files outside the repo)`);
}

if (failed) process.exit(1);
console.log(`lint: ok (${files.length} files)`);
