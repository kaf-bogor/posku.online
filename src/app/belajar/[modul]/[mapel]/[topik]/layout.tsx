import type { Metadata } from 'next';

import { getTopik } from '~/lib/belajar/kisiSet';
import { getModul } from '~/lib/belajar/modules';
import { pageMetadata } from '~/lib/seo';

type Props = {
  children: React.ReactNode;
  params: Promise<{ modul: string; mapel: string; topik: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { modul, mapel, topik } = await params;
  const set = getModul(modul);
  const hit = getTopik(modul, mapel, topik);
  const topikLabel = hit ? (hit.topik?.label ?? 'Campuran semua topik') : null;
  const title =
    [topikLabel, hit?.mapel.label, set?.label].filter(Boolean).join(' — ') ||
    'Belajar';

  return pageMetadata({
    title,
    description: topikLabel
      ? `Latihan soal ${topikLabel} (${hit?.mapel.label}) untuk santri Kuttab Al-Fatih Bogor.`
      : 'Latihan soal untuk santri Kuttab Al-Fatih Bogor.',
    path: `/belajar/${modul}/${mapel}/${topik}`,
  });
}

export default function BelajarTopikLayout({ children }: Props) {
  return children;
}
