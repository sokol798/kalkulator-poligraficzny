/** Minimalne typy react-dom (tylko portal używany przez warstwę menu na webie). */
declare module 'react-dom' {
  import type { ReactNode, ReactPortal } from 'react';
  export function createPortal(children: ReactNode, container: Element | DocumentFragment): ReactPortal;
}
