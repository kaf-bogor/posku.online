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

import { TEMPAT, formatAngka, keDigit } from '~/lib/belajar/nilaiTempat';

import { anim, cv, fade } from './anim';
import { Kesimpulan } from './VisualMatematika';

// ---------- nilai tempat ----------
export function VisualNilaiTempat({ n, sorot }: { n: number; sorot?: number }) {
  const digits = keDigit(n);
  const len = String(n).length;
  const off = TEMPAT.length - len;
  const dim = useColorModeValue('gray.50', 'whiteAlpha.50');
  const step = 220;
  return (
    <Box>
      <SimpleGrid columns={len} spacing={1}>
        {TEMPAT.slice(off).map((t, k) => {
          const i = off + k;
          const on = sorot === i;
          return (
            <VStack
              key={t.id}
              spacing={1}
              py={2}
              borderRadius="lg"
              bg={on ? cv(`${t.color}.200`) : dim}
              color={on ? 'gray.900' : undefined}
              boxShadow={
                on ? `0 0 0 2px ${cv(t.color.concat('.400'))}` : 'none'
              }
              style={{ animation: anim(k, step) }}
            >
              <Text
                fontSize="9px"
                fontWeight={700}
                color={on ? 'gray.800' : cv(`${t.color}.400`)}
                textAlign="center"
                lineHeight={1.1}
              >
                {t.short}
              </Text>
              <Text fontSize="xl" fontWeight={800}>
                {digits[i]}
              </Text>
              <Text fontSize="9px" fontWeight={700} minH="12px">
                {on ? formatAngka(digits[i] * t.nilai) : ''}
              </Text>
            </VStack>
          );
        })}
      </SimpleGrid>
      <Kesimpulan delay={len * step + 200}>
        {sorot != null ? (
          <>
            Angka <b>{digits[sorot]}</b> ada di kolom{' '}
            <b>{TEMPAT[sorot].label.toLowerCase()}</b>, jadi nilainya{' '}
            {digits[sorot]} × {formatAngka(TEMPAT[sorot].nilai)} ={' '}
            <b>{formatAngka(digits[sorot] * TEMPAT[sorot].nilai)}</b>.
          </>
        ) : (
          <>Baca dari kiri: tiap kolom bernilai 10 kali kolom di kanannya.</>
        )}
      </Kesimpulan>
    </Box>
  );
}

// ---------- suku kata ----------
const SUKU_COLORS = ['brand', 'teal', 'purple', 'pink'];

export function VisualSukuKata({
  kata,
}: {
  kata: { kata: string; suku: string[] }[];
}) {
  const chipShade = useColorModeValue('100', '700');
  const chipText = useColorModeValue('800', '50');
  let idx = 0;
  const step = 380;
  const total = kata.reduce((s, k) => s + k.suku.length, 0);
  return (
    <Box>
      <Wrap spacing={3}>
        {kata.map((k, wi) => (
          // eslint-disable-next-line react/no-array-index-key
          <WrapItem key={`${k.kata}-${wi}`}>
            <HStack spacing={0.5}>
              {k.suku.map((s, si) => {
                idx += 1;
                const c = SUKU_COLORS[si % SUKU_COLORS.length];
                return (
                  <Flex
                    // eslint-disable-next-line react/no-array-index-key
                    key={si}
                    direction="column"
                    align="center"
                    style={{ animation: anim(idx - 1, step) }}
                  >
                    <Text fontSize="9px">👏 {idx}</Text>
                    <Box
                      px={1.5}
                      py={0.5}
                      borderRadius="md"
                      fontWeight={800}
                      fontSize="lg"
                      bg={`${c}.${chipShade}`}
                      color={`${c}.${chipText}`}
                    >
                      {s}
                    </Box>
                  </Flex>
                );
              })}
            </HStack>
          </WrapItem>
        ))}
      </Wrap>
      <Kesimpulan delay={total * step + 200}>
        Tepuk satu kali untuk setiap suku kata. Setiap suku kata punya satu
        bunyi vokal. Totalnya <b>{total} suku kata</b>.
      </Kesimpulan>
    </Box>
  );
}

