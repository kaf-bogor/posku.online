import type { Metadata } from 'next';

import { pageMetadata } from '~/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Hasil Kuis',
  description: 'Hasil kuis POSKU Kuttab Al-Fatih Bogor.',
  noIndex: true,
});

export default function QuizResultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
