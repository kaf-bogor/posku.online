'use client';

import {
  Box,
  Heading,
  Text,
  VStack,
  HStack,
  Badge,
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
  useColorModeValue,
  Divider,
  Icon,
  IconButton,
  Input,
  InputGroup,
  InputLeftElement,
  InputRightElement,
} from '@chakra-ui/react';
import { useMemo, useState } from 'react';
import { FaCalendarAlt, FaListUl, FaSearch, FaTimes } from 'react-icons/fa';
import { FiRepeat } from 'react-icons/fi';

import type {
  KalenderEvent,
  KalenderHoliday,
  KalenderKategori,
  KalenderOngoing,
} from '~/lib/utils/kalender';
import {
  KATEGORI_COLOR,
  KATEGORI_LABEL,
  formatRentang,
  parseDateISO,
} from '~/lib/utils/kalender';

import KalenderMonthView from './KalenderMonthView';
import PicWhatsAppLinks from './PicWhatsAppLinks';

function groupByMonth(events: KalenderEvent[]) {
  const sorted = [...events].sort(
    (a, b) => parseDateISO(a.start).getTime() - parseDateISO(b.start).getTime()
  );
  const map: Record<string, KalenderEvent[]> = {};
  sorted.forEach((ev) => {
    const d = parseDateISO(ev.start);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (!map[key]) map[key] = [];
    map[key].push(ev);
  });
  return Object.entries(map).map(([key, list]) => {
    const [y, m] = key.split('-').map(Number);
    const label = new Date(y, m, 1).toLocaleDateString('id-ID', {
      month: 'long',
      year: 'numeric',
    });
    return { label, events: list };
  });
}

const EventRow = ({ ev, label }: { ev: KalenderEvent; label: string }) => {
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const muted = useColorModeValue('gray.500', 'gray.400');
  const show = ev.desc || ev.pic || ev.committee;
  return (
    <Box
      bg={cardBg}
      border="1px solid"
      borderColor={borderColor}
      borderRadius="xl"
      p={3.5}
      shadow="sm"
    >
      <HStack justify="space-between" align="flex-start" spacing={2}>
        <Box minW={0} flex={1}>
          <Text fontWeight="bold" fontSize="sm" noOfLines={2}>
            {ev.name}
          </Text>
          <Text fontSize="xs" color={muted} mt={0.5}>
            {formatRentang(ev)}
          </Text>
        </Box>
        <Badge
          colorScheme={KATEGORI_COLOR[ev.category]}
          variant="subtle"
          fontSize="10px"
          flexShrink={0}
        >
          {label}
        </Badge>
      </HStack>

      {show && (
        <>
          <Divider my={2} />
          <VStack align="stretch" spacing={0.5} fontSize="xs" color={muted}>
            {ev.pic && (
              <Text>
                <Text as="b" color="inherit">
                  PIC:
                </Text>{' '}
                <PicWhatsAppLinks value={ev.pic} />
              </Text>
            )}
            {ev.committee && (
              <Text>
                <Text as="b" color="inherit">
                  Penanggung jawab:
                </Text>{' '}
                {ev.committee}
              </Text>
            )}
            {ev.desc && (
              <Text noOfLines={3} mt={1}>
                {ev.desc}
              </Text>
            )}
          </VStack>
        </>
      )}
    </Box>
  );
};

const OngoingRow = ({ o }: { o: KalenderOngoing }) => {
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const muted = useColorModeValue('gray.500', 'gray.400');
  return (
    <Box
      bg={cardBg}
      border="1px solid"
      borderColor={borderColor}
      borderRadius="xl"
      p={3.5}
      shadow="sm"
      borderLeft="4px solid"
      borderLeftColor="teal.400"
    >
      <HStack spacing={2} align="flex-start">
        <Box color="teal.500" mt={0.5}>
          <FiRepeat />
        </Box>
        <Box minW={0}>
          <Text fontWeight="bold" fontSize="sm">
            {o.name}
          </Text>
          <Text fontSize="xs" color={muted} mt={0.5}>
            {o.cadence}
          </Text>
          {o.desc && (
            <Text fontSize="xs" color={muted} mt={1}>
              {o.desc}
            </Text>
          )}
          {o.pic && (
            <Text fontSize="xs" color={muted} mt={1}>
              PIC: <PicWhatsAppLinks value={o.pic} />
            </Text>
          )}
        </Box>
      </HStack>
    </Box>
  );
};

export type KalenderViewProps = {
  events: KalenderEvent[];
  holidays?: KalenderHoliday[];
  ongoing?: KalenderOngoing[];
  categories?: KalenderKategori[];
  categoryLabels?: Partial<Record<KalenderKategori, string>>;
  searchPlaceholder?: string;
  emptyMessage?: string;
};

