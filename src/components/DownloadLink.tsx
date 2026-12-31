'use client';

import { type ReactNode, useSyncExternalStore } from 'react';
import { storeFor } from '@/lib/store';

const subscribe = () => () => {};
const storeForThisDevice = () => storeFor(navigator.userAgent);

/** On a phone this opens the right store. On a computer it jumps to the QR code at the foot of the page. */
export default function DownloadLink({ className, children }: { className?: string; children: ReactNode }) {
  const store = useSyncExternalStore(subscribe, storeForThisDevice, () => null);
  return store ? (
    <a className={className} href={store} target="_blank" rel="noopener">
      {children}
    </a>
  ) : (
    <a className={className} href="#tatah">
      {children}
    </a>
  );
}
