/** Warstwa nad całym ekranem (menu rozwijane): na webie portal do <body>, Escape zamyka. */
import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { StyleSheet, View } from 'react-native';

export function Layer({ visible, onClose, label, children }: { visible: boolean; onClose: () => void; label: string; children: ReactNode }) {
  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, onClose]);
  if (!visible || typeof document === 'undefined') return null;
  return createPortal(
    <View role="dialog" aria-modal aria-label={label} style={styles.layer}>
      {children}
    </View>,
    document.body,
  );
}

const styles = StyleSheet.create({
  layer: { position: 'fixed' as 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 40 },
});