/**
 * Tampilan kalender yang dipakai bersama oleh Kalender POSKU dan
 * Kalender Akademik: pencarian, tab Kalender/Daftar Kegiatan, grid bulanan,
 * dan daftar kegiatan per bulan.
 */
export default function KalenderView({
  events,
  holidays = [],
  ongoing = [],
  categories = ['event', 'rutin', 'insidential'],
  categoryLabels,
  searchPlaceholder = 'Cari kegiatan...',
  emptyMessage = 'Tidak ada kegiatan yang cocok.',
}: KalenderViewProps) {
  const headingColor = useColorModeValue('gray.900', 'white');
  const subColor = useColorModeValue('gray.600', 'gray.400');
  const [tab, setTab] = useState(0);
  const [query, setQuery] = useState('');

  const searchTerm = query.trim().toLowerCase();

  const labelOf = (kategori: KalenderKategori) =>
    categoryLabels?.[kategori] ?? KATEGORI_LABEL[kategori];

  const matches = useMemo(() => {
    if (!searchTerm) return events;
    return events.filter(
      (ev) =>
        ev.name.toLowerCase().includes(searchTerm) ||
        (ev.desc ?? '').toLowerCase().includes(searchTerm)
    );
  }, [events, searchTerm]);

  const ongoingFiltered = useMemo(() => {
    if (!searchTerm) return ongoing;
    return ongoing.filter(
      (o) =>
        o.name.toLowerCase().includes(searchTerm) ||
        (o.desc ?? '').toLowerCase().includes(searchTerm)
    );
  }, [ongoing, searchTerm]);

  const firstMatch = useMemo(() => {
    if (!searchTerm || matches.length === 0) return null;
    return [...matches].sort(
      (a, b) =>
        parseDateISO(a.start).getTime() - parseDateISO(b.start).getTime()
    )[0];
  }, [matches, searchTerm]);

  const highlightKeys = useMemo(() => {
    if (!searchTerm) return undefined;
    return new Set(matches.map((ev) => `${ev.name}-${ev.start}`));
  }, [matches, searchTerm]);

  const grouped = useMemo(() => groupByMonth(matches), [matches]);

  return (
    <VStack align="stretch" spacing={6}>
      <InputGroup size="md">
        <InputLeftElement pointerEvents="none">
          <Icon as={FaSearch} color="gray.400" />
        </InputLeftElement>
        <Input
          placeholder={searchPlaceholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          borderRadius="xl"
        />
        {query && (
          <InputRightElement>
            <IconButton
              aria-label="Hapus pencarian"
              icon={<FaTimes />}
              size="sm"
              variant="ghost"
              onClick={() => setQuery('')}
            />
          </InputRightElement>
        )}
      </InputGroup>

      <Tabs
        index={tab}
        onChange={setTab}
        variant="soft-rounded"
        colorScheme="brand"
      >
        <TabList>
          <Tab>
            <HStack spacing={2}>
              <Icon as={FaCalendarAlt} />
              <Text>Kalender</Text>
            </HStack>
          </Tab>
          <Tab>
            <HStack spacing={2}>
              <Icon as={FaListUl} />
              <Text>Daftar Kegiatan</Text>
            </HStack>
          </Tab>
        </TabList>

        <TabPanels>
          <TabPanel px={0}>
            <KalenderMonthView
              events={events}
              holidays={holidays}
              targetDate={firstMatch?.start}
              highlightKeys={highlightKeys}
              categories={categories}
              categoryLabels={categoryLabels}
            />
          </TabPanel>

          <TabPanel px={0}>
            <VStack align="stretch" spacing={5}>
              {ongoingFiltered.length > 0 && (
                <Box>
                  <Heading size="sm" mb={2} color={headingColor}>
                    Program Rutin &amp; Berjalan
                  </Heading>
                  <VStack spacing={2} align="stretch">
                    {ongoingFiltered.map((o) => (
                      <OngoingRow key={o.name} o={o} />
                    ))}
                  </VStack>
                </Box>
              )}

              {grouped.map((g) => (
                <Box key={g.label}>
                  <Heading size="sm" mb={2} color={headingColor}>
                    {g.label}
                  </Heading>
                  <VStack spacing={2} align="stretch">
                    {g.events.map((ev) => (
                      <EventRow
                        key={`${ev.name}-${ev.start}`}
                        ev={ev}
                        label={labelOf(ev.category)}
                      />
                    ))}
                  </VStack>
                </Box>
              ))}

              {searchTerm &&
                matches.length === 0 &&
                ongoingFiltered.length === 0 && (
                  <Box textAlign="center" py={8}>
                    <Text color={subColor}>{emptyMessage}</Text>
                  </Box>
                )}
            </VStack>
          </TabPanel>
        </TabPanels>
      </Tabs>
    </VStack>
  );
}
