'use client';

import {
  Box,
  Flex,
  HStack,
  SimpleGrid,
  Text,
  VStack,
  Wrap,
  WrapItem,
  useColorModeValue,
} from '@chakra-ui/react';

import type {
  BagianKalimat,
  PeranKata,
  WaktuLangit,
} from '~/lib/types/belajar';

import { anim, fade } from './anim';
import { Kesimpulan } from './VisualMatematika';

// ---------- barisan bilangan (maju / mundur) ----------
export function VisualGarisBilangan({
  angka,
  sorot,
}: {
  angka: number[];
  sorot: number;
}) {
  const plain = useColorModeValue('gray.100', 'whiteAlpha.200');
  const maju = angka[1] > angka[0];
  const step = 380;
  return (
    <Box>
      <Flex align="center" justify="center" wrap="wrap" gap={1}>
        {angka.map((n, i) => (
          <HStack key={n} spacing={1}>
            {i > 0 && (
              <Text
                fontSize="xs"
                fontWeight={800}
                color={maju ? 'green.400' : 'orange.400'}
                style={{ animation: fade(i * step - 120) }}
              >
                {maju ? '+1→' : '−1→'}
              </Text>
            )}
            <Flex
              boxSize="40px"
              borderRadius="full"
              align="center"
              justify="center"
              fontWeight={800}
              bg={i === sorot ? 'yellow.300' : plain}
              color={i === sorot ? 'gray.900' : undefined}
              boxShadow={
                i === sorot ? '0 0 0 3px rgba(214,158,46,0.6)' : 'none'
              }
              style={{ animation: anim(i, step) }}
            >
              {n}
            </Flex>
          </HStack>
        ))}
      </Flex>
      <Kesimpulan delay={angka.length * step + 200}>
        {maju ? 'Maju' : 'Mundur'}: tiap langkah{' '}
        {maju ? 'bertambah' : 'berkurang'} 1. Bilangan yang hilang adalah{' '}
        <b>{angka[sorot]}</b>.
      </Kesimpulan>
    </Box>
  );
}

// ---------- pasangan bilangan ----------
export function VisualPasanganBilangan({
  total,
  a,
}: {
  total: number;
  a: number;
}) {
  const b = total - a;
  const step = 90;
  return (
    <Box>
      <SimpleGrid columns={5} spacing={2} maxW="230px" mx="auto">
        {Array.from({ length: total }, (_, i) => (
          <Box
            // eslint-disable-next-line react/no-array-index-key
            key={i}
            boxSize="34px"
            borderRadius="full"
            bg={i < a ? 'blue.400' : 'orange.300'}
            style={{ animation: anim(i < a ? i : i + 4, step) }}
          />
        ))}
      </SimpleGrid>
      <HStack
        justify="center"
        mt={3}
        fontWeight={800}
        fontSize="lg"
        style={{ animation: fade((total + 4) * step) }}
      >
        <Text color="blue.400">{a}</Text>
        <Text>+</Text>
        <Text color="orange.400">{b}</Text>
        <Text>= {total}</Text>
      </HStack>
      <Kesimpulan delay={(total + 6) * step}>
        Ada {a} titik biru. Kurang <b>{b}</b> titik oranye lagi supaya genap{' '}
        {total}.
      </Kesimpulan>
    </Box>
  );
}

// ---------- menghitung benda ----------
export function VisualBenda({
  a,
  b,
  op,
  emoji,
}: {
  a: number;
  b: number;
  op: '+' | '-';
  emoji: string;
}) {
  const step = 110;
  const hasil = op === '+' ? a + b : a - b;
  if (op === '+') {
    return (
      <Box>
        <Wrap spacing={1} justify="center" fontSize="24px">
          {Array.from({ length: a }, (_, i) => (
            // eslint-disable-next-line react/no-array-index-key
            <WrapItem key={`a${i}`} style={{ animation: anim(i, step) }}>
              {emoji}
            </WrapItem>
          ))}
          <WrapItem
            fontWeight={800}
            px={1}
            style={{ animation: fade(a * step) }}
          >
            +
          </WrapItem>
          {Array.from({ length: b }, (_, i) => (
            // eslint-disable-next-line react/no-array-index-key
            <WrapItem
              key={`b${i}`}
              style={{ animation: anim(a + 1 + i, step) }}
            >
              {emoji}
            </WrapItem>
          ))}
        </Wrap>
        <Kesimpulan delay={(a + b + 2) * step}>
          Hitung semuanya: {a} + {b} = <b>{hasil}</b>.
        </Kesimpulan>
      </Box>
    );
  }
  return (
    <Box>
      <Wrap spacing={1} justify="center" fontSize="24px">
        {Array.from({ length: a }, (_, i) => {
          const coret = i >= a - b;
          return (
            // eslint-disable-next-line react/no-array-index-key
            <WrapItem
              key={i}
              position="relative"
              style={{ animation: anim(i, step) }}
            >
              <Box
                style={
                  coret
                    ? {
                        animation: `sv-fade 300ms ease ${(a + i) * step}ms reverse both`,
                      }
                    : undefined
                }
                opacity={coret ? 0.25 : 1}
              >
                {emoji}
              </Box>
              {coret && (
                <Text
                  position="absolute"
                  inset={0}
                  textAlign="center"
                  fontSize="20px"
                  style={{ animation: anim(a + i, step) }}
                >
                  ❌
                </Text>
              )}
            </WrapItem>
          );
        })}
      </Wrap>
      <Kesimpulan delay={(2 * a + 2) * step}>
        Dari {a}, coret {b}. Sisanya <b>{hasil}</b>: {a} − {b} = {hasil}.
      </Kesimpulan>
    </Box>
  );
}

