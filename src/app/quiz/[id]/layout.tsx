import type { Metadata } from 'next';

import { pageMetadata } from '~/lib/seo';

type Props = {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return pageMetadata({
    title: 'Kuis',
    description: 'Ikuti kuis interaktif POSKU Kuttab Al-Fatih Bogor.',
    path: `/quiz/${id}`,
  });
}

export default function QuizDetailLayout({ children }: Props) {
  return children;
}
