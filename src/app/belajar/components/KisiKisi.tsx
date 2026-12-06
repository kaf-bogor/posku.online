'use client';

import {
  Badge,
  Box,
  Button,
  Center,
  Flex,
  HStack,
  Heading,
  SimpleGrid,
  Text,
  VStack,
  useColorModeValue,
} from '@chakra-ui/react';
import NextLink from 'next/link';
import { useCallback, useEffect, useState } from 'react';

import { soalCampuran, topikKuis } from '~/lib/belajar/kisiBase';
import {
  CAMPURAN,
  getMapel,
  getMapelList,
  getTopik,
  kisiHref,
} from '~/lib/belajar/kisiSet';
import type { Mapel } from '~/lib/belajar/kisiSet';
import { getModul } from '~/lib/belajar/modules';
import { getLevelProgress } from '~/lib/belajar/progress';
import type { ModulId } from '~/lib/types/belajar';

import { LabBody } from './LabModule';
import QuizPlayer from './QuizPlayer';

const JUMLAH = 10;

function useWarna() {
  return {
    cardBg: useColorModeValue('white', 'gray.800'),
    subColor: useColorModeValue('gray.600', 'gray.400'),
    soft: useColorModeValue('50', '900'),
    strong: useColorModeValue('600', '200'),
  };
}

function TidakAda() {
  return (
    <Center py={20}>
      <VStack spacing={3}>
        <Text color="gray.500">Halaman tidak ditemukan.</Text>
        <Button as={NextLink} href="/belajar" size="sm" colorScheme="brand">
          Kembali ke Belajar
        </Button>
      </VStack>
    </Center>
  );
}

/** Skor terbaik per topik ("<mapel>-<topik>") dari localStorage. */
function useSkor(setId: string, mapel: Mapel[]) {
  const [skor, setSkor] = useState<Record<string, number>>({});
  useEffect(() => {
    const map: Record<string, number> = {};
    mapel.forEach((m) =>
      [...m.topik.map((t) => t.id), CAMPURAN].forEach((id) => {
        const best = getLevelProgress(
          setId as ModulId,
          `${m.id}-${id}`
        ).bestScore;
        if (best != null) map[`${m.id}-${id}`] = best;
      })
    );
    setSkor(map);
  }, [setId, mapel]);
  return skor;
}

/** Judul halaman + tombol kembali ke tingkat di atasnya. */
function Kepala({
  balik,
  atas,
  judul,
  warna,
}: {
  balik: string;
  atas: string;
  judul: string;
  warna?: string;
}) {
  const { soft, strong } = useWarna();
  return (
    <Flex
      align="center"
      gap={3}
      bg={warna ? `${warna}.${soft}` : undefined}
      borderRadius="card"
      px={warna ? 4 : 0}
      py={warna ? 3 : 0}
    >
      <Button
        as={NextLink}
        href={balik}
        size="sm"
        variant="ghost"
        aria-label="Kembali"
      >
        ←
      </Button>
      <Box>
        <Text
          fontSize="xs"
          fontWeight={700}
          color={warna ? `${warna}.${strong}` : 'brand.500'}
        >
          {atas}
        </Text>
        <Text fontSize={warna ? 'sm' : 'xl'} fontWeight={800}>
          {judul}
        </Text>
      </Box>
    </Flex>
  );
}

/** /belajar/<set>: pilih mapel. */
export function KisiSetView({ setId }: { setId: string }) {
  const { cardBg, subColor, soft, strong } = useWarna();
  const meta = getModul(setId);
  const mapel = getMapelList(setId);
  const skor = useSkor(setId, mapel ?? []);
  if (!meta || !mapel) return <TidakAda />;

  return (
    <VStack align="stretch" spacing={5}>
      <VStack align="start" spacing={1}>
        <Button as={NextLink} href="/belajar" size="xs" variant="ghost" px={1}>
          ← Belajar
        </Button>
        <Heading size="xl" fontWeight="extrabold">
          {meta.emoji} {meta.label}
        </Heading>
        <Text color={subColor} fontSize="sm" lineHeight="1.6">
          {meta.desc}
        </Text>
      </VStack>
      <SimpleGrid columns={{ base: 2, md: 4 }} spacing={3}>
        {mapel.map((m) => {
          const selesai = m.topik.filter(
            (t) => skor[`${m.id}-${t.id}`] != null
          ).length;
          return (
            <Box
              key={m.id}
              as={NextLink}
              href={kisiHref(setId, m.id)}
              bg={cardBg}
              borderRadius="card"
              boxShadow="soft"
              p={3.5}
              transition="all 160ms ease"
              _hover={{
                transform: 'translateY(-2px)',
                bg: `${m.color}.${soft}`,
              }}
            >
              <Text fontSize="26px">{m.emoji}</Text>
              <Text
                fontWeight={800}
                fontSize="sm"
                color={`${m.color}.${strong}`}
              >
                {m.label}
              </Text>
              <Text fontSize="xs" color={subColor}>
                {m.topik.length} topik
                {selesai > 0 && ` · ⭐ ${selesai} dikerjakan`}
              </Text>
            </Box>
          );
        })}
      </SimpleGrid>
    </VStack>
  );
}

