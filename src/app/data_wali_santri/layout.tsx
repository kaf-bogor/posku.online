import type { Metadata } from 'next';

import { pageMetadata } from '~/lib/seo';

import DataWaliSantriGate from './DataWaliSantriGate';

export const metadata: Metadata = pageMetadata({
  title: 'Data Wali Santri',
  description:
    'Data wali santri Kuttab Al-Fatih Bogor (khusus pengurus POSKU).',
  noIndex: true,
});

export default function DataWaliSantriLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DataWaliSantriGate>{children}</DataWaliSantriGate>;
}
