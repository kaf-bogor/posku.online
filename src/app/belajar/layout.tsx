import type { Metadata } from 'next';

import { pageMetadata } from '~/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Belajar',
  description:
    'Latihan soal, kisi-kisi ujian, dan modul belajar interaktif untuk santri Kuttab Al-Fatih Bogor.',
  path: '/belajar',
});

export default function BelajarLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