// ---------- diagram ----------
const DENYUT = 'sv-denyut 1.2s ease-in-out 3';
const TINTA = '#1A202C';
const KUNING = cv('yellow.400');
function Label({
  x,
  y,
  teks,
  on,
  dim,
  anchor = 'middle',
}: {
  x: number;
  y: number;
  teks: string;
  on: boolean;
  dim: boolean;
  anchor?: 'start' | 'middle' | 'end';
}) {
  const w = teks.length * 6.2 + 12;
  let rx = x - w / 2;
  if (anchor === 'start') rx = x;
  else if (anchor === 'end') rx = x - w;
  return (
    <g
      style={{
        opacity: dim ? 0.35 : 1,
        animation: on ? DENYUT : undefined,
      }}
    >
      <rect
        x={rx}
        y={y - 10}
        width={w}
        height={18}
        rx={9}
        style={{
          fill: on ? cv('yellow.300') : cv('gray.600'),
          fillOpacity: on ? 1 : 0.85,
        }}
      />
      <text
        x={rx + w / 2}
        y={y + 3}
        textAnchor="middle"
        fontSize={10}
        fontWeight={800}
        style={{ fill: on ? TINTA : '#fff' }}
      >
        {teks}
      </text>
    </g>
  );
}

function DiagramHujan({ sorot }: { sorot: string }) {
  const semua = sorot === 'semua';
  const L = (k: string) => ({
    on: semua || sorot === k,
    dim: !semua && sorot !== k,
  });
  return (
    <svg
      viewBox="0 0 320 210"
      width="100%"
      style={{ maxWidth: 420, display: 'block', margin: '0 auto' }}
    >
      {/* langit */}
      <rect
        x={0}
        y={0}
        width={320}
        height={210}
        rx={14}
        style={{ fill: cv('blue.50'), fillOpacity: 0.15 }}
      />
      {/* matahari */}
      <g style={{ animation: 'sv-denyut 3s ease-in-out infinite' }}>
        <circle cx={38} cy={36} r={18} style={{ fill: KUNING }} />
      </g>
      {/* laut */}
      <path
        d="M0 160 Q20 152 40 160 T80 160 T120 160 T160 160 V210 H0 Z"
        style={{ fill: cv('blue.400') }}
      />
      {/* daratan */}
      <path
        d="M160 160 Q220 140 320 150 V210 H160 Z"
        style={{ fill: cv('green.600') }}
      />
      {/* pohon */}
      <rect
        x={287}
        y={122}
        width={6}
        height={28}
        style={{ fill: cv('orange.700') }}
      />
      <circle cx={290} cy={116} r={16} style={{ fill: cv('green.400') }} />
      {/* awan */}
      <g style={{ animation: fade(400, 800) }}>
        <ellipse cx={170} cy={45} rx={42} ry={18} style={{ fill: '#E2E8F0' }} />
        <ellipse cx={145} cy={50} rx={24} ry={14} style={{ fill: '#E2E8F0' }} />
        <ellipse cx={198} cy={52} rx={24} ry={13} style={{ fill: '#CBD5E0' }} />
      </g>
      {/* uap naik dari laut */}
      {[40, 70, 100].map((x, k) => (
        <path
          key={x}
          d={`M${x} 150 q4 -8 0 -16 q-4 -8 0 -16`}
          style={{
            fill: 'none',
            stroke: cv('blue.200'),
            strokeWidth: 2,
            animation: `sv-naik 2.2s ease-in ${k * 0.5}s infinite`,
          }}
        />
      ))}
      {/* uap dari pohon */}
      <path
        d="M298 98 q4 -6 0 -12 q-4 -6 0 -12"
        style={{
          fill: 'none',
          stroke: cv('green.200'),
          strokeWidth: 2,
          animation: 'sv-naik 2.4s ease-in 0.3s infinite',
        }}
      />
      {/* hujan */}
      {[188, 200, 212, 224, 236].map((x, k) => (
        <line
          key={x}
          x1={x}
          y1={72}
          x2={x - 3}
          y2={84}
          style={{
            stroke: cv('blue.400'),
            strokeWidth: 2,
            strokeLinecap: 'round',
            animation: `sv-jatuh 1.1s linear ${k * 0.18}s infinite`,
          }}
        />
      ))}
      {/* panah meresap */}
      <path
        d="M215 172 V196"
        style={{
          stroke: cv('orange.300'),
          strokeWidth: 2,
          strokeDasharray: '4 4',
          animation: 'sv-alir 0.8s linear infinite',
        }}
      />

      <Label x={70} y={108} teks="1. Evaporasi" {...L('evaporasi')} />
      <Label x={170} y={18} teks="2. Kondensasi" {...L('kondensasi')} />
      <Label x={212} y={102} teks="3. Presipitasi" {...L('presipitasi')} />
      <Label
        x={316}
        y={70}
        teks="Transpirasi"
        anchor="end"
        {...L('transpirasi')}
      />
      <Label x={215} y={202} teks="Infiltrasi" {...L('infiltrasi')} />
      <Label x={38} y={66} teks="Matahari" {...L('matahari')} />
    </svg>
  );
}

