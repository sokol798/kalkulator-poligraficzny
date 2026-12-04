// Zbiera licencje wszystkich pakietów produkcyjnych aplikacji (rekurencyjnie) do jednego pliku tekstowego.
import fs from 'node:fs';
import path from 'node:path';

const appDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const roots = [path.join(appDir, 'node_modules'), path.resolve(appDir, '../../node_modules')];

function findPkg(name) {
  for (const r of roots) {
    const p = path.join(r, name, 'package.json');
    if (fs.existsSync(p)) return p;
  }
  return null;
}

const seen = new Map();
function walk(name) {
  if (seen.has(name)) return;
  const pj = findPkg(name);
  if (!pj) return;
  const pkg = JSON.parse(fs.readFileSync(pj, 'utf8'));
  const dir = path.dirname(pj);
  const lic = fs.readdirSync(dir).find((f) => /^(licen[sc]e|copying)(\.|$)/i.test(f));
  seen.set(name, {
    name,
    version: pkg.version,
    license: typeof pkg.license === 'string' ? pkg.license : pkg.license?.type ?? (pkg.licenses?.[0]?.type ?? 'zob. pakiet'),
    text: lic ? fs.readFileSync(path.join(dir, lic), 'utf8').trim() : '',
  });
  for (const dep of Object.keys(pkg.dependencies ?? {})) walk(dep);
}

const app = JSON.parse(fs.readFileSync(path.join(appDir, 'package.json'), 'utf8'));
for (const dep of Object.keys(app.dependencies ?? {})) if (!dep.startsWith('@printcalc/')) walk(dep);

const list = [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
const header = [
  'Kalkulator poligraficzny – licencje komponentów stron trzecich',
  '================================================================',
  '',
  'Aplikacja zawiera oprogramowanie open source wymienione poniżej. Każdy pakiet podlega własnej licencji.',
  'Czcionka Inter: SIL Open Font License 1.1 – zob. fonts/OFL.txt.',
  '',
  `Liczba pakietów: ${list.length}`,
  '',
  ...list.map((p) => `- ${p.name}@${p.version} (${p.license})`),
  '',
  '',
].join('\n');
const body = list
  .filter((p) => p.text)
  .map((p) => `----------------------------------------------------------------\n${p.name}@${p.version} – ${p.license}\n----------------------------------------------------------------\n${p.text}\n`)
  .join('\n');
const out = process.argv[2] ?? path.join(appDir, 'dist', 'licencje.txt');
fs.writeFileSync(out, header + body);
console.log(`licencje: ${list.length} pakietów → ${path.relative(appDir, out)}`);
