/** Prosty licznik prób w pamięci (okno stałe). Wystarcza dla jednego procesu; po restarcie liczniki się zerują. */
interface Bucket {
  count: number;
  resetAt: number;
}

const MAX_KEYS = 20_000;

export class RateLimiter {
  private readonly buckets = new Map<string, Bucket>();
  private readonly now: () => number;

  constructor(now: () => number = Date.now) {
    this.now = now;
  }

  /** Zalicza próbę. Zwraca 0, gdy wolno, albo liczbę sekund do odczekania, gdy limit został przekroczony. */
  hit(key: string, limit: number, windowMs: number): number {
    const now = this.now();
    let bucket = this.buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      if (this.buckets.size >= MAX_KEYS) this.sweep(now);
      bucket = { count: 0, resetAt: now + windowMs };
      this.buckets.set(key, bucket);
    }
    bucket.count += 1;
    return bucket.count > limit ? Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)) : 0;
  }

  private sweep(now: number): void {
    for (const [key, bucket] of this.buckets) if (bucket.resetAt <= now) this.buckets.delete(key);
    // Zabezpieczenie przed zalaniem pamięci: gdy mimo sprzątania jest za dużo wpisów, znikają najstarsze
    // (Map pamięta kolejność dodania). Nie zerujemy wszystkiego – to skasowałoby też liczniki zgadywania haseł.
    let extra = this.buckets.size - Math.floor(MAX_KEYS * 0.9);
    for (const key of this.buckets.keys()) {
      if (extra-- <= 0) break;
      this.buckets.delete(key);
    }
  }
}
