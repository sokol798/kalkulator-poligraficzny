/** Bezpieczna nawigacja: działa także po wejściu na podstronę bezpośrednio z linku (pusty stos). */
import { router } from 'expo-router';

export function goBack(): void {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export function goHome(): void {
  if (router.canDismiss()) router.dismissAll();
  router.replace('/');
}
