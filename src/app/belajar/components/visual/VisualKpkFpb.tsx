'use client';

import {
  Box,
  Flex,
  HStack,
  SimpleGrid,
  Text,
  VStack,
  useColorModeValue,
} from '@chakra-ui/react';
import type { ReactNode } from 'react';

import {
  faktorisasi,
  fpbPrima,
  hasilKali,
  kpkPrima,
  pohonFaktor,
  tabelPembagi,
  tulisNilai,
  tulisPangkat,
} from '~/lib/belajar/faktorPrima';

import { anim, cv, fade, gambar } from './anim';
import { Kesimpulan } from './VisualMatematika';

const STEP = 450;
const DX = 26;
const DY = 42;
const PINK = cv('pink.400');

function Bulat({
  x,
  y,
  n,
  delay,
}: {
  x: number;
  y: number;
  n: number;
  delay: number;
}) {
  return (
    <g style={{ animation: anim(1, delay) }}>
      <circle
        cx={x}
        cy={y}
        r={13}
        fill="none"
        stroke={PINK}
        strokeWidth={2.5}
      />
      <text
        x={x}
        y={y + 5}
        textAnchor="middle"
        fontSize={14}
        fontWeight={800}
        fill="currentColor"
      >
        {n}
      </text>
    </g>
  );
}

function Cabang({
  x1,
  y1,
  x2,
  y2,
  delay,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  delay: number;
}) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke="currentColor"
      strokeWidth={1.6}
      pathLength={1}
      strokeDasharray={1}
      style={{ animation: gambar(delay, 350) }}
    />
  );
}

/** Pohon faktor: tiap cabang turun ke kiri (prima, dilingkari) dan kanan (sisa). */
function Pohon({ n }: { n: number }) {
  const langkah = pohonFaktor(n);
  const x0 = DX + 16;
  const y0 = 18;
  const w = x0 + DX * (langkah.length + 1) + 16;
  const h = y0 + DY * langkah.length + 22;
  const akhir = langkah.length
    ? langkah[langkah.length - 1].n / langkah[langkah.length - 1].prima
    : n;
  return (
    <Box
      as="svg"
      viewBox={`0 0 ${w} ${h}`}
      w="100%"
      maxW={`${w * 1.15}px`}
      mx="auto"
      display="block"
    >
      {langkah.map((s, i) => {
        const x = x0 + DX * i;
        const y = y0 + DY * i;
        const t = i * STEP;
        return (
          // eslint-disable-next-line react/no-array-index-key
          <g key={i}>
            <text
              x={x}
              y={y + 5}
              textAnchor="middle"
              fontSize={i === 0 ? 16 : 14}
              fontWeight={800}
              fill="currentColor"
              style={{ animation: fade(t, 250) }}
            >
              {s.n}
            </text>
            <Cabang
              x1={x - 5}
              y1={y + 9}
              x2={x - DX + 6}
              y2={y + DY - 13}
              delay={t + 120}
            />
            <Cabang
              x1={x + 5}
              y1={y + 9}
              x2={x + DX - 6}
              y2={y + DY - 13}
              delay={t + 120}
            />
            <Bulat x={x - DX} y={y + DY} n={s.prima} delay={t + 380} />
          </g>
        );
      })}
      {langkah.length ? (
        <Bulat
          x={x0 + DX * langkah.length}
          y={y0 + DY * langkah.length}
          n={akhir}
          delay={(langkah.length - 1) * STEP + 380}
        />
      ) : (
        <Bulat x={x0} y={y0} n={n} delay={0} />
      )}
    </Box>
  );
}

/** Faktorisasi dengan prima bersama diberi lingkaran. */
function BarisFaktor({
  n,
  bersama,
  delay,
}: {
  n: number;
  bersama: Set<number>;
  delay: number;
}) {
  const f = faktorisasi(n);
  return (
    <HStack
      spacing={1}
      fontWeight={700}
      fontSize="sm"
      wrap="wrap"
      style={{ animation: fade(delay) }}
    >
      <Text as="span">{n} =</Text>
      {f.map(([p, k], i) => (
        <HStack key={p} spacing={1}>
          {i > 0 && <Text as="span">×</Text>}
          <Box
            as="span"
            px={bersama.has(p) ? 1.5 : 0}
            borderRadius="full"
            sx={bersama.has(p) ? { boxShadow: `0 0 0 2px ${PINK}` } : undefined}
          >
            {tulisPangkat([[p, k]])}
          </Box>
        </HStack>
      ))}
    </HStack>
  );
}

function Hasil({
  judul,
  isi,
  ket,
  aktif,
  delay,
}: {
  judul: string;
  isi: string;
  ket: string;
  aktif: boolean;
  delay: number;
}) {
  const bg = useColorModeValue('yellow.100', 'yellow.900');
  return (
    <Box
      px={2.5}
      py={1.5}
      borderRadius="lg"
      bg={aktif ? bg : undefined}
      sx={aktif ? { boxShadow: `0 0 0 2px ${cv('yellow.400')}` } : undefined}
      style={{ animation: fade(delay) }}
    >
      <Text fontWeight={800} fontSize="md">
        {judul} = {isi}{' '}
        <Text as="span" color="green.400">
          ✓
        </Text>
      </Text>
      <Text fontSize="xs" opacity={0.8}>
        {ket}
      </Text>
    </Box>
  );
}

function Bagian({
  no,
  judul,
  children,
}: {
  no: number;
  judul: string;
  children: ReactNode;
}) {
  return (
    <Box>
      <HStack spacing={2} mb={2}>
        <Flex
          boxSize="22px"
          borderRadius="full"
          bg="pink.400"
          color="white"
          fontSize="xs"
          fontWeight={800}
          align="center"
          justify="center"
        >
          {no}
        </Flex>
        <Text fontWeight={800} fontSize="sm">
          {judul}
        </Text>
      </HStack>
      {children}
    </Box>
  );
}

