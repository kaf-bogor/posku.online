import type { Metadata } from 'next';

import { getMapel } from '~/lib/belajar/kisiSet';
import { getModul } from '~/lib/belajar/modules';
import { pageMetadata } from '~/lib/seo';

type Props = {
  children: React.ReactNode;
  params: Promise<{ modul: string; mapel: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { modul, mapel } = await params;
  const set = getModul(modul);
  const m = getMapel(modul, mapel);
  const title = [m?.label, set?.label].filter(Boolean).join(' — ') || 'Belajar';

  return pageMetadata({
    title,
    description: m
      ? `Latihan soal ${[m.label, set?.label].filter(Boolean).join(' ')} per topik untuk santri Kuttab Al-Fatih Bogor.`
      : 'Latihan soal per mapel untuk santri Kuttab Al-Fatih Bogor.',
    path: `/belajar/${modul}/${mapel}`,
  });
}

export default function BelajarMapelLayout({ children }: Props) {
  return children;
}