// ---------- bagian kalimat ----------
const PERAN: Record<PeranKata, { warna: string; label: string; ket: string }> =
  {
    S: { warna: 'blue', label: 'S', ket: 'Subjek = pelaku' },
    P: { warna: 'green', label: 'P', ket: 'Predikat = pekerjaan' },
    O: { warna: 'orange', label: 'O', ket: 'Objek = yang dikenai' },
    K: { warna: 'purple', label: 'K', ket: 'Keterangan' },
    sambung: { warna: 'pink', label: 'sambung', ket: 'Kata sambung' },
    benda: { warna: 'teal', label: 'benda', ket: 'Kata benda' },
    sifat: { warna: 'yellow', label: 'sifat', ket: 'Kata sifat' },
  };

export function VisualKalimat({
  bagian,
  judul,
}: {
  bagian: BagianKalimat[];
  judul?: string;
}) {
  const plain = useColorModeValue('gray.100', 'whiteAlpha.200');
  const soft = useColorModeValue('100', '800');
  const step = 350;
  const dipakai = Array.from(
    new Set(bagian.map((b) => b.peran).filter(Boolean))
  ) as PeranKata[];
  return (
    <Box>
      {judul && (
        <Text fontSize="xs" fontWeight={700} mb={2} textAlign="center">
          {judul}
        </Text>
      )}
      <Flex justify="center" wrap="wrap" gap={2}>
        {bagian.map((b, i) => {
          const p = b.peran ? PERAN[b.peran] : null;
          return (
            // eslint-disable-next-line react/no-array-index-key
            <VStack key={i} spacing={1} style={{ animation: anim(i, step) }}>
              <Box
                px={3}
                py={1.5}
                borderRadius="lg"
                fontWeight={800}
                bg={p ? `${p.warna}.${soft}` : plain}
                boxShadow={
                  p ? `0 0 0 2px var(--chakra-colors-${p.warna}-400)` : 'none'
                }
              >
                {b.teks}
              </Box>
              <Text
                fontSize="10px"
                fontWeight={800}
                color={p ? `${p.warna}.400` : 'transparent'}
                minH="14px"
              >
                {p?.label ?? '·'}
              </Text>
            </VStack>
          );
        })}
      </Flex>
      {dipakai.length > 0 && (
        <Kesimpulan delay={bagian.length * step + 200}>
          {dipakai.map((p, i) => (
            <Text as="span" key={p}>
              {i > 0 && ' · '}
              <Text as="span" fontWeight={800} color={`${PERAN[p].warna}.400`}>
                {PERAN[p].label}
              </Text>{' '}
              {PERAN[p].ket.replace(
                /^[^=]*= /,
                PERAN[p].ket.includes('=') ? '= ' : ''
              )}
            </Text>
          ))}
        </Kesimpulan>
      )}
    </Box>
  );
}

// ---------- langit lima waktu ----------
const WAKTU: {
  id: WaktuLangit;
  label: string;
  bg: string;
  ikon: string;
  ufuk: string;
}[] = [
  {
    id: 'subuh',
    label: 'Subuh',
    bg: 'linear-gradient(#1A365D, #2C5282 70%, #E2E8F0)',
    ikon: '✨',
    ufuk: 'timur',
  },
  {
    id: 'zuhur',
    label: 'Zuhur',
    bg: 'linear-gradient(#3182CE, #90CDF4)',
    ikon: '☀️',
    ufuk: '',
  },
  {
    id: 'asar',
    label: 'Asar',
    bg: 'linear-gradient(#4299E1, #BEE3F8)',
    ikon: '🌤️',
    ufuk: '',
  },
  {
    id: 'magrib',
    label: 'Magrib',
    bg: 'linear-gradient(#553C9A, #DD6B20 65%, #E53E3E)',
    ikon: '🌇',
    ufuk: 'barat',
  },
  {
    id: 'isya',
    label: 'Isya',
    bg: 'linear-gradient(#1A202C, #2A4365)',
    ikon: '🌙',
    ufuk: '',
  },
];

