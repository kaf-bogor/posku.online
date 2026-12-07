import type { Metadata } from 'next';

import { pageMetadata } from '~/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Kalender Akademik',
  description:
    'Kalender akademik Kuttab Al-Fatih Bogor: jadwal belajar, ujian, dan libur santri.',
  path: '/kalender_akademik',
});

export default function KalenderAkademikLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
