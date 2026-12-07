import type { Metadata } from 'next';

import { pageMetadata } from '~/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Laporan Wakaf ATS',
  description: 'Laporan program wakaf ATS Kuttab Al-Fatih Bogor.',
  path: '/reports/wakaf_ats',
});

export default function ReportsWakafAtsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