/** "2 × 3²" → "2 × 3² = 2 × 9 = 18", tanpa langkah yang sama berulang. */
function rantai(f: [number, number][], n: number): string {
  const parts = [tulisPangkat(f), tulisNilai(f), String(n)];
  return parts.filter((x, i) => i === 0 || x !== parts[i - 1]).join(' = ');
}

export default function VisualKpkFpb({
  a,
  b,
  cari,
}: {
  a: number;
  b: number;
  cari: 'kpk' | 'fpb';
}) {
  const garis = useColorModeValue('gray.200', 'whiteAlpha.300');
  const akhirBg = useColorModeValue('pink.50', 'pink.900');
  const fF = fpbPrima(a, b);
  const fK = kpkPrima(a, b);
  const nF = hasilKali(fF);
  const nK = hasilKali(fK);
  const bersama = new Set(fF.map(([p]) => p));
  const tPohon =
    Math.max(pohonFaktor(a).length, pohonFaktor(b).length) * STEP + 300;

  const rows = tabelPembagi(a, b);
  const tTabel = tPohon + 1700;
  const tSelesai = tTabel + rows.length * 300 + 400;
  const pembagiBersama = rows.filter((r) => r.bersama).map((r) => r.pembagi);
  const semuaPembagi = rows.map((r) => r.pembagi);

  const fpbIsi = fF.length
    ? rantai(fF, nF)
    : '1 (tidak ada faktor prima yang sama)';
  const kpkIsi = rantai(fK, nK);
  const sel = {
    borderColor: garis,
    borderWidth: '1px',
    px: 2,
    py: 1,
    textAlign: 'center' as const,
  };

  return (
    <VStack align="stretch" spacing={4}>
      <Bagian no={1} judul="Cara 1 → Pohon Faktor">
        <SimpleGrid columns={2} spacing={2}>
          <Pohon n={a} />
          <Pohon n={b} />
        </SimpleGrid>
        <Box mt={2} px={1}>
          <Text
            fontSize="xs"
            fontWeight={700}
            color="green.400"
            mb={1}
            style={{ animation: fade(tPohon) }}
          >
            Faktorisasi prima
          </Text>
          <BarisFaktor n={a} bersama={bersama} delay={tPohon + 100} />
          <BarisFaktor n={b} bersama={bersama} delay={tPohon + 300} />
        </Box>
        <VStack align="stretch" spacing={1.5} mt={2}>
          <Hasil
            judul="FPB"
            isi={fpbIsi}
            ket="FPB = perkalian faktor yang sama, pangkat terkecil."
            aktif={cari === 'fpb'}
            delay={tPohon + 700}
          />
          <Hasil
            judul="KPK"
            isi={kpkIsi}
            ket="KPK = perkalian semua faktor prima, pangkat terbesar."
            aktif={cari === 'kpk'}
            delay={tPohon + 1100}
          />
        </VStack>
      </Bagian>

      <Bagian no={2} judul="Cara 2 → Tabel">
        <Box
          as="table"
          w="100%"
          fontSize="sm"
          fontWeight={700}
          sx={{ borderCollapse: 'collapse' }}
        >
          <Box as="thead" style={{ animation: fade(tTabel) }}>
            <Box as="tr">
              <Box as="th" {...sel}>
                Pembagi
              </Box>
              <Box as="th" {...sel}>
                {a}
              </Box>
              <Box as="th" {...sel}>
                {b}
              </Box>
            </Box>
          </Box>
          <Box as="tbody">
            {rows.map((r, i) => (
              <Box
                as="tr"
                // eslint-disable-next-line react/no-array-index-key
                key={i}
                bg={r.a === 1 && r.b === 1 ? akhirBg : undefined}
                style={{ animation: anim(1, tTabel + (i + 1) * 300) }}
              >
                <Box as="td" {...sel}>
                  <Box
                    as="span"
                    display="inline-block"
                    minW="24px"
                    borderRadius="full"
                    sx={
                      r.bersama ? { boxShadow: `0 0 0 2px ${PINK}` } : undefined
                    }
                  >
                    {r.pembagi}
                  </Box>
                </Box>
                <Box as="td" {...sel}>
                  {r.a}
                </Box>
                <Box as="td" {...sel}>
                  {r.b}
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
        <Text
          fontSize="xs"
          mt={1.5}
          opacity={0.8}
          style={{ animation: fade(tSelesai - 300) }}
        >
          Pembagi yang dilingkari membagi habis <b>kedua</b> bilangan.
        </Text>
        <SimpleGrid columns={2} spacing={2} mt={2}>
          <Hasil
            judul="FPB"
            isi={
              pembagiBersama.length
                ? Array.from(
                    new Set([pembagiBersama.join(' × '), String(nF)])
                  ).join(' = ')
                : '1'
            }
            ket="Kalikan pembagi yang dilingkari."
            aktif={cari === 'fpb'}
            delay={tSelesai}
          />
          <Hasil
            judul="KPK"
            isi={`${semuaPembagi.join(' × ')} = ${nK}`}
            ket="Kalikan semua pembagi."
            aktif={cari === 'kpk'}
            delay={tSelesai + 300}
          />
        </SimpleGrid>
      </Bagian>

      <Kesimpulan delay={tSelesai + 600}>
        💡 FPB dari {a} dan {b} adalah {cari === 'fpb' ? <b>{nF}</b> : nF}. KPK
        dari {a} dan {b} adalah {cari === 'kpk' ? <b>{nK}</b> : nK}.
      </Kesimpulan>
    </VStack>
  );
}
