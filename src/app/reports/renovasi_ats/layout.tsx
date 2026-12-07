import type { Metadata } from 'next';

import { pageMetadata } from '~/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Laporan Renovasi Gedung',
  description: 'Laporan renovasi gedung Kuttab Al-Fatih Bogor 2025.',
  path: '/reports/renovasi_ats',
});

export default function ReportsRenovasiAtsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