/** /belajar/<set>/<mapel>: daftar topik. */
export function KisiMapelView({
  setId,
  mapelId,
}: {
  setId: string;
  mapelId: string;
}) {
  const { cardBg, subColor, soft, strong } = useWarna();
  const meta = getModul(setId);
  const mapel = getMapel(setId, mapelId);
  const list = getMapelList(setId);
  const skor = useSkor(setId, list ?? []);
  if (!meta || !mapel) return <TidakAda />;
  const skorCampur = skor[`${mapel.id}-${CAMPURAN}`];

  return (
    <VStack align="stretch" spacing={4}>
      <Kepala
        balik={kisiHref(setId)}
        atas={`${meta.emoji} ${meta.label}`}
        judul={`${mapel.emoji} ${mapel.label}`}
      />
      <Box
        bg={cardBg}
        borderRadius="card"
        boxShadow="card"
        p={{ base: 3, md: 4 }}
      >
        <VStack align="stretch" spacing={1}>
          {mapel.topik.map((t, i) => {
            const best = skor[`${mapel.id}-${t.id}`];
            return (
              <HStack
                key={t.id}
                as={NextLink}
                href={kisiHref(setId, mapel.id, t.id)}
                spacing={3}
                px={3}
                py={2.5}
                borderRadius="xl"
                _hover={{ bg: `${mapel.color}.${soft}` }}
                transition="background 140ms ease"
              >
                <Flex
                  boxSize="28px"
                  flexShrink={0}
                  align="center"
                  justify="center"
                  borderRadius="full"
                  bg={`${mapel.color}.${soft}`}
                  color={`${mapel.color}.${strong}`}
                  fontWeight={800}
                  fontSize="sm"
                >
                  {i + 1}
                </Flex>
                <Text fontSize="sm" flex={1}>
                  {t.label}
                </Text>
                {t.lab && (
                  <Badge colorScheme="purple" variant="subtle">
                    interaktif
                  </Badge>
                )}
                {best != null && (
                  <Badge colorScheme="green" variant="subtle">
                    ⭐ {best}
                  </Badge>
                )}
                <Text color={subColor}>›</Text>
              </HStack>
            );
          })}
        </VStack>
        {topikKuis(mapel).length > 1 && (
          <Button
            as={NextLink}
            href={kisiHref(setId, mapel.id, CAMPURAN)}
            mt={3}
            w="full"
            colorScheme={mapel.color}
            variant="outline"
          >
            🎲 Campuran semua topik {mapel.label}
            {skorCampur != null && ` · ⭐ ${skorCampur}`}
          </Button>
        )}
      </Box>
    </VStack>
  );
}

/** /belajar/<set>/<mapel>/<topik>: kuis (atau lab interaktif). */
export function KisiTopikView({
  setId,
  mapelId,
  topikId,
}: {
  setId: string;
  mapelId: string;
  topikId: string;
}) {
  const hit = getTopik(setId, mapelId, topikId);
  const mapel = hit?.mapel;
  const topik = hit?.topik;

  const makeSoal = useCallback(() => {
    if (!mapel) return [];
    if (!topik) return soalCampuran(mapel, JUMLAH);
    return topik.make?.(JUMLAH) ?? [];
  }, [mapel, topik]);

  if (!getModul(setId) || !mapel) return <TidakAda />;
  const judul = topik ? topik.label : 'Campuran semua topik';
  const progressKey = `${mapel.id}-${topikId}`;

  return (
    <VStack align="stretch" spacing={4}>
      <Kepala
        balik={kisiHref(setId, mapel.id)}
        atas={`${mapel.emoji} ${mapel.label}`}
        judul={judul}
        warna={mapel.color}
      />
      {topik?.lab ? (
        <LabBody lab={topik.lab} modulId={topik.lab} />
      ) : (
        <QuizPlayer
          key={progressKey}
          modulId={setId as ModulId}
          level="mudah"
          progressKey={progressKey}
          makeSoal={makeSoal}
        />
      )}
    </VStack>
  );
}
