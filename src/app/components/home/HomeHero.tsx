'use client';

import {
  Box,
  Button,
  Flex,
  Heading,
  Image,
  Text,
  VStack,
  useColorModeValue,
} from '@chakra-ui/react';
import { keyframes } from '@emotion/react';
import NextLink from 'next/link';

import { openChat } from '~/app/components/DataChatBox';
import type { KalenderEvent } from '~/lib/utils/kalender';
import { parseDateISO } from '~/lib/utils/kalender';

import { HERO_MIN_H, NAV_CLEAR } from './HomeSection';

// Masuk sekali saat halaman dimuat (bukan saat scroll).
const enter = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
`;
const breathe = keyframes`
  0%, 100% { opacity: 1; transform: scale(1); }
  50%      { opacity: 0.45; transform: scale(0.8); }
`;

function enterSx(delayMs: number) {
  return {
    animation: `${enter} 520ms cubic-bezier(.2,.7,.2,1) ${delayMs}ms both`,
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  };
}

function nextLabel(ev: KalenderEvent | undefined) {
  if (!ev) return null;
  const d = parseDateISO(ev.start);
  const when = d.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  return { name: ev.name, when };
}

/** Panah kecil penanda aksi utama (gaya tombol "arrow" hasil deal). */
function ArrowIcon() {
  return (
    <Box
      as="svg"
      viewBox="0 0 16 16"
      w="16px"
      h="16px"
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      transition="transform 160ms ease"
      sx={{
        '[role=group]:hover &, button:hover > &': {
          transform: 'translateX(3px)',
        },
      }}
    >
      <path d="M3 8h10M9 4l4 4-4 4" />
    </Box>
  );
}

export default function HomeHero({ next }: { next?: KalenderEvent }) {
  const card = useColorModeValue('white', 'gray.800');
  const hairline = useColorModeValue('gray.200', 'whiteAlpha.200');
  const label = nextLabel(next);

  return (
    <Flex
      as="section"
      aria-labelledby="hero-title"
      direction="column"
      minH={HERO_MIN_H}
      pt={{ base: 4, md: 6 }}
      pb={NAV_CLEAR}
      data-enter=""
      gap={6}
    >
      <VStack align="stretch" spacing={4}>
        <Heading
          as="h1"
          id="hero-title"
          fontSize={{ base: '40px', md: '48px' }}
          lineHeight="1.05"
          letterSpacing="-0.035em"
          fontWeight={400}
          sx={enterSx(0)}
        >
          Persatuan orang tua santri Kuttab Al-Fatih Bogor
        </Heading>
        <Text
          fontSize="17px"
          lineHeight="1.5"
          color="muted"
          maxW="40ch"
          sx={enterSx(80)}
        >
          Agenda kajian, kabar kegiatan, amal, dan ruang belajar untuk keluarga
          santri. Ada pertanyaan? TanyaPOSKU menjawab dari modul, kalender, dan
          isi situs ini.
        </Text>
        <VStack align="stretch" spacing={3} pt={1} sx={enterSx(160)}>
          <Button
            colorScheme="brand"
            size="lg"
            h="48px"
            rightIcon={<ArrowIcon />}
            onClick={openChat}
          >
            Tanya POSKU
          </Button>
          <Button
            as={NextLink}
            href="#agenda"
            variant="outline"
            size="lg"
            h="48px"
            borderColor={hairline}
          >
            Lihat agenda
          </Button>
        </VStack>
      </VStack>

      <Box
        position="relative"
        flex={1}
        minH="240px"
        borderRadius="card"
        overflow="hidden"
        sx={enterSx(240)}
      >
        <Image
          src="/images/home/penyambutan.jpg"
          alt="Asatidz Kuttab Al-Fatih menyambut santri di gerbang Kuttab"
          position="absolute"
          inset={0}
          w="100%"
          h="100%"
          objectFit="cover"
          objectPosition="12% 30%"
        />
        {label ? (
          <Box
            position="absolute"
            left={4}
            bottom={4}
            maxW="260px"
            bg={card}
            border="1px solid"
            borderColor={hairline}
            borderRadius="lg"
            px={3.5}
            py={2.5}
          >
            <Flex align="center" gap={2}>
              <Box
                w="7px"
                h="7px"
                borderRadius="full"
                bg="brand.400"
                sx={{
                  animation: `${breathe} 2.4s ease-in-out infinite`,
                  '@media (prefers-reduced-motion: reduce)': {
                    animation: 'none',
                  },
                }}
              />
              <Text fontSize="xs" color="muted">
                Kegiatan berikutnya
              </Text>
            </Flex>
            <Text fontSize="sm" fontWeight={600} mt={0.5} noOfLines={1}>
              {label.name}
            </Text>
            <Text fontSize="xs" color="muted">
              {label.when}
            </Text>
          </Box>
        ) : null}
      </Box>
    </Flex>
  );
}
