import type { Metadata } from 'next';

import { pageMetadata } from '~/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Amal',
  description:
    'Program amal POSKU Kuttab Al-Fatih Bogor. Salurkan infaq, sedekah, dan wakaf untuk santri dan kuttab.',
  path: '/amal',
});

export default function AmalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
