/** Operacje na koncie: rejestracja, logowanie, wylogowanie, profil, hasło. Błędy zgłaszane są jako ApiError z polskim komunikatem. */
import { useAppStore } from '@/store/app-store';

import { api, ApiError, type AccountUser, type AuthResponse } from './api';
import { useAuthStore } from './auth-store';
import { confirmAsync } from '@/lib/confirm';

import { syncNow } from './sync';

/** Czy na urządzeniu są dane, których szkoda stracić: własne formaty i arkusze, historia, dane firmy. */
function deviceHasData(): boolean {
  const s = useAppStore.getState();
  return s.formats.length > 0 || s.sheets.length > 0 || s.history.length > 0 || !!s.settings.companyName || !!s.settings.companyContact;
}

const sameAddress = (a: string | null | undefined, b: string | null | undefined) => !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * Czy dane z tego urządzenia dołączą do konta o podanym adresie (prawda dla danych gościa, tego samego konta
 * i konta założonego od nowa na ten sam adres). Fałsz = na urządzeniu są dane innego konta.
 */
export function deviceDataJoins(email: string): boolean {
  const s = useAuthStore.getState();
  const owner = s.dataOwner ?? s.user?.id ?? null;
  const ownerEmail = s.dataOwnerEmail ?? s.user?.email ?? null;
  return !owner || !ownerEmail || sameAddress(ownerEmail, email) || !deviceHasData();
}

async function signIn(res: AuthResponse): Promise<void> {
  // Na urządzeniu zostały dane INNEGO konta (ktoś się wcześniej wylogował): nie łączymy ich z tym kontem –
  // usuwamy je z urządzenia. Nigdy po cichu: jeśli jest co stracić, najpierw pytamy (tamto konto mogło zostać
  // usunięte albo część zmian mogła na nie nie trafić). Dane gościa i tego samego konta łączymy jak dotąd;
  // tak samo dane konta założonego od nowa na ten sam adres e-mail – to ta sama osoba.
  const before = useAuthStore.getState();
  const owner = before.dataOwner ?? before.user?.id ?? null;
  const ownerEmail = before.dataOwnerEmail ?? before.user?.email ?? null;
  if (owner && owner !== res.user.id && !sameAddress(ownerEmail, res.user.email)) {
    if (deviceHasData()) {
      const whose = ownerEmail ? `konta ${ownerEmail}` : 'innego konta';
      const ok = await confirmAsync(
        `Na tym urządzeniu są dane ${whose}: własne formaty i arkusze, historia i ustawienia.\n\nPo zalogowaniu na konto ${res.user.email} zostaną usunięte z tego urządzenia. Na tamtym koncie zostaje to, co zdążyło się na nie zapisać.\n\nUsunąć je z urządzenia i zalogować?`,
        'Usuń i zaloguj',
      );
      if (!ok) {
        // Sesja już powstała na serwerze – kończymy ją, żeby nie została „wisząca”.
        await api('POST', '/v1/auth/logout', { token: res.token }).catch(() => undefined);
        throw new ApiError(0, 'cancelled', 'Logowanie anulowane. Dane na tym urządzeniu zostały bez zmian.');
      }
    }
    useAppStore.getState().clearLocalData();
    useAuthStore.setState({ stamps: {}, deleted: {} });
  }
  // rev 0 = pobierz dane konta w całości i połącz je z tym, co jest na urządzeniu.
  useAuthStore.setState({ token: res.token, user: res.user, dataOwner: res.user.id, dataOwnerEmail: res.user.email, rev: 0, dirty: true, lastSyncedAt: null, status: 'idle', syncError: null, notice: null });
  void syncNow();
}

function signOutLocally(notice: string | null = null): void {
  // Dane (historia, formaty, ustawienia) zostają na urządzeniu. Zapamiętane usunięcia też – po ponownym zalogowaniu
  // na to samo konto zostaną na nie wysłane; przy innym koncie signIn je kasuje, więc na nie nie przejdą.
  const s = useAuthStore.getState();
  useAuthStore.setState({ token: null, user: null, dataOwner: s.dataOwner ?? s.user?.id ?? null, dataOwnerEmail: s.dataOwnerEmail ?? s.user?.email ?? null, rev: 0, dirty: false, lastSyncedAt: null, status: 'idle', syncError: null, notice });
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
  await signIn(await api<AuthResponse>('POST', '/v1/auth/register', { body: input }));
}

export async function login(email: string, password: string): Promise<void> {
  await signIn(await api<AuthResponse>('POST', '/v1/auth/login', { body: { email, password } }));
}

/**
 * Wylogowuje. Najpierw próbuje wysłać na konto zmiany, które jeszcze czekają. Gdy się nie udało (brak internetu,
 * błąd serwera), nie wylogowuje i zwraca 'unsynced' – ekran pyta wtedy, czy wylogować mimo to (force).
 */
export async function logout(everywhere = false, force = false): Promise<'done' | 'unsynced'> {
  if (useAuthStore.getState().dirty) {
    await syncNow();
    if (!force && useAuthStore.getState().token && useAuthStore.getState().dirty) return 'unsynced';
  }
  const token = useAuthStore.getState().token;
  if (token) await api('POST', everywhere ? '/v1/auth/logout-all' : '/v1/auth/logout', { token }).catch(() => undefined);
  signOutLocally();
  return 'done';
}

/** „Usuń dane z tego urządzenia” (bez konta): czyści dane i znaczniki synchronizacji. */
export function clearDeviceData(): void {
  useAppStore.getState().clearLocalData();
  // Po wyczyszczeniu urządzenie jest „jak nowe” – po zalogowaniu przyjmie dane i ustawienia z konta.
  useAuthStore.setState({ stamps: {}, deleted: {}, dirty: false, dataOwner: null, dataOwnerEmail: null });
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
  await logout(false, true);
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
  signOutLocally('Konto zostało usunięte razem z danymi na serwerze. Dane na tym urządzeniu zostały – usuniesz je w Ustawieniach („Usuń dane z tego urządzenia”).');
  // Konta już nie ma – dane na urządzeniu nie należą do żadnego konta i dołączą do następnego, na które ktoś się zaloguje.
  useAuthStore.setState({ dataOwner: null, dataOwnerEmail: null, deleted: {} });
}

export async function requestPasswordReset(email: string): Promise<void> {
  await api('POST', '/v1/auth/forgot', { body: { email } });
}

/**
 * Ustawia nowe hasło z linku z e-maila. Serwer od razu loguje (zwraca sesję) – wtedy wynik to `true`.
 * Starszy serwer albo zablokowane konto: samo hasło jest zmienione, a zalogować trzeba się osobno (`false`).
 */
export async function setNewPassword(token: string, password: string): Promise<boolean> {
  const res = await api<AuthResponse | undefined>('POST', '/v1/auth/reset', { body: { token, password, signIn: true } });
  if (!res?.token || !res.user) return false;
  try {
    await signIn(res);
  } catch {
    // Anulowano (na urządzeniu są dane innego konta): hasło jest już zmienione, zalogować można się osobno.
    return false;
  }
  return true;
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