const KET_LANGIT: Record<WaktuLangit, string> = {
  subuh: 'Subuh dimulai saat fajar (cahaya putih) muncul di langit timur.',
  fajar:
    'Fajar = cahaya putih di langit timur sebelum matahari terbit. Tanda masuk waktu Subuh.',
  zuhur: 'Zuhur: matahari tepat di atas lalu mulai condong ke barat.',
  asar: 'Asar: matahari makin condong ke barat, bayangan memanjang.',
  magrib:
    'Magrib: setelah matahari terbenam, selama mega merah (syafaq) masih terlihat.',
  syafaq:
    'Syafaq = mega merah di langit barat setelah matahari terbenam. Selama masih terlihat, itu waktu Magrib.',
  isya: 'Isya: setelah syafaq (mega merah) hilang dan langit gelap.',
  siang: 'Siang: terang oleh matahari, waktunya bekerja dan belajar.',
  malam: 'Malam: gelap, waktunya beristirahat dan tidur.',
};

function sorotWaktu(sorot: WaktuLangit): WaktuLangit[] {
  if (sorot === 'fajar') return ['subuh'];
  if (sorot === 'syafaq') return ['magrib'];
  if (sorot === 'siang') return ['zuhur', 'asar'];
  if (sorot === 'malam') return ['isya'];
  return [sorot];
}

export function VisualLangit({ sorot }: { sorot: WaktuLangit }) {
  const on = sorotWaktu(sorot);
  const step = 220;
  return (
    <Box>
      <SimpleGrid columns={5} spacing={1.5}>
        {WAKTU.map((w, i) => {
          const aktif = on.includes(w.id);
          return (
            <VStack key={w.id} spacing={1} style={{ animation: anim(i, step) }}>
              <Flex
                w="100%"
                h="64px"
                borderRadius="lg"
                align="center"
                justify="center"
                fontSize="22px"
                position="relative"
                style={{ background: w.bg }}
                opacity={aktif ? 1 : 0.45}
                boxShadow={
                  aktif ? '0 0 0 3px var(--chakra-colors-yellow-400)' : 'none'
                }
              >
                {w.ikon}
                {aktif && w.ufuk && (
                  <Text
                    position="absolute"
                    bottom="2px"
                    fontSize="8px"
                    fontWeight={800}
                    color="white"
                  >
                    {w.id === 'subuh' ? 'fajar ↑' : 'syafaq'}
                  </Text>
                )}
              </Flex>
              <Text fontSize="10px" fontWeight={aktif ? 800 : 600}>
                {w.label}
              </Text>
            </VStack>
          );
        })}
      </SimpleGrid>
      <Kesimpulan delay={WAKTU.length * step + 200}>
        {KET_LANGIT[sorot]}
      </Kesimpulan>
    </Box>
  );
}

// ---------- pertumbuhan biji ----------
const TAHAP = [
  { ikon: '🫘', label: 'Biji' },
  { ikon: '🌱', label: 'Berkecambah' },
  { ikon: '🌿', label: 'Tanaman muda' },
  { ikon: '🪴', label: 'Tumbuh besar' },
  { ikon: '🌷', label: 'Berbunga' },
];

export function VisualTumbuhBiji({ sorot }: { sorot: number }) {
  const plain = useColorModeValue('gray.50', 'whiteAlpha.100');
  const step = 420;
  return (
    <Box>
      <Flex align="end" justify="center" gap={1}>
        {TAHAP.map((t, i) => (
          <HStack key={t.label} spacing={1} align="center">
            {i > 0 && (
              <Text
                fontSize="xs"
                color="gray.400"
                style={{ animation: fade(i * step - 150) }}
              >
                →
              </Text>
            )}
            <VStack
              spacing={0}
              px={1}
              py={1.5}
              borderRadius="lg"
              bg={i === sorot ? 'green.100' : plain}
              color={i === sorot ? 'gray.900' : undefined}
              boxShadow={
                i === sorot
                  ? '0 0 0 2px var(--chakra-colors-green-400)'
                  : 'none'
              }
              style={{ animation: anim(i, step) }}
            >
              <Text fontSize={`${20 + i * 3}px`} lineHeight={1.2}>
                {t.ikon}
              </Text>
              <Text
                fontSize="9px"
                fontWeight={700}
                textAlign="center"
                lineHeight={1.1}
              >
                {t.label}
              </Text>
            </VStack>
          </HStack>
        ))}
      </Flex>
      <Kesimpulan delay={TAHAP.length * step + 200}>
        Biji → berkecambah → tanaman muda → tumbuh besar → berbunga. Tumbuh
        butuh tanah, air, dan cahaya matahari.
      </Kesimpulan>
    </Box>
  );
}
