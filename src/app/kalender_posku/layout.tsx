import type { Metadata } from 'next';

import { pageMetadata } from '~/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Kalender POSKU',
  description:
    'Kalender kegiatan Persatuan Orangtua Santri Kuttab Al-Fatih Bogor.',
  path: '/kalender_posku',
});

export default function KalenderPoskuLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
