'use client';

import {
  Box,
  Button,
  Flex,
  Heading,
  Image,
  Text,
  useColorModeValue,
} from '@chakra-ui/react';
import { keyframes } from '@emotion/react';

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
      pt={{ base: 2, md: 4 }}
      pb={NAV_CLEAR}
      data-enter=""
    >
      {/* Judul tetap ada untuk pembaca layar & mesin pencari; tampilan
          hero sepenuhnya foto (nama POSKU sudah ada di header). */}
      <Heading as="h1" id="hero-title" srOnly>
        Persatuan orang tua santri Kuttab Al-Fatih Bogor
      </Heading>

      <Box
        position="relative"
        flex={1}
        minH="420px"
        borderRadius="card"
        overflow="hidden"
        sx={enterSx(0)}
      >
        <Image
          src="/images/home/penyambutan.jpg"
          alt="Asatidz Kuttab Al-Fatih menyambut santri di gerbang Kuttab"
          position="absolute"
          inset={0}
          w="100%"
          h="100%"
          objectFit="cover"
          objectPosition="22% 30%"
        />

        {/* Panel padat di bawah foto: kegiatan berikutnya + aksi utama. */}
        <Box
          position="absolute"
          left={3}
          right={3}
          bottom={3}
          bg={card}
          border="1px solid"
          borderColor={hairline}
          borderRadius="xl"
          p={3.5}
          sx={enterSx(160)}
        >
          {label ? (
            <Box mb={3}>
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
              <Text fontSize="md" fontWeight={600} mt={0.5} noOfLines={1}>
                {label.name}
              </Text>
              <Text fontSize="sm" color="muted">
                {label.when}
              </Text>
            </Box>
          ) : null}
          <Button
            colorScheme="brand"
            size="lg"
            h="48px"
            w="100%"
            rightIcon={<ArrowIcon />}
            onClick={openChat}
          >
            Tanya POSKU
          </Button>
        </Box>
      </Box>
    </Flex>
  );
}
