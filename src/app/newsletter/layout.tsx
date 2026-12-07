import type { Metadata } from 'next';

import { pageMetadata } from '~/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Newsletter',
  description: 'Arsip newsletter POSKU Kuttab Al-Fatih Bogor.',
  path: '/newsletter',
});

export default function NewsletterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
