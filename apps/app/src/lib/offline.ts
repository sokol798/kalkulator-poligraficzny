/** Rejestracja trybu offline (tylko opublikowana wersja web, pod ścieżką serwisu). */
import { Platform } from 'react-native';

import { SITE } from '@/config/site';

export function registerOffline(): void {
  if (Platform.OS !== 'web' || typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  const scope = new URL(SITE.url).pathname; // „/” – strona leży w głównym katalogu domeny
  if (!location.pathname.startsWith(scope) || location.hostname === 'localhost') return;
  const register = () => navigator.serviceWorker.register(`${scope}app-sw.js`, { scope }).catch(() => undefined);
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}
