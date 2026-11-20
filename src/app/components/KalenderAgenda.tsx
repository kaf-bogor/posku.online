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
import { useContext } from 'react';
import { FaCalendarAlt } from 'react-icons/fa';

import SectionHeader from '~/lib/components/SectionHeader';
import { AppContext } from '~/lib/context/app';
import type { KalenderEvent, KalenderOngoing } from '~/lib/utils/kalender';
import {
  KATEGORI_COLOR,
  KATEGORI_LABEL,
  parseDateISO,
} from '~/lib/utils/kalender';

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** "Hari ini" / "Besok" / "4 hari lagi" — null bila tanggal tak diketahui. */
function countdown(start: string, today: Date | null): string | null {
  if (!today) return null;
  const diff = Math.round(
    (startOfDay(parseDateISO(start)) - startOfDay(today)) / DAY_MS
  );
  if (diff <= 0) return 'Hari ini';
  if (diff === 1) return 'Besok';
  return `${diff} hari lagi`;
}

function dateParts(iso: string) {
  const d = parseDateISO(iso);
  return {
    day: d.getDate(),
    weekday: d.toLocaleDateString('id-ID', { weekday: 'short' }),
    month: d.toLocaleDateString('id-ID', { month: 'short' }),
  };
}

function untilLabel(ev: KalenderEvent): string | null {
  if (!ev.end || ev.end === ev.start) return null;
  const e = parseDateISO(ev.end);
  return `sampai ${e.getDate()} ${e.toLocaleDateString('id-ID', { month: 'short' })}`;
}

// Program tanpa tanggal pasti tampil lebih dulu (paling sering ditanyakan).
const FLEXIBLE_RE = /menyusul|belum ditentukan|insidental/i;

// Gaya baris: acara terdekat ditonjolkan, sisanya tenang.
const ROW_STYLE = {
  next: {
    numeral: ['brand.600', 'brand.200'],
    numeralSize: '34px',
    titleSize: 'md',
    pill: { fontWeight: 'semibold', px: 2.5, py: 1 },
    pillText: ['brand.700', 'brand.200'],
    pillBg: ['brand.50', 'whiteAlpha.100'],
  },
  regular: {
    numeral: ['gray.700', 'gray.200'],
    numeralSize: '28px',
    titleSize: 'sm',
    pill: { fontWeight: 'medium', px: 0, py: 0 },
    pillText: ['gray.500', 'gray.400'],
    pillBg: ['transparent', 'transparent'],
  },
} as const;

function AgendaRow({
  ev,
  today,
  isNext,
}: {
  ev: KalenderEvent;
  today: Date | null;
  isNext: boolean;
}) {
  const st = ROW_STYLE[isNext ? 'next' : 'regular'];
  const { bgColor } = useContext(AppContext);
  const { day, weekday, month } = dateParts(ev.start);
  const numeralColor = useColorModeValue(st.numeral[0], st.numeral[1]);
  const pillText = useColorModeValue(st.pillText[0], st.pillText[1]);
  const pillBg = useColorModeValue(st.pillBg[0], st.pillBg[1]);
  const muted = useColorModeValue('gray.500', 'gray.400');
  const categoryColor = useColorModeValue(
    `${KATEGORI_COLOR[ev.category]}.600`,
    `${KATEGORI_COLOR[ev.category]}.300`
  );
  const until = untilLabel(ev);
  const when = countdown(ev.start, today);

  return (
    <Flex as="li" align="center" gap={4} py={3}>
      <VStack
        as="time"
        // eslint-disable-next-line react/no-unknown-property
        dateTime={ev.start}
        spacing={0}
        w="52px"
        flexShrink={0}
        align="center"
        // latar menutupi garis waktu di belakang angka
        bg={bgColor}
        py={1}
      >
        <Text
          fontFamily="heading"
          fontWeight={600}
          fontSize={st.numeralSize}
          lineHeight="1"
          color={numeralColor}
          sx={{ fontVariantNumeric: 'lining-nums' }}
        >
          {day}
        </Text>
        <Text fontSize="11px" color={muted} mt={1} lineHeight="1.2">
          {weekday}, {month}
        </Text>
      </VStack>

      <Box flex={1} minW={0}>
        <Text
          fontSize={st.titleSize}
          fontWeight="semibold"
          noOfLines={2}
          lineHeight="1.35"
        >
          {ev.name}
        </Text>
        <Text fontSize="xs" color={categoryColor} mt={0.5}>
          {KATEGORI_LABEL[ev.category]}
          <Text as="span" color={muted} hidden={!until}>
            {` ${until ?? ''}`}
          </Text>
        </Text>
      </Box>

      <Text
        hidden={!when}
        fontSize="xs"
        {...st.pill}
        color={pillText}
        bg={pillBg}
        rounded="full"
        flexShrink={0}
        whiteSpace="nowrap"
      >
        {when}
      </Text>
    </Flex>
  );
}

