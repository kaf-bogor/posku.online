import type { Metadata } from 'next';

import { pageMetadata } from '~/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Tentang',
  description:
    'Tentang Persatuan Orangtua Santri (POSKU) Kuttab Al-Fatih Bogor.',
  path: '/tentang',
});

export default function TentangLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
