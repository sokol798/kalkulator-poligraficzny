/** Warstwa nad całym ekranem (menu rozwijane): w aplikacji natywnej – przezroczysty Modal. */
import type { ReactNode } from 'react';
import { Modal } from 'react-native';

export function Layer({ visible, onClose, children }: { visible: boolean; onClose: () => void; label: string; children: ReactNode }) {
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      {children}
    </Modal>
  );
}
