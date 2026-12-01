import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Preview · blablabuild',
  robots: { index: false, follow: false, nocache: true },
};

export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  return children;
}
