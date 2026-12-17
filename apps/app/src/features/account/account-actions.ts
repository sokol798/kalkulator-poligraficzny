/** Operacje na koncie: rejestracja, logowanie, wylogowanie, profil, hasło. Błędy zgłaszane są jako ApiError z polskim komunikatem. */
import { useAppStore } from '@/store/app-store';

import { api, ApiError, type AccountUser, type AuthResponse } from './api';
import { useAuthStore } from './auth-store';
import { syncNow } from './sync';

function signIn(res: AuthResponse): void {
  // Na urządzeniu zostały dane INNEGO konta (ktoś się wcześniej wylogował): nie łączymy ich z tym kontem –
  // usuwamy je z urządzenia (są na koncie poprzedniej osoby). Dane gościa i tego samego konta łączymy jak dotąd.
  const before = useAuthStore.getState();
  const owner = before.dataOwner ?? before.user?.id ?? null;
  if (owner && owner !== res.user.id) {
    useAppStore.getState().clearLocalData();
    useAuthStore.setState({ stamps: {}, deleted: {} });
  }
  // rev 0 = pobierz dane konta w całości i połącz je z tym, co jest na urządzeniu.
  useAuthStore.setState({ token: res.token, user: res.user, dataOwner: res.user.id, rev: 0, dirty: true, lastSyncedAt: null, status: 'idle', syncError: null, notice: null });
  void syncNow();
}

function signOutLocally(): void {
  // Dane (historia, formaty, ustawienia) zostają na urządzeniu; zapomniane usunięcia nie przejdą na inne konto.
  const s = useAuthStore.getState();
  useAuthStore.setState({ token: null, user: null, dataOwner: s.dataOwner ?? s.user?.id ?? null, rev: 0, dirty: false, deleted: {}, lastSyncedAt: null, status: 'idle', syncError: null, notice: null });
}

/** Pierwszy krok logowania: czy konto z tym adresem e-mail już istnieje (wtedy pytamy o hasło, inaczej – zakładamy konto). */
export async function accountExists(email: string): Promise<boolean> {
  const { exists } = await api<{ exists?: unknown }>('POST', '/v1/auth/lookup', { body: { email } });
  return exists === true;
}

/**
 * Rejestracja, krok 1: gdy serwer potwierdza adresy, wysyła na podany adres 4-cyfrowy kod i zwraca true.
 * false = serwer nie wysyła e-maili (albo jest starszym serwerem bez tego kroku) – od razu pytamy o hasło.
 */
export async function startVerification(email: string): Promise<boolean> {
  try {
    const res = await api<{ verification?: unknown }>('POST', '/v1/auth/register/start', { body: { email } });
    return res.verification != null;
  } catch (err) {
    // Serwer kont na zwykłym hostingu (apps/hosting) nie ma tego kroku.
    if (err instanceof ApiError && err.status === 404) return false;
    throw err;
  }
}

/** Rejestracja, krok 2: kod z e-maila. Zwraca bilet (ważny 30 minut), z którym powstaje konto. */
export async function verifyCode(email: string, code: string): Promise<string> {
  const { ticket } = await api<{ ticket?: unknown }>('POST', '/v1/auth/register/verify', { body: { email, code } });
  if (typeof ticket !== 'string' || !ticket) throw new ApiError(0, 'bad_response', 'Serwer kont odpowiedział nieoczekiwanie. Spróbuj ponownie.');
  return ticket;
}

/** Rejestracja, krok 3: zakłada konto (z biletem, gdy adres był potwierdzany kodem) i od razu loguje. */
export async function register(input: { email: string; password: string; name: string; ticket?: string }): Promise<void> {
  signIn(await api<AuthResponse>('POST', '/v1/auth/register', { body: input }));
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
  useAuthStore.setState({ stamps: {}, deleted: {}, dirty: false, dataOwner: null });
}

/**
 * To samo przy zalogowanym koncie: najpierw wylogowuje (inaczej usunięcie przeszłoby na konto); dane na koncie zostają.
 * Gdy ostatnich zmian nie udało się wysłać na konto (brak internetu), nic nie usuwa i zwraca 'unsynced' –
 * ekran pyta wtedy, czy usunąć mimo to (force).
 */
export async function logoutAndClearDevice(force = false): Promise<'done' | 'unsynced'> {
  if (!force && useAuthStore.getState().dirty) {
    await syncNow();
    if (useAuthStore.getState().token && useAuthStore.getState().dirty) return 'unsynced';
  }
  await logout();
  clearDeviceData();
  return 'done';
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
  // Konta już nie ma – dane na urządzeniu nie należą do żadnego konta i dołączą do następnego, na które ktoś się zaloguje.
  useAuthStore.setState({ dataOwner: null });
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
  emailVerification?: boolean;
  /** Serwer przyjmuje zgłoszenia z formularza (/zgloszenie). Serwer na hostingu – nie. */
  reports?: boolean;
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