const WUJUD_NODE = {
  padat: { x: 48, y: 190, e: '🧊', t: 'Padat' },
  cair: { x: 272, y: 190, e: '💧', t: 'Cair' },
  gas: { x: 160, y: 48, e: '💨', t: 'Gas' },
};

const WUJUD_PANAH: {
  id: string;
  dari: keyof typeof WUJUD_NODE;
  ke: keyof typeof WUJUD_NODE;
  off: number;
}[] = [
  { id: 'mencair', dari: 'padat', ke: 'cair', off: -10 },
  { id: 'membeku', dari: 'cair', ke: 'padat', off: -10 },
  { id: 'menguap', dari: 'cair', ke: 'gas', off: -10 },
  { id: 'mengembun', dari: 'gas', ke: 'cair', off: -10 },
  { id: 'menyublim', dari: 'padat', ke: 'gas', off: 10 },
  { id: 'mengkristal', dari: 'gas', ke: 'padat', off: 10 },
];

function DiagramWujud({ sorot }: { sorot: string }) {
  const semua = sorot === 'semua';
  return (
    <svg
      viewBox="0 0 320 240"
      width="100%"
      style={{ maxWidth: 400, display: 'block', margin: '0 auto' }}
    >
      <defs>
        <marker
          id="sv-ujung"
          viewBox="0 0 10 10"
          refX={8}
          refY={5}
          markerWidth={6}
          markerHeight={6}
          orient="auto-start-reverse"
        >
          <path d="M0 0 L10 5 L0 10 Z" style={{ fill: 'currentColor' }} />
        </marker>
      </defs>
      {WUJUD_PANAH.map((p, k) => {
        const a = WUJUD_NODE[p.dari];
        const b = WUJUD_NODE[p.ke];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy);
        const nx = (-dy / len) * p.off;
        const ny = (dx / len) * p.off;
        const sx = a.x + (dx / len) * 30 + nx;
        const sy = a.y + (dy / len) * 30 + ny;
        const ex = b.x - (dx / len) * 30 + nx;
        const ey = b.y - (dy / len) * 30 + ny;
        const on = semua || sorot === p.id;
        // Label panah luar digeser keluar; panah dalam ditaruh di garisnya
        // agar tidak menumpuk di tengah segitiga.
        const cx0 = (sx + ex) / 2;
        const cy0 = (sy + ey) / 2;
        const keTengah = nx * (160 - cx0) + ny * (143 - cy0) > 0;
        const geser = keTengah ? 0 : 2.4;
        const mx = cx0 + nx * geser;
        const my = cy0 + ny * geser;
        return (
          <g
            key={p.id}
            style={{
              color: on ? cv('orange.400') : cv('gray.500'),
              opacity: on ? 1 : 0.35,
              animation: fade(k * 150),
            }}
          >
            <line
              x1={sx}
              y1={sy}
              x2={ex}
              y2={ey}
              markerEnd="url(#sv-ujung)"
              style={{
                stroke: 'currentColor',
                strokeWidth: on ? 3 : 1.6,
                strokeDasharray: on && !semua ? '6 4' : undefined,
                animation:
                  on && !semua ? 'sv-alir 0.6s linear infinite' : undefined,
              }}
            />
            <Label x={mx} y={my} teks={p.id} on={on && !semua} dim={false} />
          </g>
        );
      })}
      {Object.values(WUJUD_NODE).map((n) => (
        <g key={n.t}>
          <circle
            cx={n.x}
            cy={n.y}
            r={26}
            style={{
              fill: cv('blue.100'),
              stroke: cv('blue.400'),
              strokeWidth: 2,
            }}
          />
          <text x={n.x} y={n.y + 2} textAnchor="middle" fontSize={20}>
            {n.e}
          </text>
          <text
            x={n.x}
            y={n.t === 'Gas' ? n.y - 32 : n.y + 42}
            textAnchor="middle"
            fontSize={11}
            fontWeight={800}
            fill="currentColor"
          >
            {n.t}
          </text>
        </g>
      ))}
    </svg>
  );
}

