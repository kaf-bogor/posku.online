import type { Metadata } from 'next';

import { pageMetadata } from '~/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Acara',
  description: 'Agenda dan acara POSKU serta Kuttab Al-Fatih Bogor.',
  path: '/events',
});

export default function EventsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
