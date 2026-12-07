import type { Metadata } from 'next';

import { pageMetadata } from '~/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Riwayat Kuis',
  description: 'Riwayat kuis yang pernah Anda kerjakan.',
  path: '/quiz/history',
  noIndex: true,
});

export default function QuizHistoryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