function DiagramTumbuhan({ sorot }: { sorot: string }) {
  const glow = (k: string) =>
    sorot === k
      ? {
          filter: 'drop-shadow(0 0 6px rgba(236,201,75,0.95))',
          animation: DENYUT,
        }
      : { opacity: 0.55 };
  return (
    <svg
      viewBox="0 0 320 210"
      width="100%"
      style={{ maxWidth: 400, display: 'block', margin: '0 auto' }}
    >
      <rect
        x={0}
        y={140}
        width={320}
        height={70}
        rx={10}
        style={{ fill: cv('orange.800'), fillOpacity: 0.55 }}
      />
      <g style={glow('akar')}>
        {[
          'M160 142 Q150 170 128 190',
          'M160 142 Q165 175 160 200',
          'M160 142 Q176 166 196 186',
          'M152 160 Q140 170 136 176',
        ].map((d) => (
          <path
            key={d}
            d={d}
            style={{
              fill: 'none',
              stroke: cv('yellow.700'),
              strokeWidth: 3,
              strokeLinecap: 'round',
            }}
          />
        ))}
      </g>
      <g style={glow('batang')}>
        <rect
          x={156}
          y={58}
          width={8}
          height={86}
          rx={3}
          style={{ fill: cv('green.700') }}
        />
      </g>
      <g style={glow('daun')}>
        <path
          d="M160 110 Q120 86 102 104 Q130 120 160 110 Z"
          style={{ fill: cv('green.400') }}
        />
        <path
          d="M160 90 Q205 64 222 84 Q190 102 160 90 Z"
          style={{ fill: cv('green.400') }}
        />
      </g>
      <g style={glow('bunga')}>
        {[0, 72, 144, 216, 288].map((r) => (
          <ellipse
            key={r}
            cx={160}
            cy={42}
            rx={8}
            ry={15}
            transform={`rotate(${r} 160 56)`}
            style={{ fill: cv('pink.300') }}
          />
        ))}
        <circle cx={160} cy={56} r={7} style={{ fill: KUNING }} />
      </g>
      <Label
        x={240}
        y={40}
        teks="bunga"
        on={sorot === 'bunga'}
        dim={false}
        anchor="start"
      />
      <Label
        x={232}
        y={88}
        teks="daun"
        on={sorot === 'daun'}
        dim={false}
        anchor="start"
      />
      <Label x={72} y={128} teks="batang" on={sorot === 'batang'} dim={false} />
      <Label
        x={240}
        y={180}
        teks="akar"
        on={sorot === 'akar'}
        dim={false}
        anchor="start"
      />
      <line
        x1={238}
        y1={40}
        x2={175}
        y2={46}
        style={{ stroke: 'currentColor', strokeWidth: 0.8 }}
      />
      <line
        x1={230}
        y1={88}
        x2={212}
        y2={86}
        style={{ stroke: 'currentColor', strokeWidth: 0.8 }}
      />
      <line
        x1={98}
        y1={128}
        x2={155}
        y2={128}
        style={{ stroke: 'currentColor', strokeWidth: 0.8 }}
      />
      <line
        x1={238}
        y1={180}
        x2={198}
        y2={184}
        style={{ stroke: 'currentColor', strokeWidth: 0.8 }}
      />
    </svg>
  );
}