export default function KalenderAgenda({
  upcoming,
  ongoing,
  today,
}: {
  upcoming: KalenderEvent[];
  ongoing: KalenderOngoing[];
  today: Date | null;
}) {
  const { bgColor } = useContext(AppContext);
  const muted = useColorModeValue('gray.500', 'gray.400');
  const rule = useColorModeValue('gray.100', 'whiteAlpha.100');
  const timeline = useColorModeValue('gray.200', 'whiteAlpha.200');

  const programs = [
    ...ongoing.filter((o) => FLEXIBLE_RE.test(o.cadence)),
    ...ongoing.filter((o) => !FLEXIBLE_RE.test(o.cadence)),
  ];

  return (
    <Box>
      <SectionHeader
        title="Kalender POSKU"
        icon={FaCalendarAlt}
        viewAllLink="/kalender_posku"
        viewAllText="Lihat Semua Kegiatan"
      />

      {upcoming.length === 0 && programs.length === 0 ? (
        <Text color={muted} fontSize="sm">
          Belum ada kegiatan terjadwal. Cek lagi setelah rapat pengurus
          berikutnya.
        </Text>
      ) : null}

      {upcoming.length > 0 ? (
        <Box bg={bgColor} rounded="card" boxShadow="soft" px={4} py={1}>
          <Box
            as="ol"
            listStyleType="none"
            position="relative"
            sx={{
              '& > li + li': { borderTop: '1px solid', borderColor: rule },
            }}
          >
            {/* garis waktu tipis di belakang kolom tanggal */}
            <Box
              position="absolute"
              left="26px"
              top="18px"
              bottom="18px"
              w="1px"
              bg={timeline}
              zIndex={0}
              display={upcoming.length > 1 ? 'block' : 'none'}
              aria-hidden
            />
            {upcoming.map((ev, i) => (
              <Box
                key={`${ev.name}-${ev.start}`}
                position="relative"
                zIndex={1}
              >
                <AgendaRow ev={ev} today={today} isNext={i === 0} />
              </Box>
            ))}
          </Box>
        </Box>
      ) : null}

      {programs.length > 0 ? (
        <Box mt={5}>
          <HStack justify="space-between" align="baseline" mb={2} px={1}>
            <Text fontSize="sm" fontWeight="semibold">
              Program berjalan
            </Text>
            <Text fontSize="xs" color={muted}>
              Jadwal fleksibel
            </Text>
          </HStack>
          <SimpleGrid
            columns={{ base: 1, md: 2 }}
            spacingX={6}
            bg={bgColor}
            rounded="card"
            boxShadow="soft"
            px={4}
            py={1}
          >
            {programs.map((o) => (
              <Box
                key={o.name}
                py={3}
                borderBottom="1px solid"
                borderColor={rule}
                _last={{ borderBottom: 'none' }}
              >
                <Text fontSize="sm" fontWeight="medium" noOfLines={1}>
                  {o.name}
                </Text>
                <Text fontSize="xs" color={muted} noOfLines={2} mt={0.5}>
                  {o.cadence}
                </Text>
              </Box>
            ))}
          </SimpleGrid>
        </Box>
      ) : null}

      <Text fontSize="xs" color={muted} mt={3} px={1}>
        Sumber: kalender program POSKU tahun ajaran 2026/2027
      </Text>
    </Box>
  );
}
