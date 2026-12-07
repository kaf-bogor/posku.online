import type { Metadata } from 'next';

import { pageMetadata } from '~/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Terima Kasih',
  description:
    'Jazakumullahu khairan atas amal Anda untuk POSKU Kuttab Al-Fatih Bogor.',
  path: '/amal/terima_kasih',
  noIndex: true,
});

export default function AmalTerimaKasihLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
