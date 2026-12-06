'use client';

import {
  Badge,
  Box,
  Button,
  Flex,
  HStack,
  SimpleGrid,
  Text,
  VStack,
  useColorModeValue,
} from '@chakra-ui/react';
import { useCallback, useEffect, useState } from 'react';

import { MAPEL, soalCampuran } from '~/lib/belajar/kisiKisi';
import type { Mapel } from '~/lib/belajar/kisiKisi';
import { getLevelProgress } from '~/lib/belajar/progress';
import type { ModulId } from '~/lib/types/belajar';

import QuizPlayer from './QuizPlayer';

const CAMPUR = 'campur';
const JUMLAH = 10;

export default function KisiKisiLab({ modulId }: { modulId: ModulId }) {
  const [mapelId, setMapelId] = useState<Mapel['id']>('ips');
  const [topikId, setTopikId] = useState<string | null>(null);
  const [skor, setSkor] = useState<Record<string, number>>({});

  const cardBg = useColorModeValue('white', 'gray.800');
  const subColor = useColorModeValue('gray.600', 'gray.400');
  const soft = useColorModeValue('50', '900');
  const strong = useColorModeValue('600', '200');

  const mapel = MAPEL.find((m) => m.id === mapelId)!;
  const topik = mapel.topik.find((t) => t.id === topikId);
  const progressKey = topikId ? `${mapel.id}-${topikId}` : '';
  const skorCampur = skor[`${mapel.id}-${CAMPUR}`];

  // Baca skor terbaik tiap topik saat kembali ke daftar.
  useEffect(() => {
    if (topikId) return;
    const map: Record<string, number> = {};
    MAPEL.forEach((m) =>
      [...m.topik.map((t) => t.id), CAMPUR].forEach((id) => {
        const best = getLevelProgress(modulId, `${m.id}-${id}`).bestScore;
        if (best != null) map[`${m.id}-${id}`] = best;
      })
    );
    setSkor(map);
  }, [modulId, topikId]);

  const makeSoal = useCallback(
    () =>
      topikId === CAMPUR
        ? soalCampuran(mapel, JUMLAH)
        : (topik?.make(JUMLAH) ?? []),
    [mapel, topik, topikId]
  );

  if (topikId) {
    return (
      <VStack align="stretch" spacing={4}>
        <Flex
          align="center"
          gap={3}
          bg={`${mapel.color}.${soft}`}
          borderRadius="card"
          px={4}
          py={3}
        >
          <Button size="sm" variant="ghost" onClick={() => setTopikId(null)}>
            ←
          </Button>
          <Box>
            <Text
              fontSize="xs"
              fontWeight={700}
              color={`${mapel.color}.${strong}`}
            >
              {mapel.emoji} {mapel.label}
            </Text>
            <Text fontSize="sm" fontWeight="bold">
              {topikId === CAMPUR ? 'Campuran semua topik' : topik?.label}
            </Text>
          </Box>
        </Flex>
        <QuizPlayer
          key={progressKey}
          modulId={modulId}
          level="mudah"
          progressKey={progressKey}
          makeSoal={makeSoal}
        />
      </VStack>
    );
  }

  return (
    <VStack align="stretch" spacing={4}>
      <SimpleGrid columns={{ base: 2, md: 4 }} spacing={3}>
        {MAPEL.map((m) => {
          const on = m.id === mapelId;
          return (
            <Box
              key={m.id}
              as="button"
              type="button"
              onClick={() => setMapelId(m.id)}
              textAlign="left"
              bg={on ? `${m.color}.${soft}` : cardBg}
              borderRadius="card"
              boxShadow={on ? undefined : 'soft'}
              sx={{
                boxShadow: on
                  ? `0 0 0 2px var(--chakra-colors-${m.color}-300)`
                  : undefined,
              }}
              p={3.5}
              transition="all 160ms ease"
              _hover={{ transform: 'translateY(-2px)' }}
            >
              <Text fontSize="24px">{m.emoji}</Text>
              <Text
                fontWeight={800}
                fontSize="sm"
                color={on ? `${m.color}.${strong}` : undefined}
              >
                {m.label}
              </Text>
              <Text fontSize="xs" color={subColor}>
                {m.topik.length} topik
              </Text>
            </Box>
          );
        })}
      </SimpleGrid>

      <Box
        bg={cardBg}
        borderRadius="card"
        boxShadow="card"
        p={{ base: 3, md: 4 }}
      >
        <Text fontSize="sm" fontWeight="bold" mb={3} px={1}>
          {mapel.emoji} Pilih topik {mapel.label}
        </Text>
        <VStack align="stretch" spacing={2}>
          {mapel.topik.map((t, i) => {
            const best = skor[`${mapel.id}-${t.id}`];
            return (
              <HStack
                key={t.id}
                as="button"
                type="button"
                onClick={() => setTopikId(t.id)}
                spacing={3}
                px={3}
                py={2.5}
                borderRadius="xl"
                textAlign="left"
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
        <Button
          mt={3}
          w="full"
          colorScheme={mapel.color}
          variant="outline"
          onClick={() => setTopikId(CAMPUR)}
        >
          🎲 Campuran semua topik {mapel.label}
          {skorCampur != null && ` · ⭐ ${skorCampur}`}
        </Button>
      </Box>
    </VStack>
  );
}
