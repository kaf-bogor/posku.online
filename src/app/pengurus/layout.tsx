import type { Metadata } from 'next';

import { pageMetadata } from '~/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Pengurus',
  description:
    'Susunan pengurus Persatuan Orangtua Santri Kuttab Al-Fatih Bogor.',
  path: '/pengurus',
});

export default function PengurusLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
