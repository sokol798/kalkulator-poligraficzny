/**
 * Po publikacji nowej wersji otwarta wcześniej karta (np. Safari na iPhonie trzyma ją długo w pamięci)
 * próbuje pobrać plik ekranu ze starej wersji. Zamiast błędu wczytujemy stronę od nowa – od razu
 * na ekranie, który użytkownik chciał otworzyć.
 */
import { Platform } from 'react-native';

import { SITE } from '@/config/site';

const KEY = 'printcalc-stale-reload';
/** Ekrany, które można otworzyć bezpośrednim adresem. Okna (arkusze dolne) otwieramy od ekranu głównego. */
const PAGES = new Set(['poligraficzny', 'przelicznik', 'kalkulator', 'specyfikacja', 'drukarnie', 'history', 'library', 'help', 'o-kalkulatorze', 'wynik', 'card', 'regulamin', 'polityka-prywatnosci', 'licencje', 'logowanie', 'rejestracja', 'reset-hasla', 'profil', 'zgloszenie', 'admin']);

export function isStaleChunkError(error: unknown): boolean {
  const e = error as { name?: string; message?: string } | null;
  return !!e && (e.name === 'AsyncRequireError' || /Loading module .*\/_expo\/static\//.test(e.message ?? ''));
}

/** Zwraca true, jeśli rozpoczęto ponowne wczytanie strony. */
export function recoverFromStaleChunk(error: unknown): boolean {
  if (Platform.OS !== 'web' || typeof location === 'undefined' || !isStaleChunkError(error)) return false;
  try {
    // Ochrona przed pętlą: najwyżej jedno przeładowanie na 20 sekund.
    const last = Number(sessionStorage.getItem(KEY) ?? 0);
    if (Date.now() - last < 20_000) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    // brak sessionStorage – przeładowujemy mimo to
  }
  const root = new URL(SITE.url).pathname; // „/”
  const chunk = /\/web\/(.+?)-[0-9a-f]{16,}\.js/.exec((error as Error).message ?? '')?.[1] ?? '';
  const atRoot = location.pathname === root || location.pathname === root.slice(0, -1);
  let target = location.pathname;
  if (PAGES.has(chunk)) target = root + chunk;
  else if (chunk === '[item]' || (chunk === 'index' && atRoot)) target = root + 'settings';
  else if (chunk === 'index') target = root;
  location.assign(target);
  return true;
}
