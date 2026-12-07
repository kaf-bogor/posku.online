import type { Metadata } from 'next';

import { pageMetadata } from '~/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Podcast',
  description: 'Podcast POSKU Kuttab Al-Fatih Bogor.',
  path: '/podcast',
});

export default function PodcastLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
