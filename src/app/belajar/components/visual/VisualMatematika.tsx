'use client';

import {
  Box,
  Flex,
  HStack,
  Text,
  VStack,
  Wrap,
  WrapItem,
  useColorModeValue,
} from '@chakra-ui/react';
import type { ReactNode } from 'react';

import { TEMPAT, formatAngka } from '~/lib/belajar/nilaiTempat';
import type { BangunNama } from '~/lib/types/belajar';

import { anim, cv, fade, gambar } from './anim';

function rp(n: number) {
  return `Rp${formatAngka(n)}`;
}

function fpb(a: number, b: number): number {
  return b === 0 ? a : fpb(b, a % b);
}

function faktorDari(n: number): number[] {
  return Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
}

/** Kalimat kesimpulan yang muncul setelah animasi selesai. */
export function Kesimpulan({
  delay,
  children,
}: {
  delay: number;
  children: ReactNode;
}) {
  const bg = useColorModeValue('yellow.50', 'whiteAlpha.100');
  return (
    <Box
      mt={3}
      px={3}
      py={2}
      borderRadius="lg"
      bg={bg}
      fontSize="sm"
      style={{ animation: fade(delay) }}
    >
      {children}
    </Box>
  );
}

function Chip({
  children,
  i,
  step = 110,
  tone = 'plain',
}: {
  children: ReactNode;
  i: number;
  step?: number;
  tone?: 'plain' | 'sama' | 'jawab';
}) {
  const plain = useColorModeValue('gray.100', 'whiteAlpha.200');
  const sama = useColorModeValue('green.100', 'green.800');
  const jawab = useColorModeValue('yellow.300', 'yellow.500');
  const bg = { plain, sama, jawab }[tone];
  return (
    <Box
      px={2.5}
      py={1}
      minW="38px"
      textAlign="center"
      borderRadius="md"
      bg={bg}
      color={tone === 'jawab' ? 'gray.900' : undefined}
      fontWeight={tone === 'plain' ? 600 : 800}
      fontSize="sm"
      boxShadow={tone === 'jawab' ? '0 0 0 2px rgba(214,158,46,0.6)' : 'none'}
      style={{ animation: anim(i, step) }}
    >
      {children}
      {tone === 'jawab' && ' ⭐'}
    </Box>
  );
}

// ---------- KPK ----------
export function VisualKelipatan({ a, b }: { a: number; b: number }) {
  const kpk = (a * b) / fpb(a, b);
  // urutan muncul mengikuti besar bilangan agar terasa "berhitung"
  const semua = [
    ...Array.from({ length: kpk / a }, (_, k) => ({ row: 0, v: (k + 1) * a })),
    ...Array.from({ length: kpk / b }, (_, k) => ({ row: 1, v: (k + 1) * b })),
  ].sort((x, y) => x.v - y.v || x.row - y.row);
  const urut = (row: number, v: number) =>
    semua.findIndex((x) => x.row === row && x.v === v);
  const step = 260;
  const selesai = semua.length * step + 300;

  return (
    <VStack align="stretch" spacing={3}>
      {[a, b].map((x, row) => (
        <Box key={x}>
          <Text fontSize="xs" fontWeight={700} mb={1}>
            Kelipatan {x}
          </Text>
          <Wrap spacing={1.5}>
            {Array.from({ length: kpk / x }, (_, k) => (k + 1) * x).map((v) => (
              <WrapItem key={v}>
                <Chip
                  i={urut(row, v)}
                  step={step}
                  tone={v === kpk ? 'jawab' : 'plain'}
                >
                  {v}
                </Chip>
              </WrapItem>
            ))}
            <WrapItem alignItems="center">
              <Text
                fontSize="sm"
                color="gray.500"
                style={{ animation: fade(selesai) }}
              >
                …
              </Text>
            </WrapItem>
          </Wrap>
        </Box>
      ))}
      <Kesimpulan delay={selesai}>
        Bilangan <b>{kpk}</b> adalah kelipatan yang <b>sama</b> dan muncul
        <b> paling awal</b> di kedua baris. Jadi{' '}
        <b>
          KPK {a} dan {b} = {kpk}
        </b>
        .
      </Kesimpulan>
    </VStack>
  );
}

