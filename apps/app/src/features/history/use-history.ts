/**
 * Historia widoczna dla tej osoby. Gdy konta są włączone, historia jest tylko dla zalogowanych – bez zalogowania
 * te funkcje zwracają „nic”, choć wpisy zapisane wcześniej zostają na urządzeniu (pojawią się po zalogowaniu).
 */
import { useMemberAccess } from '@/features/account/members';
import { useAppStore, type HistoryEntry } from '@/store/app-store';

const NONE: HistoryEntry[] = [];

export function useHistory(): HistoryEntry[] {
  const granted = useMemberAccess() === 'granted';
  const history = useAppStore((s) => s.history);
  return granted ? history : NONE;
}

/** Wpis historii odpowiadający bieżącemu obliczeniu (gdy jest zapisane). */
export function useCurrentEntry(): HistoryEntry | undefined {
  const granted = useMemberAccess() === 'granted';
  const entry = useAppStore((s) => (s.currentEntryId ? s.history.find((h) => h.id === s.currentEntryId) : undefined));
  return granted ? entry : undefined;
}