function DiagramPeta({ sorot }: { sorot: string }) {
  const ring = (k: string) =>
    sorot === k
      ? {
          stroke: KUNING,
          strokeWidth: 3,
          fill: 'none',
          animation: DENYUT,
        }
      : { stroke: 'none', fill: 'none' };
  const semua = sorot === 'peta';
  return (
    <svg
      viewBox="0 0 320 210"
      width="100%"
      style={{ maxWidth: 420, display: 'block', margin: '0 auto' }}
    >
      <rect
        x={2}
        y={2}
        width={316}
        height={206}
        rx={10}
        style={{ fill: '#FFFDF5', stroke: '#A0AEC0' }}
      />
      {/* judul */}
      <text
        x={160}
        y={22}
        textAnchor="middle"
        fontSize={12}
        fontWeight={800}
        fill="#2D3748"
      >
        PETA PULAU CERIA
      </text>
      {/* peta */}
      <rect
        x={14}
        y={32}
        width={210}
        height={150}
        style={{ fill: cv('blue.300') }}
      />
      <path
        d="M50 80 Q70 50 120 60 Q170 52 190 90 Q205 130 160 160 Q110 175 70 150 Q35 120 50 80 Z"
        style={{ fill: cv('green.400') }}
      />
      <path
        d="M110 120 L125 95 L140 120 Z"
        style={{ fill: cv('orange.600') }}
      />
      <path
        d="M128 122 L140 102 L152 122 Z"
        style={{ fill: cv('orange.700') }}
      />
      <circle cx={85} cy={100} r={4} style={{ fill: '#E53E3E' }} />
      <text x={92} y={103} fontSize={8} fill="#1A202C">
        Kota
      </text>
      {/* mata angin */}
      <g transform="translate(272 58)">
        <path d="M0 -22 L6 0 L0 22 L-6 0 Z" style={{ fill: '#2D3748' }} />
        <path d="M0 -22 L6 0 L-6 0 Z" style={{ fill: '#E53E3E' }} />
        <text
          x={0}
          y={-26}
          textAnchor="middle"
          fontSize={10}
          fontWeight={800}
          fill="#1A202C"
        >
          U
        </text>
        <text x={0} y={34} textAnchor="middle" fontSize={9} fill="#1A202C">
          S
        </text>
        <text x={-14} y={3} textAnchor="middle" fontSize={9} fill="#1A202C">
          B
        </text>
        <text x={14} y={3} textAnchor="middle" fontSize={9} fill="#1A202C">
          T
        </text>
      </g>
      {/* legenda */}
      <g transform="translate(234 98)">
        <text x={0} y={0} fontSize={9} fontWeight={800} fill="#1A202C">
          Legenda
        </text>
        {[
          ['blue.300', 'Perairan'],
          ['green.400', 'Dataran rendah'],
          ['orange.600', 'Pegunungan'],
        ].map(([c, t], k) => (
          <g key={t} transform={`translate(0 ${12 + k * 13})`}>
            <rect width={10} height={8} style={{ fill: cv(c) }} />
            <text x={14} y={7} fontSize={8} fill="#1A202C">
              {t}
            </text>
          </g>
        ))}
        <g transform="translate(0 51)">
          <circle cx={5} cy={4} r={3} style={{ fill: '#E53E3E' }} />
          <text x={14} y={7} fontSize={8} fill="#1A202C">
            Kota
          </text>
        </g>
      </g>
      {/* skala */}
      <g transform="translate(30 196)">
        <rect width={40} height={5} style={{ fill: TINTA }} />
        <rect
          x={40}
          width={40}
          height={5}
          style={{ fill: '#fff', stroke: TINTA, strokeWidth: 0.8 }}
        />
        <text x={92} y={6} fontSize={8} fill="#1A202C">
          Skala 1 : 100.000
        </text>
      </g>
      {/* sorotan */}
      <rect x={60} y={8} width={200} height={20} rx={6} style={ring('judul')} />
      <rect
        x={244}
        y={24}
        width={56}
        height={70}
        rx={8}
        style={ring('mata-angin')}
      />
      <rect
        x={228}
        y={86}
        width={88}
        height={72}
        rx={8}
        style={ring('legenda')}
      />
      <rect
        x={24}
        y={186}
        width={150}
        height={20}
        rx={6}
        style={ring('skala')}
      />
      <rect
        x={12}
        y={30}
        width={214}
        height={154}
        rx={4}
        style={ring('warna')}
      />
      {semua && (
        <rect
          x={4}
          y={4}
          width={312}
          height={202}
          rx={10}
          style={{
            ...ring('x'),
            stroke: KUNING,
            strokeWidth: 3,
            fill: 'none',
          }}
        />
      )}
    </svg>
  );
}

