import type { Metadata } from 'next';

import { pageMetadata } from '~/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Masuk Kuis',
  description: 'Masuk untuk mengikuti kuis POSKU Kuttab Al-Fatih Bogor.',
  path: '/quiz/auth',
  noIndex: true,
});

export default function QuizAuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
