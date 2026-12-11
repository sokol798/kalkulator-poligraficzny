/**
 * Funkcje tylko dla zalogowanych: specyfikacja do druku, baza drukarni i historia obliczeń.
 *
 * Zasada obowiązuje wyłącznie wtedy, gdy konta są włączone (ACCOUNTS_ENABLED). Bez serwera kont nikt nie mógłby
 * założyć konta, więc wtedy wszystko działa jak dotąd – bez logowania.
 *
 * To blokada w aplikacji, a nie na serwerze: dane bazy drukarni są częścią plików strony, a historia niezalogowanej
 * osoby (zapisana wcześniej albo pozostała po wylogowaniu) zostaje na urządzeniu – jest tylko ukryta.
 */
import { ACCOUNTS_ENABLED } from '@/config/site';

import { useAuthReady, useAuthStore } from './auth-store';

export const MEMBERS_ONLY = ACCOUNTS_ENABLED;

/** Narzędzia z listy TOOLS dostępne po zalogowaniu (kłódka w menu i na ekranie głównym). */
const MEMBER_TOOLS: readonly string[] = ['spec', 'printers'];
export const isMemberTool = (key: string): boolean => MEMBERS_ONLY && MEMBER_TOOLS.includes(key);

/** „checking” trwa do odczytania stanu konta z pamięci urządzenia (pierwszy render = gotowy HTML strony). */
export type MemberAccess = 'granted' | 'checking' | 'locked';

export function useMemberAccess(): MemberAccess {
  const ready = useAuthReady();
  const signedIn = useAuthStore((s) => s.token != null);
  if (!MEMBERS_ONLY) return 'granted';
  if (!ready) return 'checking';
  return signedIn ? 'granted' : 'locked';
}

/** To samo poza komponentami (akcje wywoływane po kliknięciu – stan konta jest już wtedy odczytany). */
export function hasMemberAccess(): boolean {
  return !MEMBERS_ONLY || useAuthStore.getState().token != null;
}