// ---------- FPB ----------
export function VisualFaktor({ a, b }: { a: number; b: number }) {
  const f = fpb(a, b);
  const fa = faktorDari(a);
  const fb = faktorDari(b);
  const sama = fa.filter((x) => fb.includes(x));
  const step = 140;
  const selesai = (fa.length + fb.length) * step + 300;

  return (
    <VStack align="stretch" spacing={3}>
      {[
        { n: a, list: fa, off: 0 },
        { n: b, list: fb, off: fa.length },
      ].map(({ n, list, off }) => (
        <Box key={n}>
          <Text fontSize="xs" fontWeight={700} mb={1}>
            Faktor {n}
          </Text>
          <Wrap spacing={1.5}>
            {list.map((v, k) => {
              let tone: 'plain' | 'sama' | 'jawab' = 'plain';
              if (v === f) tone = 'jawab';
              else if (sama.includes(v)) tone = 'sama';
              return (
                <WrapItem key={v}>
                  <Chip i={off + k} step={step} tone={tone}>
                    {v}
                  </Chip>
                </WrapItem>
              );
            })}
          </Wrap>
        </Box>
      ))}
      <Kesimpulan delay={selesai}>
        Faktor yang sama (hijau): <b>{sama.join(', ')}</b>. Yang paling besar
        adalah <b>{f}</b>, jadi{' '}
        <b>
          FPB {a} dan {b} = {f}
        </b>
        .
      </Kesimpulan>
    </VStack>
  );
}

// ---------- bersusun ----------
/**
 * Kolom yang diberi tanda: simpanan 1 (penjumlahan, di kolom kiri) atau
 * pinjaman 10 (pengurangan, di kolom itu sendiri).
 */
function tandaKolom(da: string[], db: string[], op: '+' | '-'): boolean[] {
  const cols = da.length;
  const tanda: boolean[] = Array(cols).fill(false);
  let bawa = 0;
  for (let c = cols - 1; c >= 0; c -= 1) {
    const x = Number(da[c].trim() || 0);
    const y = Number(db[c].trim() || 0);
    const s = op === '+' ? x + y + bawa : x - y - bawa;
    bawa = (op === '+' ? s >= 10 : s < 0) ? 1 : 0;
    const target = op === '+' ? c - 1 : c;
    if (bawa && target >= 0) tanda[target] = true;
  }
  return tanda;
}

