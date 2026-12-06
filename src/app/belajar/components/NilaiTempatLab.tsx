'use client';

import {
  Box,
  Button,
  Flex,
  HStack,
  IconButton,
  Input,
  SimpleGrid,
  Text,
  VStack,
  Wrap,
  WrapItem,
  useColorModeValue,
} from '@chakra-ui/react';
import { useEffect, useMemo, useState } from 'react';

import { DIGIT_LEVEL, randInt } from '~/lib/belajar/labSoal';
import {
  TEMPAT,
  bentukPanjang,
  dariDigit,
  formatAngka,
  keDigit,
  terbilang,
} from '~/lib/belajar/nilaiTempat';
import { speak, useCanSpeak } from '~/lib/belajar/speak';
import type { LevelId } from '~/lib/types/belajar';

const START: Record<LevelId, number> = {
  mudah: 1234,
  sedang: 352_418,
  sulit: 2_406_157,
};

/** Warna lembut per tempat agar mata anak cepat mengenali kolomnya. */
function useShade() {
  const bead = useColorModeValue('400', '300');
  const soft = useColorModeValue('50', '900');
  const text = useColorModeValue('600', '200');
  return { bead, soft, text };
}

export default function NilaiTempatLab({
  level,
  onPractice,
}: {
  level: LevelId;
  onPractice: () => void;
}) {
  const cols = DIGIT_LEVEL[level];
  const offset = TEMPAT.length - cols;
  const max = 10 ** cols - 1;

  const [digits, setDigits] = useState<number[]>(() => keDigit(START[level]));
  const [focus, setFocus] = useState<number | null>(null);
  const [pesan, setPesan] = useState<string | null>(null);
  const [ketik, setKetik] = useState('');

  const cardBg = useColorModeValue('white', 'gray.800');
  const subColor = useColorModeValue('gray.600', 'gray.400');
  const emptyBead = useColorModeValue('gray.100', 'whiteAlpha.200');
  const shade = useShade();
  const bisaBicara = useCanSpeak();

  useEffect(() => {
    setDigits(keDigit(START[level]));
    setFocus(null);
    setPesan(null);
  }, [level]);

  const angka = dariDigit(digits);

  const setDigit = (i: number, d: number) => {
    setDigits((prev) => prev.map((x, j) => (j === i ? d : x)));
    setFocus(i);
    setPesan(null);
  };

  const tambah = (i: number) => {
    if (angka + TEMPAT[i].nilai > max) {
      setPesan('Sudah paling besar untuk level ini. Coba level berikutnya!');
      return;
    }
    const next = [...digits];
    let j = i;
    let tukar = 0;
    while (j >= 0) {
      if (next[j] < 9) {
        next[j] += 1;
        break;
      }
      next[j] = 0;
      j -= 1;
      tukar += 1;
    }
    setDigits(next);
    setFocus(i);
    setPesan(
      tukar > 0
        ? `🔁 10 ${TEMPAT[i].label.toLowerCase()} ditukar menjadi 1 ${TEMPAT[i - 1].label.toLowerCase()}!${tukar > 1 ? ' Penukarannya berlanjut ke kolom kiri.' : ''}`
        : null
    );
  };

  const kurang = (i: number) => {
    if (angka - TEMPAT[i].nilai < 0) {
      setPesan('Tidak bisa kurang dari nol.');
      return;
    }
    const next = [...digits];
    let j = i;
    let pinjam = 0;
    while (j >= 0) {
      if (next[j] > 0) {
        next[j] -= 1;
        break;
      }
      next[j] = 9;
      j -= 1;
      pinjam += 1;
    }
    setDigits(next);
    setFocus(i);
    setPesan(
      pinjam > 0
        ? `🔁 Pinjam 1 ${TEMPAT[i - 1].label.toLowerCase()} = 10 ${TEMPAT[i].label.toLowerCase()}.`
        : null
    );
  };

  const acak = () => {
    const n = randInt(10 ** (cols - 1), max);
    setDigits(keDigit(n));
    setFocus(null);
    setPesan('🎲 Bilangan baru! Ketuk angkanya untuk melihat nilainya.');
  };

  const terapkanKetik = () => {
    const n = Number(ketik.replace(/\D/g, ''));
    if (!ketik || !Number.isFinite(n)) return;
    if (n > max) {
      setPesan(`Level ini maksimal ${formatAngka(max)}.`);
      return;
    }
    setDigits(keDigit(n));
    setFocus(null);
    setPesan(null);
    setKetik('');
  };

  const panjang = useMemo(() => bentukPanjang(angka), [angka]);
  const bacaan = terbilang(angka);

  // Angka besar berwarna, dengan titik pemisah ribuan.
  const tampil = digits.slice(offset).map((d, k) => ({ d, i: offset + k }));
  const awal = tampil.findIndex((x) => x.d > 0);
  const terlihat = awal === -1 ? tampil.slice(-1) : tampil.slice(awal);

  const focusInfo = focus != null ? TEMPAT[focus] : null;

  return (
    <VStack align="stretch" spacing={4}>
      {/* Angka besar */}
      <Box
        bg={cardBg}
        borderRadius="card"
        boxShadow="card"
        p={{ base: 4, md: 6 }}
      >
        <Text fontSize="xs" color={subColor} mb={2}>
          Ketuk angka untuk melihat nilai tempatnya
        </Text>
        <Flex
          justify="center"
          align="baseline"
          wrap="nowrap"
          gap={{ base: 0.5, md: 1 }}
        >
          {terlihat.map(({ d, i }, k) => {
            const sisa = terlihat.length - k - 1;
            const t = TEMPAT[i];
            const aktif = focus === i;
            return (
              <HStack key={t.id} spacing={0} align="baseline">
                <Box
                  as="button"
                  type="button"
                  onClick={() => setFocus(aktif ? null : i)}
                  fontSize={{ base: cols > 6 ? '38px' : '44px', md: '64px' }}
                  fontWeight={800}
                  lineHeight={1.1}
                  px={{ base: 1, md: 1.5 }}
                  borderRadius="lg"
                  color={`${t.color}.${shade.text}`}
                  bg={aktif ? `${t.color}.${shade.soft}` : 'transparent'}
                  transition="all 160ms ease"
                  _hover={{ bg: `${t.color}.${shade.soft}` }}
                  aria-label={`${d} di tempat ${t.label}`}
                  sx={{
                    fontVariantNumeric: 'tabular-nums',
                    boxShadow: aktif
                      ? `0 0 0 2px var(--chakra-colors-${t.color}-${shade.bead})`
                      : 'none',
                  }}
                >
                  {d}
                </Box>
                {sisa > 0 && sisa % 3 === 0 && (
                  <Text
                    fontSize={{ base: '32px', md: '52px' }}
                    fontWeight={800}
                    color={subColor}
                  >
                    .
                  </Text>
                )}
              </HStack>
            );
          })}
        </Flex>

        <Box
          mt={3}
          minH="44px"
          textAlign="center"
          borderRadius="lg"
          px={3}
          py={2}
          bg={focusInfo ? `${focusInfo.color}.${shade.soft}` : 'transparent'}
        >
          {focusInfo ? (
            <Text fontSize="sm">
              Angka <b>{digits[focus!]}</b> ada di tempat{' '}
              <b>{focusInfo.label.toLowerCase()}</b>, nilainya{' '}
              <b>
                {digits[focus!]} × {formatAngka(focusInfo.nilai)} ={' '}
                {formatAngka(digits[focus!] * focusInfo.nilai)}
              </b>
            </Text>
          ) : (
            <Text fontSize="sm" color={subColor}>
              Dibaca: <b>{bacaan}</b>
            </Text>
          )}
        </Box>
      </Box>

      {/* Sempoa */}
      <Box
        bg={cardBg}
        borderRadius="card"
        boxShadow="card"
        p={{ base: 3, md: 5 }}
      >
        <HStack justify="space-between" mb={3}>
          <Text fontSize="sm" fontWeight="bold">
            🧮 Sempoa nilai tempat
          </Text>
          <HStack spacing={2}>
            <Button
              size="xs"
              variant="outline"
              onClick={() => {
                setDigits(keDigit(0));
                setFocus(null);
                setPesan(null);
              }}
            >
              Nol
            </Button>
            <Button size="xs" colorScheme="brand" onClick={acak}>
              🎲 Acak
            </Button>
          </HStack>
        </HStack>

        <SimpleGrid columns={cols} spacing={{ base: 1, md: 2 }}>
          {TEMPAT.slice(offset).map((t, k) => {
            const i = offset + k;
            const d = digits[i];
            const aktif = focus === i;
            return (
              <VStack
                key={t.id}
                spacing={1.5}
                py={2}
                borderRadius="xl"
                bg={aktif ? `${t.color}.${shade.soft}` : 'transparent'}
                transition="background 160ms ease"
              >
                <Text
                  fontSize={{ base: '9px', md: '11px' }}
                  fontWeight={700}
                  color={`${t.color}.${shade.text}`}
                  textAlign="center"
                  lineHeight="1.15"
                  minH={{ base: '22px', md: '26px' }}
                >
                  <Box as="span" display={{ base: 'inline', md: 'none' }}>
                    {t.short}
                  </Box>
                  <Box as="span" display={{ base: 'none', md: 'inline' }}>
                    {t.label}
                  </Box>
                </Text>
                <IconButton
                  aria-label={`Tambah 1 ${t.label}`}
                  icon={<span>+</span>}
                  size="xs"
                  borderRadius="full"
                  colorScheme={t.color}
                  variant="ghost"
                  fontSize="md"
                  onClick={() => tambah(i)}
                />
                {/* manik: 9 slot, diisi dari bawah */}
                <VStack
                  spacing={{ base: '3px', md: '4px' }}
                  position="relative"
                >
                  <Box
                    position="absolute"
                    top={0}
                    bottom={0}
                    left="50%"
                    w="2px"
                    transform="translateX(-50%)"
                    bg={emptyBead}
                  />
                  {Array.from({ length: 9 }, (_, b) => 9 - b).map((n) => {
                    const on = n <= d;
                    return (
                      <Box
                        key={n}
                        as="button"
                        type="button"
                        aria-label={`Jadikan ${t.label} ${n}`}
                        onClick={() => setDigit(i, d === n ? n - 1 : n)}
                        position="relative"
                        w={{ base: '26px', md: '40px' }}
                        h={{ base: '12px', md: '16px' }}
                        borderRadius="full"
                        bg={on ? `${t.color}.${shade.bead}` : emptyBead}
                        boxShadow={
                          on ? 'inset 0 -2px 0 rgba(0,0,0,0.15)' : 'none'
                        }
                        transform={on ? 'scale(1)' : 'scale(0.85)'}
                        transition="all 140ms ease"
                      />
                    );
                  })}
                </VStack>
                <IconButton
                  aria-label={`Kurangi 1 ${t.label}`}
                  icon={<span>−</span>}
                  size="xs"
                  borderRadius="full"
                  colorScheme={t.color}
                  variant="ghost"
                  fontSize="md"
                  onClick={() => kurang(i)}
                />
                <Text
                  fontSize={{ base: 'xl', md: '2xl' }}
                  fontWeight={800}
                  color={`${t.color}.${shade.text}`}
                  sx={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {d}
                </Text>
              </VStack>
            );
          })}
        </SimpleGrid>

        <Box minH="40px" mt={2}>
          {pesan && (
            <Text
              fontSize="sm"
              bg="yellow.50"
              _dark={{ bg: 'whiteAlpha.100' }}
              borderRadius="lg"
              px={3}
              py={2}
            >
              {pesan}
            </Text>
          )}
        </Box>
        <Text fontSize="xs" color={subColor}>
          Ketuk manik untuk mengisi kolom, atau pakai + dan −. Kalau satu kolom
          sudah 9 lalu ditambah, 10 manik ditukar menjadi 1 manik di kolom
          kirinya.
        </Text>
      </Box>

      {/* Bentuk panjang & cara baca */}
      <Box
        bg={cardBg}
        borderRadius="card"
        boxShadow="card"
        p={{ base: 4, md: 5 }}
      >
        <Text fontSize="sm" fontWeight="bold" mb={2}>
          ➕ Bentuk panjang
        </Text>
        {panjang.length === 0 ? (
          <Text fontSize="sm" color={subColor}>
            0
          </Text>
        ) : (
          <Wrap spacing={2} align="center">
            {panjang.map((v, k) => {
              const t = TEMPAT.find(
                (x) => v % x.nilai === 0 && v / x.nilai < 10
              )!;
              const i = TEMPAT.indexOf(t);
              return (
                <WrapItem key={t.id} alignItems="center" gap={2}>
                  {k > 0 && <Text color={subColor}>+</Text>}
                  <Box
                    as="button"
                    type="button"
                    onClick={() => setFocus(i)}
                    px={2.5}
                    py={1}
                    borderRadius="lg"
                    bg={`${t.color}.${shade.soft}`}
                    color={`${t.color}.${shade.text}`}
                    fontWeight={700}
                    fontSize="sm"
                  >
                    {formatAngka(v)}
                  </Box>
                </WrapItem>
              );
            })}
            <WrapItem alignItems="center" gap={2}>
              <Text color={subColor}>=</Text>
              <Text fontWeight={800}>{formatAngka(angka)}</Text>
            </WrapItem>
          </Wrap>
        )}

        <HStack mt={4} justify="space-between" align="start" spacing={3}>
          <Text fontSize="sm">
            🗣️ <b>{bacaan}</b>
          </Text>
          {bisaBicara && (
            <Button
              size="xs"
              variant="outline"
              flexShrink={0}
              onClick={() => speak(bacaan)}
            >
              🔊 Dengarkan
            </Button>
          )}
        </HStack>

        <HStack mt={4} spacing={2}>
          <Input
            size="sm"
            borderRadius="lg"
            inputMode="numeric"
            placeholder={`Ketik bilangan (maks ${formatAngka(max)})`}
            value={ketik}
            onChange={(e) => setKetik(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && terapkanKetik()}
          />
          <Button
            size="sm"
            colorScheme="brand"
            onClick={terapkanKetik}
            flexShrink={0}
          >
            Tampilkan
          </Button>
        </HStack>
      </Box>

      <Button colorScheme="brand" onClick={onPractice} alignSelf="flex-end">
        Lanjut ke latihan 🎯
      </Button>
    </VStack>
  );
}
