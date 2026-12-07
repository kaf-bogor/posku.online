import type { Metadata } from 'next';

import { pageMetadata } from '~/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Links',
  description: 'Kumpulan tautan penting POSKU Kuttab Al-Fatih Bogor.',
  path: '/links',
});

export default function LinksLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