export function VisualBersusun({
  a,
  b,
  op,
}: {
  a: number;
  b: number;
  op: '+' | '-';
}) {
  const hasil = op === '+' ? a + b : a - b;
  const cols = Math.max(
    String(a).length,
    String(b).length,
    String(hasil).length
  );
  const pad = (n: number) => String(n).padStart(cols, ' ').split('');
  const da = pad(a);
  const db = pad(b);
  const dh = pad(hasil);
  const lineColor = useColorModeValue('gray.700', 'gray.300');

  const tanda = tandaKolom(da, db, op);

  const step = 450;
  const tandaTeks = op === '+' ? '1' : '10+';
  const tempat = TEMPAT.slice(TEMPAT.length - cols);
  const cell = {
    w: { base: '34px', md: '40px' },
    textAlign: 'center' as const,
  };

  return (
    <Box>
      <Flex justify="center">
        <Box
          fontFamily="mono"
          fontSize={{ base: 'xl', md: '2xl' }}
          fontWeight={700}
        >
          <HStack spacing={0} pl="28px">
            {tempat.map((t) => (
              <Text
                key={t.id}
                {...cell}
                fontSize="10px"
                color={cv(`${t.color}.400`)}
                fontFamily="body"
              >
                {t.short}
              </Text>
            ))}
          </HStack>
          <HStack spacing={0} pl="28px" h="18px">
            {tanda.map((on, c) => (
              <Text
                // eslint-disable-next-line react/no-array-index-key
                key={c}
                {...cell}
                fontSize="xs"
                color="red.400"
                style={
                  on
                    ? { animation: anim((cols - 1 - c) * (step / 90), 90) }
                    : undefined
                }
              >
                {on ? tandaTeks : ''}
              </Text>
            ))}
          </HStack>
          <HStack spacing={0} pl="28px">
            {da.map((d, c) => (
              // eslint-disable-next-line react/no-array-index-key
              <Text key={c} {...cell}>
                {d}
              </Text>
            ))}
          </HStack>
          <HStack spacing={0}>
            <Text w="28px">{op === '+' ? '+' : '−'}</Text>
            {db.map((d, c) => (
              // eslint-disable-next-line react/no-array-index-key
              <Text key={c} {...cell}>
                {d}
              </Text>
            ))}
          </HStack>
          <Box h="2px" bg={lineColor} my={1} />
          <HStack spacing={0} pl="28px">
            {dh.map((d, c) => (
              <Text
                // eslint-disable-next-line react/no-array-index-key
                key={c}
                {...cell}
                color="brand.500"
                style={{ animation: anim(cols - 1 - c, step) }}
              >
                {d}
              </Text>
            ))}
          </HStack>
        </Box>
      </Flex>
      <Kesimpulan delay={cols * step + 200}>
        Hitung dari kolom <b>satuan</b> (paling kanan) ke kiri.{' '}
        {op === '+'
          ? 'Kalau hasil satu kolom 10 atau lebih, simpan 1 di kolom kirinya.'
          : 'Kalau angka atas lebih kecil, pinjam 1 dari kolom kirinya (jadi +10).'}{' '}
        Hasilnya <b>{formatAngka(hasil)}</b>.
      </Kesimpulan>
    </Box>
  );
}

// ---------- perkalian & pembagian (model luas) ----------
function ModelLuas({
  bagian,
  tinggi,
  label,
}: {
  bagian: { lebar: number; teks: string; nilai: number }[];
  tinggi: number;
  label: ReactNode;
}) {
  const colors = ['blue', 'orange'];
  const total = bagian.reduce((s, p) => s + p.lebar, 0);
  return (
    <Box>
      <Flex align="stretch" gap={0}>
        <Flex
          w="34px"
          align="center"
          justify="center"
          fontWeight={800}
          fontSize="sm"
        >
          {tinggi}
        </Flex>
        {bagian.map((p, k) => (
          <VStack
            key={p.teks}
            spacing={1}
            flex={Math.max(p.lebar / total, 0.22)}
          >
            <Text
              fontSize="xs"
              fontWeight={700}
              style={{ animation: anim(k, 600) }}
            >
              {formatAngka(p.lebar)}
            </Text>
            <Flex
              w="100%"
              h="84px"
              align="center"
              justify="center"
              direction="column"
              bg={cv(`${colors[k]}.300`)}
              color="gray.900"
              borderRadius="md"
              border="2px solid"
              borderColor={cv(`${colors[k]}.500`)}
              transformOrigin="left"
              style={{ animation: `sv-tumbuh 500ms ease ${k * 600}ms both` }}
            >
              <Text fontSize="xs" fontWeight={700}>
                {p.teks}
              </Text>
              <Text fontWeight={800}>{formatAngka(p.nilai)}</Text>
            </Flex>
          </VStack>
        ))}
      </Flex>
      <Kesimpulan delay={bagian.length * 600 + 300}>{label}</Kesimpulan>
    </Box>
  );
}

