/**
 * Kraj z adresu IP – lokalnie, bez pytania innych firm: baza „IP to Country Lite” z DB-IP.com (licencja CC BY 4.0,
 * https://db-ip.com), nowa wersja co miesiąc. Serwer pobiera ją sam do DATA_DIR/geo (raz na miesiąc) i trzyma w pamięci
 * jako posortowane zakresy. Adresu IP nigdzie nie zapisujemy – przy koncie zostaje tylko kod kraju (np. PL).
 *
 * Ustawienia: GEOIP=off – wyłączone; GEOIP_FILE – własny plik CSV (albo .csv.gz) zamiast pobierania (np. testy).
 */
import { closeSync, createReadStream, existsSync, mkdirSync, openSync, readSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { isIPv4, isIPv6 } from 'node:net';
import path from 'node:path';
import { createInterface } from 'node:readline';
import { createGunzip } from 'node:zlib';

const DAY_MS = 24 * 60 * 60 * 1000;
/** Plik starszy niż tyle dni pobieramy od nowa (DB-IP publikuje nową wersję na początku miesiąca). */
const REFRESH_DAYS = 32;
export const GEO_SOURCE = 'IP to Country Lite – DB-IP.com (CC BY 4.0)';

function ipv4ToInt(ip: string): number {
  const p = ip.split('.');
  return ((Number(p[0]) << 24) >>> 0) + (Number(p[1]) << 16) + (Number(p[2]) << 8) + Number(p[3]);
}

/** Pierwsze 64 bity adresu IPv6 (sieć /64) – tyle wystarcza, żeby rozpoznać kraj. */
function ipv6High(ip: string): bigint {
  const [head = '', tail = ''] = ip.toLowerCase().split('%')[0]!.split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const groups = ip.includes('::') ? [...left, ...new Array<string>(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right] : left;
  let n = 0n;
  for (let i = 0; i < 4; i++) n = (n << 16n) + BigInt(parseInt(groups[i] || '0', 16) || 0);
  return n;
}

/** Ostatni indeks i, dla którego starts[i] <= value (albo -1). */
function search<T extends number | bigint>(starts: ArrayLike<T>, value: T): number {
  let lo = 0;
  let hi = starts.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (starts[mid]! <= value) {
      found = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return found;
}

export class GeoIp {
  private v4Start = new Uint32Array(0);
  private v4End = new Uint32Array(0);
  private v4Country = new Uint16Array(0);
  private v6Start = new BigUint64Array(0);
  private v6End = new BigUint64Array(0);
  private v6Country = new Uint16Array(0);
  private codes: string[] = [''];
  /** Kiedy wczytano bazę (ms) – null, dopóki jej nie ma. */
  loadedAt: number | null = null;
  /** Data pliku z bazą (ms). */
  fileDate: number | null = null;

  get ready(): boolean {
    return this.loadedAt != null;
  }

  /** Kod kraju (dwie wielkie litery) albo '' – adres nieznany, lokalny albo baza niegotowa. */
  country(ip: string): string {
    if (!this.ready) return '';
    const raw = ip.replace(/^::ffff:(?=\d+\.\d+\.\d+\.\d+$)/i, '');
    if (isIPv4(raw)) {
      const n = ipv4ToInt(raw);
      const i = search(this.v4Start, n);
      return i >= 0 && n <= this.v4End[i]! ? this.codes[this.v4Country[i]!]! : '';
    }
    if (isIPv6(raw)) {
      const n = ipv6High(raw);
      const i = search(this.v6Start, n);
      return i >= 0 && n <= this.v6End[i]! ? this.codes[this.v6Country[i]!]! : '';
    }
    return '';
  }

  /** Wczytuje plik CSV „początek,koniec,kraj” (także spakowany .gz). */
  async load(file: string): Promise<void> {
    // Gzip rozpoznajemy po pierwszych bajtach (1f 8b), nie po nazwie pliku.
    const head = Buffer.alloc(2);
    const fd = openSync(file, 'r');
    try {
      readSync(fd, head, 0, 2, 0);
    } finally {
      closeSync(fd);
    }
    const input = createReadStream(file);
    const lines = createInterface({ input: head[0] === 0x1f && head[1] === 0x8b ? input.pipe(createGunzip()) : input, crlfDelay: Infinity });
    const codes = [''];
    const index = new Map<string, number>();
    const v4: Array<[number, number, number]> = [];
    const v6: Array<[bigint, bigint, number]> = [];
    for await (const line of lines) {
      const [start = '', end = '', cc = ''] = line.split(',');
      // ZZ = adresy zarezerwowane i niezajęte.
      if (!/^[A-Z]{2}$/.test(cc) || cc === 'ZZ') continue;
      let c = index.get(cc);
      if (c == null) {
        c = codes.push(cc) - 1;
        index.set(cc, c);
      }
      if (isIPv4(start) && isIPv4(end)) v4.push([ipv4ToInt(start), ipv4ToInt(end), c]);
      else if (isIPv6(start) && isIPv6(end)) v6.push([ipv6High(start), ipv6High(end), c]);
    }
    // Plik DB-IP jest posortowany; inny (GEOIP_FILE) sortujemy, bo wyszukiwanie jest binarne.
    if (v4.some((r, i) => i > 0 && r[0] < v4[i - 1]![0])) v4.sort((a, b) => a[0] - b[0]);
    if (v6.some((r, i) => i > 0 && r[0] < v6[i - 1]![0])) v6.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
    const n4 = v4.length;
    const s4 = new Uint32Array(n4);
    const e4 = new Uint32Array(n4);
    const c4 = new Uint16Array(n4);
    v4.forEach(([s, e, c], i) => {
      s4[i] = s;
      e4[i] = e;
      c4[i] = c;
    });
    const v6s: bigint[] = [];
    const v6e: bigint[] = [];
    const v6c: number[] = [];
    for (const [s, e, c] of v6) {
      // Kolejne zakresy w tej samej sieci /64 – zostawiamy pierwszy.
      if (v6e.length && s <= v6e[v6e.length - 1]!) continue;
      v6s.push(s);
      v6e.push(e);
      v6c.push(c);
    }
    if (!n4 && !v6s.length) throw new Error(`Plik ${file} nie zawiera zakresów adresów.`);
    this.v4Start = s4;
    this.v4End = e4;
    this.v4Country = c4;
    this.v6Start = BigUint64Array.from(v6s);
    this.v6End = BigUint64Array.from(v6e);
    this.v6Country = Uint16Array.from(v6c);
    this.codes = codes;
    this.loadedAt = Date.now();
    this.fileDate = statSync(file).mtimeMs;
  }
}

/** Adres pliku z bazą na dany miesiąc. */
export function geoUrl(date: Date): string {
  const month = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
  return `https://download.db-ip.com/free/dbip-country-lite-${month}.csv.gz`;
}

/**
 * Pilnuje, żeby baza była na dysku i w pamięci: pobiera ją, gdy jej brak albo jest starsza niż miesiąc
 * (najpierw bieżący miesiąc, potem poprzedni – nowa wersja pojawia się w pierwszych dniach miesiąca).
 * Błędy tylko zapisuje w logu – bez bazy konta działają normalnie, kraj jest wtedy nieznany.
 */
export async function refreshGeo(geo: GeoIp, opts: { dataDir: string; file?: string; log: (line: string) => void; now?: number; fetchImpl?: typeof fetch }): Promise<void> {
  const now = opts.now ?? Date.now();
  try {
    if (opts.file) {
      if (!geo.ready) await geo.load(opts.file);
      return;
    }
    const dir = path.join(opts.dataDir, 'geo');
    const file = path.join(dir, 'kraje.csv.gz');
    const fresh = existsSync(file) && now - statSync(file).mtimeMs < REFRESH_DAYS * DAY_MS;
    if (!fresh) {
      mkdirSync(dir, { recursive: true });
      const doFetch = opts.fetchImpl ?? fetch;
      const thisMonth = new Date(now);
      const lastMonth = new Date(Date.UTC(thisMonth.getUTCFullYear(), thisMonth.getUTCMonth() - 1, 15));
      let saved = false;
      for (const url of [geoUrl(thisMonth), geoUrl(lastMonth)]) {
        const res = await doFetch(url, { signal: AbortSignal.timeout(120_000) }).catch(() => null);
        if (!res?.ok) continue;
        const body = Buffer.from(await res.arrayBuffer());
        // Plik gzip zaczyna się od bajtów 1f 8b – inna odpowiedź (np. strona błędu) nie nadpisze dobrej bazy.
        if (body.length < 1000 || body[0] !== 0x1f || body[1] !== 0x8b) continue;
        const tmp = `${file}.tmp`;
        writeFileSync(tmp, body, { mode: 0o600 });
        const test = new GeoIp();
        try {
          await test.load(tmp);
        } catch (err) {
          // Uszkodzony plik: zostajemy przy dotychczasowej bazie z dysku (wczytuje ją kod poniżej) i próbujemy starszy miesiąc.
          rmSync(tmp, { force: true });
          opts.log(`Baza krajów (adresy IP): pobrany plik ${path.basename(url)} jest uszkodzony – ${err instanceof Error ? err.message : String(err)}`);
          continue;
        }
        renameSync(tmp, file);
        saved = true;
        opts.log(`Baza krajów (adresy IP): pobrana ${path.basename(url)}.`);
        break;
      }
      if (!saved && !existsSync(file)) {
        opts.log('Baza krajów (adresy IP): nie udało się pobrać – kraj użytkowników będzie nieznany. Ponowna próba za dobę.');
        return;
      }
      if (!saved) opts.log(`Baza krajów (adresy IP): nie udało się pobrać nowej – używam dotychczasowej z ${new Date(statSync(file).mtimeMs).toISOString().slice(0, 10)}.`);
    }
    if (!geo.ready || (geo.fileDate ?? 0) < statSync(file).mtimeMs) await geo.load(file);
  } catch (err) {
    opts.log(`Baza krajów (adresy IP): błąd – ${err instanceof Error ? err.message : String(err)}`);
  }
}
