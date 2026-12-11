/** Operacje na koncie: rejestracja, logowanie, wylogowanie, profil, hasło. Błędy zgłaszane są jako ApiError z polskim komunikatem. */
import { useAppStore } from '@/store/app-store';

import { api, ApiError, type AccountUser, type AuthResponse } from './api';
import { useAuthStore } from './auth-store';
import { syncNow } from './sync';

function signIn(res: AuthResponse): void {
  // rev 0 = pobierz dane konta w całości i połącz je z tym, co jest na urządzeniu.
  useAuthStore.setState({ token: res.token, user: res.user, rev: 0, dirty: true, lastSyncedAt: null, status: 'idle', syncError: null, notice: null });
  void syncNow();
}

function signOutLocally(): void {
  // Dane (historia, formaty, ustawienia) zostają na urządzeniu; zapomniane usunięcia nie przejdą na inne konto.
  useAuthStore.setState({ token: null, user: null, rev: 0, dirty: false, deleted: {}, lastSyncedAt: null, status: 'idle', syncError: null, notice: null });
}

/** Pierwszy krok logowania: czy konto z tym adresem e-mail już istnieje (wtedy pytamy o hasło, inaczej – zakładamy konto). */
export async function accountExists(email: string): Promise<boolean> {
  const { exists } = await api<{ exists?: unknown }>('POST', '/v1/auth/lookup', { body: { email } });
  return exists === true;
}

/**
 * Zakłada konto. Serwer, który wysyła e-maile, najpierw potwierdza adres: wysyła na niego 4-cyfrowy kod
 * i zwraca 'code' – konto powstaje po `confirmRegistration`. Serwer bez e-maili tworzy konto od razu ('done').
 */
export async function register(input: { email: string; password: string; name: string }): Promise<'done' | 'code'> {
  // codes: true = ta wersja strony umie zapytać o kod.
  const res = await api<Partial<AuthResponse> & { verification?: unknown }>('POST', '/v1/auth/register', { body: { ...input, codes: true } });
  if (res.token && res.user) {
    signIn({ token: res.token, user: res.user });
    return 'done';
  }
  if (res.verification) return 'code';
  throw new ApiError(0, 'bad_response', 'Serwer kont odpowiedział nieoczekiwanie. Spróbuj ponownie.');
}

/** Drugi krok rejestracji: kod z e-maila. Po poprawnym kodzie konto powstaje i od razu jesteś zalogowany. */
export async function confirmRegistration(email: string, code: string): Promise<void> {
  signIn(await api<AuthResponse>('POST', '/v1/auth/register/confirm', { body: { email, code } }));
}

export async function login(email: string, password: string): Promise<void> {
  signIn(await api<AuthResponse>('POST', '/v1/auth/login', { body: { email, password } }));
}

/** Wylogowuje. Najpierw próbuje wysłać na konto zmiany, które jeszcze czekają. */
export async function logout(everywhere = false): Promise<void> {
  if (useAuthStore.getState().dirty) await syncNow();
  const token = useAuthStore.getState().token;
  if (token) await api('POST', everywhere ? '/v1/auth/logout-all' : '/v1/auth/logout', { token }).catch(() => undefined);
  signOutLocally();
}

/** „Usuń dane z tego urządzenia” (bez konta): czyści dane i znaczniki synchronizacji. */
export function clearDeviceData(): void {
  useAppStore.getState().clearLocalData();
  // Po wyczyszczeniu urządzenie jest „jak nowe” – po zalogowaniu przyjmie dane i ustawienia z konta.
  useAuthStore.setState({ stamps: {}, deleted: {}, dirty: false });
}

/** To samo przy zalogowanym koncie: najpierw wylogowuje (inaczej usunięcie przeszłoby na konto); dane na koncie zostają. */
export async function logoutAndClearDevice(): Promise<void> {
  await logout();
  clearDeviceData();
}

/** Odświeża dane profilu (np. nazwę zmienioną na innym urządzeniu). Cicho pomija błędy sieci. */
export async function refreshUser(): Promise<void> {
  const token = useAuthStore.getState().token;
  if (!token) return;
  try {
    const { user } = await api<{ user: AccountUser }>('GET', '/v1/me', { token });
    if (useAuthStore.getState().token === token) useAuthStore.setState({ user });
  } catch {
    // brak sieci – zostają dane zapamiętane na urządzeniu; wygasłą sesję wykryje synchronizacja
  }
}

export async function updateName(name: string): Promise<void> {
  const token = useAuthStore.getState().token;
  const { user } = await api<{ user: AccountUser }>('PATCH', '/v1/me', { token, body: { name } });
  useAuthStore.setState({ user });
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await api('POST', '/v1/me/password', { token: useAuthStore.getState().token, body: { currentPassword, newPassword } });
}

/** Usuwa konto i jego dane z serwera. Dane na tym urządzeniu zostają. */
export async function deleteAccount(password: string): Promise<void> {
  await api('POST', '/v1/me/delete', { token: useAuthStore.getState().token, body: { password } });
  signOutLocally();
}

export async function requestPasswordReset(email: string): Promise<void> {
  await api('POST', '/v1/auth/forgot', { body: { email } });
}

export async function setNewPassword(token: string, password: string): Promise<void> {
  await api('POST', '/v1/auth/reset', { body: { token, password } });
}

export interface ServerInfo {
  registration: boolean;
  passwordReset: boolean;
}

let serverInfo: Promise<ServerInfo> | null = null;
/** Co serwer kont ma włączone (rejestracja, e-maile do ustawienia hasła). Pytamy raz na wizytę. */
export function getServerInfo(): Promise<ServerInfo> {
  serverInfo ??= api<ServerInfo>('GET', '/v1/health').catch((err: unknown) => {
    serverInfo = null;
    throw err;
  });
  return serverInfo;
}
