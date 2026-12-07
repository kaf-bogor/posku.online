import type { Metadata } from 'next';

import { pageMetadata } from '~/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Wakaf ATS',
  description: 'Program wakaf ATS Kuttab Al-Fatih Bogor bersama POSKU.',
  path: '/amal/wakaf_ats',
});

export default function AmalWakafAtsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