export function VisualKali({ a, b }: { a: number; b: number }) {
  const puluh = Math.floor(a / 10) * 10;
  const satu = a % 10;
  const bagian = [{ lebar: puluh, teks: `${puluh} × ${b}`, nilai: puluh * b }];
  if (satu)
    bagian.push({ lebar: satu, teks: `${satu} × ${b}`, nilai: satu * b });
  return (
    <ModelLuas
      bagian={bagian}
      tinggi={b}
      label={
        <>
          Pecah {a} menjadi {puluh}
          {satu ? ` + ${satu}` : ''}, kalikan masing-masing dengan {b}, lalu
          jumlahkan: {bagian.map((p) => formatAngka(p.nilai)).join(' + ')} ={' '}
          <b>{formatAngka(a * b)}</b>.
        </>
      }
    />
  );
}

export function VisualBagi({ a, b }: { a: number; b: number }) {
  const hasil = a / b;
  const puluh = Math.floor(hasil / 10) * 10;
  const satu = hasil % 10;
  const bagian = [{ lebar: puluh, teks: `${b} × ${puluh}`, nilai: puluh * b }];
  if (satu)
    bagian.push({ lebar: satu, teks: `${b} × ${satu}`, nilai: satu * b });
  return (
    <ModelLuas
      bagian={bagian}
      tinggi={b}
      label={
        <>
          Pembagian adalah kebalikan perkalian: cari{' '}
          <b>
            {b} × ? = {formatAngka(a)}
          </b>
          . {b} × {puluh} = {formatAngka(puluh * b)}
          {satu ? `, sisa ${formatAngka(a - puluh * b)} = ${b} × ${satu}` : ''}.
          Jadi {formatAngka(a)} : {b} = <b>{formatAngka(hasil)}</b>.
        </>
      }
    />
  );
}

// ---------- uang ----------
const WARNA_UANG: Record<number, string> = {
  500: 'yellow',
  1000: 'gray',
  2000: 'gray',
  5000: 'orange',
  10_000: 'purple',
  20_000: 'green',
  50_000: 'blue',
};

function Uang({
  nilai,
  i,
  step = 120,
  kecil = false,
}: {
  nilai: number;
  i: number;
  step?: number;
  kecil?: boolean;
}) {
  const koin = nilai < 1000 || (nilai === 1000 && kecil);
  const c = WARNA_UANG[nilai] ?? 'gray';
  if (koin) {
    return (
      <Flex
        boxSize={kecil ? '22px' : '34px'}
        borderRadius="full"
        align="center"
        justify="center"
        bg={cv(`${c}.300`)}
        border="2px solid"
        borderColor={cv(`${c}.500`)}
        color="gray.900"
        fontSize={kecil ? '7px' : '9px'}
        fontWeight={800}
        style={{ animation: anim(i, step) }}
      >
        {nilai >= 1000 ? `${nilai / 1000}rb` : nilai}
      </Flex>
    );
  }
  return (
    <Flex
      w={kecil ? '40px' : '64px'}
      h={kecil ? '22px' : '32px'}
      borderRadius="sm"
      align="center"
      justify="center"
      bg={cv(`${c}.200`)}
      border="2px solid"
      borderColor={cv(`${c}.500`)}
      color="gray.900"
      fontSize={kecil ? '8px' : '10px'}
      fontWeight={800}
      style={{ animation: anim(i, step) }}
    >
      {rp(nilai)}
    </Flex>
  );
}

export function VisualUang({
  items,
}: {
  items: { nilai: number; jumlah: number }[];
}) {
  let idx = 0;
  const total = items.reduce((s, it) => s + it.nilai * it.jumlah, 0);
  const rows = items.map((it) => {
    const start = idx;
    idx += it.jumlah + 1;
    return { ...it, start };
  });
  const step = 160;
  return (
    <VStack align="stretch" spacing={2}>
      {rows.map((it) => (
        <Flex key={it.nilai} align="center" gap={2} wrap="wrap">
          <Wrap spacing={1}>
            {Array.from({ length: it.jumlah }, (_, k) => (
              // eslint-disable-next-line react/no-array-index-key
              <WrapItem key={k}>
                <Uang nilai={it.nilai} i={it.start + k} step={step} />
              </WrapItem>
            ))}
          </Wrap>
          <Text
            fontSize="sm"
            style={{ animation: anim(it.start + it.jumlah, step) }}
          >
            = {it.jumlah} × {rp(it.nilai)} = <b>{rp(it.jumlah * it.nilai)}</b>
          </Text>
        </Flex>
      ))}
      <Kesimpulan delay={idx * step + 200}>
        Jumlahkan semuanya:{' '}
        {items.map((it) => rp(it.jumlah * it.nilai)).join(' + ')} ={' '}
        <b>{rp(total)}</b>.
      </Kesimpulan>
    </VStack>
  );
}

