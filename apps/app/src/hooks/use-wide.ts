/**
 * Szeroki ekran (komputer, duży tablet poziomo): stałe menu boczne i układ w dwóch kolumnach.
 * Gotowy HTML jest budowany bez ekranu, więc pierwszy render zawsze zakłada telefon (bez błędu hydratacji);
 * właściwy układ ustawiamy zaraz po starcie w przeglądarce.
 */
import { useEffect, useState } from 'react';
import { useWindowDimensions } from 'react-native';

/** Od tej szerokości okna menu boczne jest stale widoczne. */
export const DOCK_NAV = 1100;
/** Od tej szerokości obszaru treści narzędzia układają się w dwie kolumny. */
export const TWO_COLUMNS = 900;

export function useWindowWidth(): number {
  const { width } = useWindowDimensions();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready ? width : 0;
}

/** Stałe menu boczne (zamiast wysuwanej szuflady). */
export function useDockedNav(): boolean {
  return useWindowWidth() >= DOCK_NAV;
}

/** Szerokość obszaru treści (okno minus stałe menu). */
export function useContentWidth(): number {
  const w = useWindowWidth();
  return w >= DOCK_NAV ? w - SIDE_NAV_WIDTH : w;
}

/** Dwie kolumny w narzędziach. */
export function useWide(): boolean {
  return useContentWidth() >= TWO_COLUMNS;
}

export const SIDE_NAV_WIDTH = 296;
