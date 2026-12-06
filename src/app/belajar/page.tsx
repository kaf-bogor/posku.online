'use client';

import {
  Badge,
  Flex,
  Heading,
  SimpleGrid,
  Text,
  VStack,
  useColorModeValue,
} from '@chakra-ui/react';
import NextLink from 'next/link';
import { useEffect, useState } from 'react';

import { GRUP, MODULES } from '~/lib/belajar/modules';
import { getProgress } from '~/lib/belajar/progress';

export default function BelajarPage() {
  const cardBg = useColorModeValue('white', 'gray.800');
  const subColor = useColorModeValue('gray.600', 'gray.400');
  const iconBg = useColorModeValue('gray.100', 'gray.700');
  const titleColor = useColorModeValue('gray.800', 'gray.50');
  const [best, setBest] = useState<Record<string, number>>({});

  useEffect(() => {
    const progress = getProgress();
    const map: Record<string, number> = {};
    Object.entries(progress).forEach(([key, val]) => {
      const modul = key.split(':')[0];
      if (val.bestScore != null) {
        map[modul] = Math.max(map[modul] ?? 0, val.bestScore);
      }
    });
    setBest(map);
  }, []);

  return (
    <VStack align="stretch" spacing={6}>
      <VStack align="start" spacing={2}>
        <Text
          fontSize="10px"
          fontWeight={700}
          letterSpacing="0.12em"
          textTransform="uppercase"
          color="brand.600"
          _dark={{ color: 'brand.300' }}
        >
          Ruang belajar
        </Text>
        <Heading as="h1" size="xl" color={titleColor}>
          Belajar Yuk!
        </Heading>
        <Text color={subColor} fontSize="sm" lineHeight="1.6" maxW="52ch">
          Pilih modul untuk belajar bahasa Indonesia, matematika, IPA, IPS, dan
          sejarah Baghdad lewat materi interaktif serta latihan soal.
        </Text>
      </VStack>

      {GRUP.map((g) => (
        <VStack key={g.id} align="stretch" spacing={3}>
          <VStack align="start" spacing={0.5}>
            <Heading as="h2" size="md" color={titleColor}>
              {g.label}
            </Heading>
            <Text fontSize="xs" color={subColor}>
              {g.desc}
            </Text>
          </VStack>
          <SimpleGrid columns={{ base: 2, md: 3 }} spacing={3}>
            {MODULES.filter((m) => m.grup === g.id).map((m) => (
              <Flex
                key={m.id}
                as={NextLink}
                href={`/belajar/${m.id}`}
                direction="column"
                align="start"
                gap={3}
                bg={cardBg}
                borderRadius="card"
                p={{ base: 3.5, md: 4 }}
                boxShadow="soft"
                transition="transform 160ms ease, box-shadow 160ms ease"
                _hover={{ transform: 'translateY(-2px)', boxShadow: 'card' }}
                _active={{ transform: 'scale(0.99)' }}
              >
                <Flex
                  boxSize="44px"
                  align="center"
                  justify="center"
                  borderRadius="full"
                  bg={iconBg}
                  fontSize="22px"
                  flexShrink={0}
                >
                  {m.emoji}
                </Flex>

                <VStack align="start" spacing={1} flex={1}>
                  <Heading size="sm" color={titleColor} lineHeight="short">
                    {m.label}
                  </Heading>
                  <Text fontSize="xs" color={subColor} noOfLines={2}>
                    {m.desc}
                  </Text>
                </VStack>

                <VStack align="start" spacing={1.5} mt="auto">
                  {best[m.id] != null && (
                    <Badge colorScheme="green" variant="subtle">
                      Skor {best[m.id]}
                    </Badge>
                  )}
                  {m.world && (
                    <Badge colorScheme="brand" variant="subtle">
                      {m.world.label}
                    </Badge>
                  )}
                </VStack>
              </Flex>
            ))}
          </SimpleGrid>
        </VStack>
      ))}
    </VStack>
  );
}