export function VisualKembalian({
  harga,
  bayar,
}: {
  harga: number;
  bayar: number;
}) {
  const kembali = bayar - harga;
  const pct = (harga / bayar) * 100;
  return (
    <Box>
      <HStack mb={2} spacing={2}>
        <Text fontSize="sm">Uang yang dibayar:</Text>
        <Uang nilai={bayar} i={0} />
      </HStack>
      <Flex
        h="44px"
        borderRadius="lg"
        overflow="hidden"
        fontSize="xs"
        fontWeight={800}
        color="gray.900"
      >
        <Flex
          w={`${pct}%`}
          bg={cv('orange.300')}
          align="center"
          justify="center"
          transformOrigin="left"
          style={{ animation: 'sv-tumbuh 700ms ease 300ms both' }}
        >
          Harga {rp(harga)}
        </Flex>
        <Flex
          flex={1}
          bg={cv('green.300')}
          align="center"
          justify="center"
          px={1}
          textAlign="center"
          style={{ animation: fade(1100) }}
        >
          Kembali {rp(kembali)}
        </Flex>
      </Flex>
      <Kesimpulan delay={1500}>
        Kembalian = uang dibayar − harga = {rp(bayar)} − {rp(harga)} ={' '}
        <b>{rp(kembali)}</b>.
      </Kesimpulan>
    </Box>
  );
}

export function VisualTukar({
  besar,
  kecil,
}: {
  besar: number;
  kecil: number;
}) {
  const jml = besar / kecil;
  const step = Math.max(25, 1600 / jml);
  return (
    <Box>
      <Flex align="center" gap={3} wrap="wrap">
        <Uang nilai={besar} i={0} />
        <Text fontWeight={800}>=</Text>
        <Wrap spacing={1} flex={1} minW="160px">
          {Array.from({ length: jml }, (_, k) => (
            // eslint-disable-next-line react/no-array-index-key
            <WrapItem key={k}>
              <Uang nilai={kecil} i={k + 2} step={step} kecil={jml > 12} />
            </WrapItem>
          ))}
        </Wrap>
      </Flex>
      <Kesimpulan delay={(jml + 2) * step + 200}>
        {rp(besar)} : {rp(kecil)} = <b>{jml}</b>. Jadi 1 lembar {rp(besar)} sama
        dengan <b>{jml}</b> × {rp(kecil)}.
      </Kesimpulan>
    </Box>
  );
}

