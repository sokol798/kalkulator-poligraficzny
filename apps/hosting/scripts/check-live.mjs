// Sprawdza opublikowaną stronę: czy pod adresem z SITE.url jest ta wersja i czy odpowiada serwer kont.
// Używane po wgraniu na hosting oraz przed wyłączeniem starego adresu.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..');
const site = fs.readFileSync(path.join(root, 'apps/app/src/config/site.ts'), 'utf8');
const url = /\burl: '(https:\/\/[^']+\/)'/.exec(site)?.[1];
const version = /\bversion: '([^']+)'/.exec(site)?.[1];
if (!url || !version) throw new Error('Nie znaleziono adresu lub wersji w apps/app/src/config/site.ts');

const get = async (address) => {
  const res = await fetch(address, { redirect: 'manual', headers: { 'cache-control': 'no-cache' }, signal: AbortSignal.timeout(20000) });
  return { status: res.status, text: await res.text(), type: res.headers.get('content-type') ?? '' };
};

async function check() {
  const problems = [];
  const home = await get(url);
  if (home.status !== 200 || !home.text.includes('/_expo/static/js/web/')) problems.push(`${url} – nie ma strony DrukStudio (status ${home.status})`);
  const about = await get(`${url}o-kalkulatorze`);
  if (about.status !== 200 || !about.text.includes(version)) problems.push(`${url}o-kalkulatorze – brak wersji ${version} (status ${about.status})`);
  const health = await get(`${url}api/v1/health`);
  let ok = false;
  try {
    ok = JSON.parse(health.text).ok === true;
  } catch {
    // odpowiedź nie jest JSON-em
  }
  if (health.status !== 200 || !ok) problems.push(`${url}api/v1/health – serwer kont nie odpowiada poprawnie (status ${health.status}): ${health.text.slice(0, 200)}`);
  return problems;
}

let problems = [];
for (let attempt = 1; attempt <= 5; attempt++) {
  try {
    problems = await check();
  } catch (error) {
    problems = [`${url} – ${error.cause?.code ?? error.cause?.message ?? error.message}`];
  }
  if (problems.length === 0) break;
  if (attempt < 5) await new Promise((r) => setTimeout(r, 15000));
}
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`OK: ${url} – wersja ${version}, serwer kont odpowiada.`);
