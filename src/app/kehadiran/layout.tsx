import type { Metadata } from 'next';

import { pageMetadata } from '~/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Kehadiran',
  description: 'Daftar hadir acara POSKU Kuttab Al-Fatih Bogor.',
  path: '/kehadiran',
});

export default function KehadiranLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