const DIAGRAM_KET: Record<string, Record<string, string>> = {
  hujan: {
    semua:
      'Air menguap (evaporasi) → mengembun jadi awan (kondensasi) → turun sebagai hujan (presipitasi) → meresap ke tanah (infiltrasi).',
    evaporasi:
      'Panas matahari membuat air laut, sungai, dan danau menguap naik.',
    kondensasi:
      'Uap air di udara yang dingin mengembun menjadi titik air → terbentuk awan.',
    presipitasi: 'Titik air di awan makin berat lalu turun sebagai hujan.',
    transpirasi: 'Tumbuhan melepaskan uap air lewat daunnya.',
    infiltrasi: 'Air hujan meresap ke dalam tanah menjadi air tanah.',
    matahari: 'Matahari memberi panas sehingga air bisa menguap.',
  },
  wujud: {
    semua: 'Benda bisa berubah wujud antara padat, cair, dan gas.',
    mencair: 'Padat → cair karena dipanaskan (es → air).',
    membeku: 'Cair → padat karena didinginkan (air → es).',
    menguap: 'Cair → gas karena dipanaskan (air mendidih).',
    mengembun: 'Gas → cair karena didinginkan (embun di gelas es).',
    menyublim: 'Padat → gas langsung (kapur barus).',
    mengkristal: 'Gas → padat langsung (salju terbentuk).',
  },
  tumbuhan: {
    akar: 'Akar menyerap air & zat hara dan menguatkan tumbuhan.',
    batang: 'Batang mengangkut air dan makanan serta menopang tumbuhan.',
    daun: 'Daun tempat fotosintesis: cahaya + air + karbon dioksida → makanan + oksigen.',
    bunga: 'Bunga alat perkembangbiakan, menghasilkan biji.',
  },
  peta: {
    peta: 'Peta = gambar permukaan bumi di bidang datar, diperkecil dengan skala.',
    legenda: 'Legenda menjelaskan arti simbol dan warna di peta.',
    skala: 'Skala = perbandingan jarak di peta dengan jarak sebenarnya.',
    'mata-angin': 'Mata angin menunjukkan arah: Utara, Selatan, Timur, Barat.',
    warna: 'Biru = perairan, hijau = dataran rendah, cokelat = pegunungan.',
  },
};

