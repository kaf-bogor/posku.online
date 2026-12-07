import type { Metadata } from 'next';

import { pageMetadata } from '~/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Muslimah Center',
  description: 'Muslimah Center POSKU Kuttab Al-Fatih Bogor.',
  path: '/muslimah_center',
});

export default function MuslimahCenterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
