/** Bezpieczna nawigacja: działa także po wejściu na podstronę bezpośrednio z linku (pusty stos). */
import { router } from 'expo-router';

/** Adres kalkulatora poligraficznego (pod „/” jest ekran powitalny). */
export const CALC_ROUTE = '/poligraficzny' as const;
/** Wynik kalkulatora poligraficznego – osobna strona. */
export const RESULT_ROUTE = '/wynik' as const;

export function goBack(): void {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export function goHome(): void {
  if (router.canDismiss()) router.dismissAll();
  router.replace(CALC_ROUTE);
}