// ---------- tangga satuan ----------
export function VisualTangga({
  tangga,
  dari,
  ke,
  n,
}: {
  tangga: string[];
  dari: number;
  ke: number;
  n: number;
}) {
  const stepBg = useColorModeValue('gray.100', 'whiteAlpha.200');
  const step = 600;
  return (
    <Box>
      <Box position="relative" h={`${tangga.length * 30 + 10}px`}>
        {tangga.map((u, k) => {
          const aktif = k >= dari && k <= ke;
          const langkah = k - dari;
          return (
            <Flex
              key={u}
              position="absolute"
              top={`${k * 30}px`}
              left={`${(k / (tangga.length - 1)) * 62}%`}
              align="center"
              gap={2}
            >
              <Flex
                w="52px"
                h="26px"
                borderRadius="md"
                align="center"
                justify="center"
                fontWeight={800}
                fontSize="sm"
                bg={aktif ? cv(k === ke ? 'yellow.300' : 'blue.200') : stepBg}
                color={aktif ? 'gray.900' : undefined}
                style={
                  aktif
                    ? { animation: anim(Math.max(langkah, 0), step) }
                    : undefined
                }
              >
                {u}
              </Flex>
              {aktif && (
                <Text
                  fontSize="xs"
                  fontWeight={700}
                  style={{ animation: anim(langkah, step) }}
                >
                  {formatAngka(n * 10 ** langkah)}
                  {k > dari && (
                    <Text as="span" color="red.400">
                      {' '}
                      (×10)
                    </Text>
                  )}
                </Text>
              )}
            </Flex>
          );
        })}
      </Box>
      <Kesimpulan delay={(ke - dari + 1) * step + 200}>
        Setiap <b>turun 1 anak tangga, dikali 10</b> (naik 1 anak tangga, dibagi
        10). Dari {tangga[dari]} ke {tangga[ke]} turun {ke - dari} tangga, jadi{' '}
        {n} × {formatAngka(10 ** (ke - dari))} ={' '}
        <b>
          {formatAngka(n * 10 ** (ke - dari))} {tangga[ke]}
        </b>
        .
      </Kesimpulan>
    </Box>
  );
}

// ---------- luas & keliling ----------
function Kisi({
  p,
  l,
  mode,
}: {
  p: number;
  l: number;
  mode: 'luas' | 'keliling' | 'kuadrat';
}) {
  const unit = Math.min(260 / p, 170 / l, 24);
  const w = p * unit;
  const h = l * unit;
  const grid = useColorModeValue('#CBD5E0', '#4A5568');
  const rowStep = Math.min(220, 1800 / l);
  const isi = mode !== 'keliling';
  return (
    <svg
      viewBox={`-22 -18 ${w + 44} ${h + 36}`}
      width="100%"
      style={{ maxWidth: 360, display: 'block', margin: '0 auto' }}
    >
      {Array.from({ length: l }, (_, r) => (
        <g
          key={r}
          style={isi ? { animation: fade(r * rowStep, 260) } : undefined}
        >
          {Array.from({ length: p }, (__, c) => (
            <rect
              key={c}
              x={c * unit}
              y={r * unit}
              width={unit}
              height={unit}
              style={{
                fill: isi
                  ? cv(mode === 'kuadrat' ? 'purple.300' : 'green.300')
                  : 'transparent',
                fillOpacity: isi ? 0.75 : 0,
                stroke: grid,
                strokeWidth: 0.6,
              }}
            />
          ))}
        </g>
      ))}
      <rect
        x={0}
        y={0}
        width={w}
        height={h}
        pathLength={1}
        style={{
          fill: 'none',
          stroke: cv(mode === 'keliling' ? 'red.400' : 'gray.500'),
          strokeWidth: mode === 'keliling' ? 3.5 : 1.5,
          strokeDasharray: 1,
          animation: mode === 'keliling' ? gambar(0, 2200) : undefined,
        }}
      />
      <text
        x={w / 2}
        y={-6}
        textAnchor="middle"
        fontSize={11}
        fontWeight={700}
        fill="currentColor"
      >
        {p} cm
      </text>
      <text
        x={-6}
        y={h / 2}
        textAnchor="end"
        dominantBaseline="middle"
        fontSize={11}
        fontWeight={700}
        fill="currentColor"
      >
        {l}
      </text>
      {mode === 'keliling' && (
        <>
          <text
            x={w / 2}
            y={h + 14}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            fill="currentColor"
          >
            {p} cm
          </text>
          <text
            x={w + 6}
            y={h / 2}
            dominantBaseline="middle"
            fontSize={11}
            fontWeight={700}
            fill="currentColor"
          >
            {l}
          </text>
        </>
      )}
    </svg>
  );
}

