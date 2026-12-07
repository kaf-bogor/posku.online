import type { Metadata } from 'next';

import { pageMetadata } from '~/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Berita',
  description: 'Berita terbaru POSKU dan Kuttab Al-Fatih Bogor.',
  path: '/news',
});

export default function NewsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
