'use client';

import { useParams } from 'next/navigation';

import { KisiTopikView } from '../../../components/KisiKisi';

export default function KisiTopikPage() {
  const params = useParams<{ modul: string; mapel: string; topik: string }>();
  return (
    <KisiTopikView
      setId={params?.modul ?? ''}
      mapelId={params?.mapel ?? ''}
      topikId={params?.topik ?? ''}
    />
  );
}
