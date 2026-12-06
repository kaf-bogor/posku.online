'use client';

import { useParams } from 'next/navigation';

import { KisiMapelView } from '../../components/KisiKisi';

export default function KisiMapelPage() {
  const params = useParams<{ modul: string; mapel: string }>();
  return (
    <KisiMapelView setId={params?.modul ?? ''} mapelId={params?.mapel ?? ''} />
  );
}
