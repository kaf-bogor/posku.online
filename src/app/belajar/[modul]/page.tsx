'use client';

import { Button, Center, Spinner, Text, VStack } from '@chakra-ui/react';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

import BelajarModule from '../components/BelajarModule';
import { KisiSetView } from '../components/KisiKisi';
import LabModule from '../components/LabModule';
import { ALIAS, getModul, isModulId } from '~/lib/belajar/modules';
import type { LevelId, MateriStep } from '~/lib/types/belajar';

type MateriMap = Record<LevelId, MateriStep[]>;

export default function BelajarModulPage() {
  const params = useParams<{ modul: string }>();
  const modulId = params?.modul ?? '';
  const meta = getModul(modulId);
  const router = useRouter();
  const alias = ALIAS[modulId];

  const [materi, setMateri] = useState<MateriMap | null>(null);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setError(false);
    setMateri(null);
    try {
      const res = await fetch(
        `/api/belajar/materi?modul=${encodeURIComponent(modulId)}`
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { materi?: MateriMap };
      if (!data.materi) throw new Error('kosong');
      setMateri(data.materi);
    } catch {
      setError(true);
    }
  }, [modulId]);

  useEffect(() => {
    if (isModulId(modulId) && !meta?.lab) load();
  }, [modulId, meta?.lab, load]);

  // URL lama (mis. /belajar/kisi-kisi) dipindah ke alamat baru.
  useEffect(() => {
    if (alias) router.replace(alias);
  }, [alias, router]);

  if (alias) {
    return (
      <Center py={20}>
        <Spinner size="lg" color="brand.500" />
      </Center>
    );
  }

  if (!meta || !isModulId(modulId)) {
    return (
      <Center py={20}>
        <Text color="gray.500">Modul tidak ditemukan.</Text>
      </Center>
    );
  }

  if (meta.lab === 'kisi-kisi') return <KisiSetView setId={meta.id} />;
  if (meta.lab) return <LabModule modul={meta} />;

  if (error) {
    return (
      <Center py={20}>
        <VStack spacing={3}>
          <Text color="gray.500">Gagal memuat materi.</Text>
          <Button size="sm" colorScheme="brand" onClick={load}>
            Coba Lagi
          </Button>
        </VStack>
      </Center>
    );
  }

  if (!materi) {
    return (
      <Center py={20}>
        <VStack spacing={3}>
          <Spinner size="lg" color="brand.500" />
          <Text fontSize="sm" color="gray.500">
            Memuat materi...
          </Text>
        </VStack>
      </Center>
    );
  }

  return <BelajarModule modul={meta} materi={materi} />;
}