export function VisualDiagram({
  nama,
  sorot,
}: {
  nama: 'hujan' | 'wujud' | 'tumbuhan' | 'peta';
  sorot: string;
}) {
  let svg = <DiagramPeta sorot={sorot} />;
  if (nama === 'hujan') svg = <DiagramHujan sorot={sorot} />;
  else if (nama === 'wujud') svg = <DiagramWujud sorot={sorot} />;
  else if (nama === 'tumbuhan') svg = <DiagramTumbuhan sorot={sorot} />;
  const ket = DIAGRAM_KET[nama]?.[sorot];
  return (
    <Box>
      <Box style={{ animation: fade(0, 500) }}>{svg}</Box>
      {ket && <Kesimpulan delay={700}>{ket}</Kesimpulan>}
    </Box>
  );
}

// ---------- pasangan kata ----------
export function VisualPasangan({
  kiri,
  kanan,
  relasi,
}: {
  kiri: string;
  kanan: string;
  relasi: 'sinonim' | 'antonim' | 'baku' | 'arti' | 'tulisan';
}) {
  const salah = relasi === 'baku' || relasi === 'tulisan';
  const kiriBg = useColorModeValue(
    salah ? 'red.50' : 'blue.50',
    salah ? 'red.900' : 'blue.900'
  );
  const kananBg = useColorModeValue('green.50', 'green.900');
  const simbol = {
    sinonim: '=',
    antonim: '↔',
    baku: '→',
    arti: 'artinya',
    tulisan: '→',
  }[relasi];
  const judul = {
    sinonim: 'Sinonim = persamaan kata',
    antonim: 'Antonim = lawan kata',
    baku: 'Tidak baku → baku',
    arti: 'Arti kata',
    tulisan: 'Salah tulis → benar',
  }[relasi];
  return (
    <Box>
      <Text fontSize="xs" fontWeight={700} mb={2} textAlign="center">
        {judul}
      </Text>
      <Flex align="center" justify="center" gap={3} wrap="wrap">
        <Box
          px={4}
          py={2}
          borderRadius="xl"
          bg={kiriBg}
          fontWeight={800}
          fontSize="lg"
          textDecoration={salah ? 'line-through' : undefined}
          style={{ animation: anim(0) }}
        >
          {salah && '✗ '}
          {kiri}
        </Box>
        <Text
          fontWeight={800}
          fontSize={relasi === 'arti' ? 'sm' : '2xl'}
          style={{ animation: anim(1, 400) }}
        >
          {simbol}
        </Text>
        <Box
          px={4}
          py={2}
          borderRadius="xl"
          bg={kananBg}
          fontWeight={800}
          fontSize="lg"
          style={{ animation: anim(2, 400) }}
        >
          {salah && '✓ '}
          {kanan}
        </Box>
      </Flex>
    </Box>
  );
}

// ---------- kartu ----------
export function VisualKartu({ emoji, teks }: { emoji: string; teks: string }) {
  const bg = useColorModeValue('orange.50', 'whiteAlpha.100');
  return (
    <Flex align="center" gap={4} bg={bg} borderRadius="xl" p={4}>
      <Text
        fontSize="44px"
        lineHeight={1}
        style={{
          animation:
            'sv-muncul 400ms ease both, sv-denyut 1.4s ease-in-out 400ms 2',
        }}
      >
        {emoji}
      </Text>
      <Text fontWeight={800} fontSize="md" style={{ animation: fade(300) }}>
        {teks}
      </Text>
    </Flex>
  );
}
