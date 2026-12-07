import type { Metadata } from 'next';

import { getModul } from '~/lib/belajar/modules';
import { pageMetadata } from '~/lib/seo';

type Props = {
  children: React.ReactNode;
  params: Promise<{ modul: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { modul } = await params;
  const meta = getModul(modul);

  return pageMetadata({
    title: meta ? `${meta.label} — Belajar` : 'Belajar',
    description:
      meta?.desc ||
      'Latihan soal dan modul belajar interaktif untuk santri Kuttab Al-Fatih Bogor.',
    path: `/belajar/${modul}`,
  });
}

export default function BelajarModulLayout({ children }: Props) {
  return children;
}
