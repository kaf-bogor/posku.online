import type { Metadata } from 'next';

import { pageMetadata } from '~/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Laporan',
  description: 'Laporan kegiatan dan keuangan POSKU Kuttab Al-Fatih Bogor.',
  path: '/reports',
});

export default function ReportsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
