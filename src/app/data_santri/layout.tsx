import type { Metadata } from 'next';

import { pageMetadata } from '~/lib/seo';

import DataSantriGate from './DataSantriGate';

export const metadata: Metadata = pageMetadata({
  title: 'Data Santri',
  description: 'Data santri Kuttab Al-Fatih Bogor (khusus pengurus POSKU).',
  noIndex: true,
});

export default function DataSantriLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DataSantriGate>{children}</DataSantriGate>;
}
