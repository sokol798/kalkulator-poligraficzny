/**
 * Prosty licznik prób w pamięci (okno stałe). Wystarcza dla jednego procesu; po restarcie liczniki się zerują.
 * Klucze (zawierają adres IP albo e-mail) trzymamy wyłącznie jako skrót HMAC z losowym sekretem tego procesu –
 * w pamięci serwera nie ma samych adresów (tak opisuje to polityka prywatności).
 */
import { createHmac, randomBytes } from 'node:crypto';

interface Bucket {
  count: number;
  resetAt: number;
  /** Licznik chroniony (zgadywanie hasła, kody) – nie znika przed czasem, nawet gdy pamięć jest zalewana. */
  keep: boolean;
}

/** Powyżej tej liczby usuwamy najstarsze zwykłe liczniki (ochrona pamięci przed zalaniem zapytaniami). */
const MAX_KEYS = 100_000;
/** Twardy limit razem z chronionymi: gdy zostanie osiągnięty, nowe klucze są odrzucane do czasu wygaśnięcia starych. */
const HARD_MAX_KEYS = 300_000;

export class RateLimiter {
  private readonly buckets = new Map<string, Bucket>();
  private readonly now: () => number;
  private readonly secret = randomBytes(32);

  constructor(now: () => number = Date.now) {
    this.now = now;
  }

  private digest(key: string): string {
    return createHmac('sha256', this.secret).update(key).digest('base64url');
  }

  /**
   * Zalicza próbę. Zwraca 0, gdy wolno, albo liczbę sekund do odczekania, gdy limit został przekroczony.
   * `keep` – licznik chroniony: sprzątanie przy zalaniu pamięci go nie usuwa (inaczej zalew zapytań z wielu
   * adresów zerowałby limit zgadywania hasła do konkretnego konta).
   */
  hit(rawKey: string, limit: number, windowMs: number, keep = false): number {
    const now = this.now();
    const key = this.digest(rawKey);
    let bucket = this.buckets.get(key);
    if (bucket && bucket.resetAt <= now) {
      this.buckets.delete(key);
      bucket = undefined;
    }
    if (!bucket) {
      if (this.buckets.size >= MAX_KEYS) this.sweep(now);
      // Pamięć pełna samych chronionych liczników: nowego klucza nie przyjmujemy (lepiej chwilowo odmówić,
      // niż zgubić liczniki pilnujące haseł).
      if (this.buckets.size >= HARD_MAX_KEYS) return 60;
      bucket = { count: 0, resetAt: now + windowMs, keep };
      this.buckets.set(key, bucket);
    }
    bucket.count += 1;
    return bucket.count > limit ? Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)) : 0;
  }

  /**
   * Usuwa wygasłe liczniki. Serwer woła to co minutę – liczniki nie zostają w pamięci dłużej,
   * niż trwa okno limitu (najwyżej doba – limity dobowe sprawdzania adresu i zgłoszeń).
   */
  purge(now: number = this.now()): void {
    for (const [key, bucket] of this.buckets) if (bucket.resetAt <= now) this.buckets.delete(key);
  }

  /** Liczba pamiętanych liczników. */
  get size(): number {
    return this.buckets.size;
  }

  private sweep(now: number): void {
    this.purge(now);
    // Zabezpieczenie przed zalaniem pamięci: gdy mimo sprzątania jest za dużo wpisów, znikają najstarsze zwykłe
    // liczniki (Map pamięta kolejność dodania). Chronione – zgadywanie hasła, kody – zostają do końca swojego okna.
    let extra = this.buckets.size - Math.floor(MAX_KEYS * 0.9);
    for (const [key, bucket] of this.buckets) {
      if (extra <= 0) break;
      if (bucket.keep) continue;
      this.buckets.delete(key);
      extra -= 1;
    }
  }
}
