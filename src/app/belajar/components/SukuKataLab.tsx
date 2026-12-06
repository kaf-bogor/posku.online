'use client';

import {
  Badge,
  Box,
  Button,
  Flex,
  HStack,
  Text,
  Textarea,
  VStack,
  Wrap,
  WrapItem,
  useColorModeValue,
} from '@chakra-ui/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { KALIMAT_BANK, KATA_BANK, pickOne } from '~/lib/belajar/labSoal';
import { speak, useCanSpeak } from '~/lib/belajar/speak';
import { pecahKalimat, pecahKata, posisiPemisah } from '~/lib/belajar/sukuKata';
import type { LevelId } from '~/lib/types/belajar';

const SUKU_COLORS = ['brand', 'teal', 'purple', 'pink'];
const TEPUK_MS = 550;

/** Kalimat dipecah per kata, setiap suku kata diberi warna bergantian. */
function PecahKalimat({ level }: { level: LevelId }) {
  const [teks, setTeks] = useState(KALIMAT_BANK[level][0]);
  // indeks global suku kata yang sedang "ditepuk"
  const [aktif, setAktif] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const bisaBicara = useCanSpeak();
  const [suara, setSuara] = useState(true);

  const cardBg = useColorModeValue('white', 'gray.800');
  const subColor = useColorModeValue('gray.600', 'gray.400');
  const wordBg = useColorModeValue('gray.50', 'whiteAlpha.50');
  const chipShade = useColorModeValue('100', '800');
  const chipActive = useColorModeValue('400', '400');
  const chipText = useColorModeValue('800', '100');

  useEffect(() => {
    setTeks(KALIMAT_BANK[level][0]);
  }, [level]);

  const kata = useMemo(() => pecahKalimat(teks), [teks]);
  const totalSuku = kata.reduce((s, k) => s + k.suku.length, 0);

  // Offset global awal tiap kata, untuk animasi tepuk berurutan.
  const offsets = useMemo(() => {
    let acc = 0;
    return kata.map((k) => {
      const o = acc;
      acc += k.suku.length;
      return o;
    });
  }, [kata]);
  const semuaSuku = useMemo(() => kata.flatMap((k) => k.suku), [kata]);

  const berhenti = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setAktif(null);
  }, []);

  useEffect(() => berhenti, [berhenti]);
  useEffect(() => berhenti(), [teks, berhenti]);

  const tepuk = (dari: number, sampai: number) => {
    berhenti();
    let i = dari;
    const step = () => {
      if (i >= sampai) {
        berhenti();
        return;
      }
      setAktif(i);
      if (suara && bisaBicara) speak(semuaSuku[i].toLowerCase(), 0.8);
      i += 1;
    };
    step();
    timer.current = setInterval(step, TEPUK_MS);
  };

  return (
    <Box
      bg={cardBg}
      borderRadius="card"
      boxShadow="card"
      p={{ base: 4, md: 5 }}
    >
      <Text fontSize="sm" fontWeight="bold" mb={1}>
        ✂️ Pecah kalimat jadi suku kata
      </Text>
      <Text fontSize="xs" color={subColor} mb={3}>
        Tulis kalimatmu sendiri atau pilih contoh. Ketuk sebuah kata untuk
        menepuk suku katanya satu per satu.
      </Text>

      <Wrap spacing={2} mb={3}>
        {KALIMAT_BANK[level].map((k) => (
          <WrapItem key={k}>
            <Button
              size="xs"
              borderRadius="full"
              variant={teks === k ? 'solid' : 'outline'}
              colorScheme="brand"
              onClick={() => setTeks(k)}
              whiteSpace="normal"
              h="auto"
              py={1}
              textAlign="left"
            >
              {k}
            </Button>
          </WrapItem>
        ))}
      </Wrap>

      <Textarea
        value={teks}
        onChange={(e) => setTeks(e.target.value)}
        rows={2}
        borderRadius="lg"
        fontSize="md"
        placeholder="Contoh: Adik bermain layang-layang."
      />

      <Wrap spacing={2} mt={4}>
        {kata.map((k, wi) => (
          // Kata bisa berulang (mis. kue-kue), posisinya yang unik.
          // eslint-disable-next-line react/no-array-index-key
          <WrapItem key={`${k.kata}-${wi}`}>
            <Box
              as="button"
              type="button"
              onClick={() => tepuk(offsets[wi], offsets[wi] + k.suku.length)}
              bg={wordBg}
              borderRadius="xl"
              px={2}
              py={1.5}
              textAlign="center"
              _hover={{ boxShadow: 'soft' }}
            >
              <HStack spacing={0.5}>
                {k.suku.map((s, si) => {
                  const g = offsets[wi] + si;
                  const c = SUKU_COLORS[si % SUKU_COLORS.length];
                  const on = aktif === g;
                  return (
                    <Box
                      // eslint-disable-next-line react/no-array-index-key
                      key={`${s}-${si}`}
                      px={1.5}
                      py={0.5}
                      borderRadius="md"
                      fontSize={{ base: 'lg', md: 'xl' }}
                      fontWeight={700}
                      bg={on ? `${c}.${chipActive}` : `${c}.${chipShade}`}
                      color={on ? 'white' : `${c}.${chipText}`}
                      transform={on ? 'translateY(-4px) scale(1.12)' : 'none'}
                      transition="all 160ms ease"
                    >
                      {s}
                    </Box>
                  );
                })}
              </HStack>
              <Text fontSize="10px" color={subColor} mt={1}>
                {k.suku.length} suku kata
              </Text>
            </Box>
          </WrapItem>
        ))}
      </Wrap>

      <Flex
        mt={4}
        gap={3}
        align="center"
        justify="space-between"
        wrap="wrap"
        borderTop="1px dashed"
        borderColor="gray.200"
        _dark={{ borderColor: 'whiteAlpha.200' }}
        pt={3}
      >
        <HStack spacing={4}>
          <Box>
            <Text fontSize="2xl" fontWeight={800} lineHeight={1}>
              {kata.length}
            </Text>
            <Text fontSize="xs" color={subColor}>
              kata
            </Text>
          </Box>
          <Box>
            <Text
              fontSize="2xl"
              fontWeight={800}
              lineHeight={1}
              color="brand.500"
            >
              {aktif != null ? `${aktif + 1}/` : ''}
              {totalSuku}
            </Text>
            <Text fontSize="xs" color={subColor}>
              suku kata
            </Text>
          </Box>
        </HStack>
        <HStack spacing={2}>
          {bisaBicara && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSuara((v) => !v)}
            >
              {suara ? '🔊' : '🔇'}
            </Button>
          )}
          {aktif != null ? (
            <Button size="sm" variant="outline" onClick={berhenti}>
              ⏹ Berhenti
            </Button>
          ) : (
            <Button
              size="sm"
              colorScheme="brand"
              onClick={() => tepuk(0, totalSuku)}
              isDisabled={totalSuku === 0}
            >
              👏 Tepuk semua
            </Button>
          )}
        </HStack>
      </Flex>
    </Box>
  );
}

