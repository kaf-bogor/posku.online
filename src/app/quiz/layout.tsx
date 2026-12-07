import type { Metadata } from 'next';

import { pageMetadata } from '~/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Kuis',
  description: 'Kuis interaktif POSKU Kuttab Al-Fatih Bogor.',
  path: '/quiz',
});

export default function QuizLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