export function VisualPersegi({
  p,
  l,
  mode,
}: {
  p: number;
  l: number;
  mode: 'luas' | 'keliling';
}) {
  const persegi = p === l;
  let teks: ReactNode;
  if (mode === 'luas') {
    teks = (
      <>
        Luas = banyak kotak 1 cm² yang menutupi bangun: {l} baris × {p} kotak ={' '}
        <b>{p * l} cm²</b>.
      </>
    );
  } else {
    teks = persegi ? (
      <>
        Keliling = jalan mengelilingi tepi bangun: {p} + {p} + {p} + {p} = 4 ×{' '}
        {p} = <b>{4 * p} cm</b>.
      </>
    ) : (
      <>
        Keliling = jalan mengelilingi tepi bangun: {p} + {l} + {p} + {l} = 2 × (
        {p} + {l}) = <b>{2 * (p + l)} cm</b>.
      </>
    );
  }
  const dur = mode === 'luas' ? Math.min(220, 1800 / l) * l + 300 : 2400;
  return (
    <Box>
      <Kisi p={p} l={l} mode={mode} />
      <Kesimpulan delay={dur}>{teks}</Kesimpulan>
    </Box>
  );
}

export function VisualKuadrat({ n }: { n: number }) {
  return (
    <Box>
      <Kisi p={n} l={n} mode="kuadrat" />
      <Kesimpulan delay={Math.min(220, 1800 / n) * n + 300}>
        {n}² artinya {n} × {n}: persegi dengan {n} baris dan {n} kolom berisi{' '}
        <b>{n * n}</b> kotak. Sebaliknya, √{n * n} = <b>{n}</b>.
      </Kesimpulan>
    </Box>
  );
}

// ---------- bangun datar ----------
const BANGUN: Record<BangunNama, { d: string; info: string }> = {
  persegi: {
    d: 'M60 20 H160 V120 H60 Z',
    info: '4 sisi sama panjang · 4 sudut siku-siku',
  },
  'persegi panjang': {
    d: 'M30 35 H190 V115 H30 Z',
    info: 'Sisi berhadapan sama panjang & sejajar · 4 sudut siku-siku',
  },
  segitiga: {
    d: 'M110 18 L190 125 H30 Z',
    info: '3 sisi · 3 sudut · jumlah sudut 180°',
  },
  lingkaran: {
    d: 'M110 20 A50 50 0 1 1 109.9 20 Z',
    info: 'Tidak bersudut · semua titik tepi sama jauh dari pusat',
  },
  trapesium: {
    d: 'M70 30 H150 L195 120 H25 Z',
    info: 'Tepat sepasang sisi sejajar (atas & bawah)',
  },
  'jajar genjang': {
    d: 'M65 30 H195 L155 120 H25 Z',
    info: '2 pasang sisi sejajar · sudut berhadapan sama besar',
  },
  'layang-layang': {
    d: 'M110 12 L160 55 L110 128 L60 55 Z',
    info: '2 pasang sisi berdekatan sama panjang · diagonal tegak lurus',
  },
  'segi enam': {
    d: 'M80 22 H140 L172 72 L140 122 H80 L48 72 Z',
    info: '6 sisi · 6 sudut',
  },
};

export function VisualBangun({ nama }: { nama: BangunNama }) {
  const b = BANGUN[nama];
  return (
    <Box textAlign="center">
      <svg
        viewBox="0 0 220 140"
        width="100%"
        style={{ maxWidth: 300, display: 'block', margin: '0 auto' }}
      >
        <path
          d={b.d}
          pathLength={1}
          style={{
            fill: cv('purple.300'),
            fillOpacity: 0.35,
            stroke: cv('purple.500'),
            strokeWidth: 3,
            strokeLinejoin: 'round',
            strokeDasharray: 1,
            animation: gambar(0, 1400),
          }}
        />
      </svg>
      <Text
        fontWeight={800}
        textTransform="capitalize"
        style={{ animation: fade(1200) }}
      >
        {nama}
      </Text>
      <Kesimpulan delay={1400}>{b.info}</Kesimpulan>
    </Box>
  );
}