const KATA_TUNGGAL: Record<LevelId, string[]> = {
  mudah: KATA_BANK.mudah,
  sedang: KATA_BANK.sedang.filter((k) => !k.includes('-')),
  sulit: KATA_BANK.sulit,
};

/** Permainan: ketuk celah antarhuruf untuk memotong kata. */
function PotongKata({ level }: { level: LevelId }) {
  const [kata, setKata] = useState(KATA_TUNGGAL[level][0]);
  const [potong, setPotong] = useState<Set<number>>(new Set());
  const [hasil, setHasil] = useState<'benar' | 'salah' | null>(null);
  const [beruntun, setBeruntun] = useState(0);
  const [bantuan, setBantuan] = useState(false);

  const cardBg = useColorModeValue('white', 'gray.800');
  const subColor = useColorModeValue('gray.600', 'gray.400');
  const letterBg = useColorModeValue('gray.100', 'whiteAlpha.200');
  const gapOn = useColorModeValue('brand.500', 'brand.300');
  const gapOff = useColorModeValue('gray.200', 'whiteAlpha.300');

  const kunci = useMemo(() => pecahKata(kata), [kata]);
  const benar = useMemo(() => posisiPemisah(kunci), [kunci]);

  const kataBaru = useCallback(
    (lv: LevelId) => {
      let next = pickOne(KATA_TUNGGAL[lv]);
      if (KATA_TUNGGAL[lv].length > 1) {
        while (next === kata) next = pickOne(KATA_TUNGGAL[lv]);
      }
      setKata(next);
      setPotong(new Set());
      setHasil(null);
      setBantuan(false);
    },
    [kata]
  );

  useEffect(() => {
    setKata(KATA_TUNGGAL[level][0]);
    setPotong(new Set());
    setHasil(null);
    setBeruntun(0);
  }, [level]);

  const toggle = (pos: number) => {
    if (hasil === 'benar') return;
    setHasil(null);
    setPotong((prev) => {
      const next = new Set(prev);
      if (next.has(pos)) next.delete(pos);
      else next.add(pos);
      return next;
    });
  };

  const cek = () => {
    const ok =
      potong.size === benar.length && benar.every((p) => potong.has(p));
    setHasil(ok ? 'benar' : 'salah');
    setBeruntun((s) => (ok ? s + 1 : 0));
  };

  const huruf = kata.split('');

  return (
    <Box
      bg={cardBg}
      borderRadius="card"
      boxShadow="card"
      p={{ base: 4, md: 5 }}
    >
      <HStack justify="space-between" mb={1}>
        <Text fontSize="sm" fontWeight="bold">
          🔪 Ayo potong kata!
        </Text>
        {beruntun > 0 && (
          <Badge colorScheme="orange" variant="subtle">
            🔥 {beruntun} beruntun
          </Badge>
        )}
      </HStack>
      <Text fontSize="xs" color={subColor} mb={4}>
        Ketuk celah di antara huruf untuk memotong kata menjadi suku kata.
      </Text>

      <Flex justify="center" align="center" wrap="wrap" rowGap={2} mb={4}>
        {huruf.map((h, i) => (
          // Huruf bisa berulang dalam satu kata, posisinya yang unik.
          // eslint-disable-next-line react/no-array-index-key
          <HStack key={`${h}-${i}`} spacing={0}>
            <Flex
              w={{ base: '30px', md: '38px' }}
              h={{ base: '40px', md: '48px' }}
              align="center"
              justify="center"
              borderRadius="md"
              bg={letterBg}
              fontSize={{ base: 'xl', md: '2xl' }}
              fontWeight={800}
            >
              {h}
            </Flex>
            {i < huruf.length - 1 && (
              <Box
                as="button"
                type="button"
                aria-label={`Potong setelah huruf ke-${i + 1}`}
                onClick={() => toggle(i + 1)}
                w={{ base: '16px', md: '20px' }}
                h={{ base: '44px', md: '52px' }}
                display="flex"
                alignItems="center"
                justifyContent="center"
              >
                <Box
                  w={potong.has(i + 1) ? '4px' : '2px'}
                  h={potong.has(i + 1) ? '100%' : '50%'}
                  borderRadius="full"
                  bg={potong.has(i + 1) ? gapOn : gapOff}
                  transition="all 140ms ease"
                />
              </Box>
            )}
          </HStack>
        ))}
      </Flex>

      {hasil && (
        <Box
          borderRadius="lg"
          px={3}
          py={2}
          mb={3}
          bg={hasil === 'benar' ? 'green.50' : 'red.50'}
          _dark={{ bg: hasil === 'benar' ? 'green.900' : 'red.900' }}
        >
          <Text fontSize="sm" fontWeight="bold">
            {hasil === 'benar'
              ? `Benar! ✅ ${kunci.join(' - ')} (${kunci.length} suku kata)`
              : 'Belum tepat ❌ Coba lagi, ucapkan pelan-pelan sambil bertepuk.'}
          </Text>
        </Box>
      )}
      {bantuan && hasil !== 'benar' && (
        <Text fontSize="xs" color={subColor} mb={3}>
          💡 Kata ini punya <b>{kunci.length}</b> suku kata, jadi butuh{' '}
          <b>{kunci.length - 1}</b> potongan.
        </Text>
      )}

      <HStack justify="space-between" spacing={2}>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setBantuan(true)}
          isDisabled={bantuan || hasil === 'benar'}
        >
          💡 Bantuan
        </Button>
        <HStack spacing={2}>
          <Button size="sm" variant="outline" onClick={() => kataBaru(level)}>
            Kata lain
          </Button>
          {hasil === 'benar' ? (
            <Button
              size="sm"
              colorScheme="brand"
              onClick={() => kataBaru(level)}
            >
              Lanjut ➜
            </Button>
          ) : (
            <Button
              size="sm"
              colorScheme="brand"
              onClick={cek}
              isDisabled={potong.size === 0}
            >
              Cek
            </Button>
          )}
        </HStack>
      </HStack>
    </Box>
  );
}

export default function SukuKataLab({
  level,
  onPractice,
}: {
  level: LevelId;
  onPractice: () => void;
}) {
  const subColor = useColorModeValue('gray.600', 'gray.400');
  return (
    <VStack align="stretch" spacing={4}>
      <Box
        bg="yellow.50"
        _dark={{ bg: 'whiteAlpha.100' }}
        borderRadius="card"
        px={4}
        py={3}
      >
        <Text fontSize="sm" fontWeight="bold">
          Suku kata = bagian kata yang diucapkan dalam satu hembusan napas.
        </Text>
        <Text fontSize="xs" color={subColor} mt={1}>
          Setiap suku kata punya satu bunyi vokal (a, i, u, e, o). Gabungan
          huruf <b>ng, ny, kh, sy</b> dibaca satu bunyi: ba-<b>ngun</b>,{' '}
          <b>nya</b>-nyi, a-<b>khir</b>, ma-<b>sya</b>-ra-kat.
        </Text>
      </Box>
      <PecahKalimat level={level} />
      <PotongKata level={level} />
      <Button colorScheme="brand" onClick={onPractice} alignSelf="flex-end">
        Lanjut ke latihan 🎯
      </Button>
    </VStack>
  );
}
