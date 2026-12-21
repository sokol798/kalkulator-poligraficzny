/**
 * Stan konta na tym urządzeniu (zustand + persist, wpis „printcalc-auth”): token sesji, dane profilu
 * i znaczniki synchronizacji. Kalkulatory działają bez konta – wtedy token jest pusty (specyfikacja, baza drukarni i historia wymagają zalogowania, zob. members.ts).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { AccountUser } from './api';

export type SyncStatus = 'idle' | 'syncing' | 'offline' | 'error';

interface AuthState {
  token: string | null;
  user: AccountUser | null;
  /** Numer wersji danych na koncie, którą to urządzenie już ma. */
  rev: number;
  lastSyncedAt: number | null;
  /** Są zmiany, których jeszcze nie wysłano na konto. */
  dirty: boolean;
  /** Czas ostatniej zmiany: klucz „f:id” (format), „s:id” (arkusz), „h:id” (historia), „st:nazwa” (pozycja ustawień). */
  stamps: Record<string, number>;
  /** Usunięte elementy (klucze f:, s:, h:) z czasem usunięcia – żeby nie wróciły z innego urządzenia. */
  deleted: Record<string, number>;

  /* Nie zapisujemy: */
  status: SyncStatus;
  syncError: string | null;
  /** Komunikat dla ekranu logowania, np. o wygasłej sesji. */
  notice: string | null;
  /**
   * Id konta, do którego należą dane na tym urządzeniu (zostaje po wylogowaniu). Gdy zaloguje się INNE konto,
   * dane poprzedniego nie mogą trafić na nowe – patrz signIn. null = dane gościa albo po usunięciu konta.
   */
  dataOwner?: string | null;
  /** Adres e-mail tego konta – żeby przy logowaniu innego konta napisać, czyje dane są na urządzeniu. */
  dataOwnerEmail?: string | null;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (): AuthState => ({
      token: null,
      user: null,
      rev: 0,
      lastSyncedAt: null,
      dirty: false,
      stamps: {},
      deleted: {},
      status: 'idle',
      syncError: null,
      notice: null,
      dataOwner: null,
      dataOwnerEmail: null,
    }),
    {
      name: 'printcalc-auth',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ token: s.token, user: s.user, rev: s.rev, lastSyncedAt: s.lastSyncedAt, dirty: s.dirty, stamps: s.stamps, deleted: s.deleted, dataOwner: s.dataOwner ?? s.user?.id ?? null, dataOwnerEmail: s.dataOwnerEmail ?? s.user?.email ?? null }),
    },
  ),
);

/**
 * true, gdy stan konta został już odczytany z pamięci urządzenia. Pierwszy render zawsze zwraca false –
 * tak jak gotowy HTML strony – więc ekrany nie „mrugają” formularzem logowania u zalogowanej osoby.
 */
export function useAuthReady(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (useAuthStore.persist.hasHydrated()) setReady(true);
    return useAuthStore.persist.onFinishHydration(() => setReady(true));
  }, []);
  return ready;
}

/** Zalogowany użytkownik albo null. */
export function useSignedInUser(): AccountUser | null {
  return useAuthStore((s) => (s.token ? s.user : null));
}

/** Inicjały do awatara: z nazwy (dwa pierwsze słowa) albo pierwsza litera e-maila. */
export function initials(user: Pick<AccountUser, 'name' | 'email'> | null): string {
  if (!user) return '';
  const words = user.name.trim().split(/\s+/).filter(Boolean);
  const letters = words.length ? words.slice(0, 2).map((w) => [...w][0] ?? '') : [[...user.email][0] ?? ''];
  return letters.join('').toUpperCase();
}
