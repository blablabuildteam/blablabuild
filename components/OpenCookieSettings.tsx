'use client';

import type { ReactNode } from 'react';

export const OPEN_COOKIE_SETTINGS = 'openCookieSettings';

/** Reopens the cookie banner with the current choices, so consent is as easy to withdraw as to give. */
export default function OpenCookieSettings({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS))}>
      {children}
    </button>
  );
}
