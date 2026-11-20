'use client';

import {
  VStack,
  HStack,
  Box,
  Text,
  Spinner,
  Center,
  useColorModeValue,
  Flex,
  Icon,
  Badge,
} from '@chakra-ui/react';
import { format } from 'date-fns';
import { id as localeID } from 'date-fns/locale';
import Link from 'next/link';
import { useContext, useEffect, useMemo, useState } from 'react';
import {
  FaUsers,
  FaEnvelopeOpenText,
  FaNewspaper,
  FaCalendarAlt,
  FaHourglassHalf,
  FaCalendarCheck,
  FaUserCheck,
  FaBookOpen,
  FaChevronRight,
  FaGraduationCap,
} from 'react-icons/fa';
import { FiHelpCircle } from 'react-icons/fi';

import HeroSection from '~/lib/components/HeroSection';
import OnlineNow from '~/lib/components/OnlineNow';
import SectionHeader from '~/lib/components/SectionHeader';
import { AppContext } from '~/lib/context/app';
import { storageUrl } from '~/lib/context/baseUrl';
import {
  POSKU_SUGGESTION_POOL,
  mixSuggestions,
} from '~/lib/data/chatSuggestions';
import rawKalender from '~/lib/data/kalender_posku.json';
import { listEvents, listNews } from '~/lib/services/contentService';
import type { EventItem } from '~/lib/types/event';
import type { NewsItem } from '~/lib/types/news';
import { contentDetailHref, MENU_HREF } from '~/lib/utils/homeLinks';
import type {
  KalenderData,
  KalenderEvent,
  KalenderOngoing,
} from '~/lib/utils/kalender';
import {
  KATEGORI_COLOR,
  KATEGORI_LABEL,
  formatRentang,
  upcomingEvents,
} from '~/lib/utils/kalender';

import DataChatBox from './components/DataChatBox';
import MainMenus from './components/MainMenus';

const KalenderSection = ({
  upcoming,
  ongoing,
}: {
  upcoming: KalenderEvent[];
  ongoing: KalenderOngoing[];
}) => {
  const { bgColor } = useContext(AppContext);
  const dateColor = useColorModeValue('gray.600', 'gray.300');
  const mutedColor = useColorModeValue('gray.500', 'gray.400');
  const alwaysOn = ongoing.filter((o) =>
    /menyusul|belum ditentukan|insidental/i.test(o.cadence)
  );
  const othersOngoing = ongoing.filter(
    (o) => !/menyusul|belum ditentukan|insidental/i.test(o.cadence)
  );
  const displayOnGoing = [...alwaysOn, ...othersOngoing];

  return (
    <Box>
      <SectionHeader
        title="Kalender POSKU"
        icon={FaCalendarAlt}
        viewAllLink="/kalender_posku"
        viewAllText="Lihat Semua Kegiatan"
      />

      {/* 4 kegiatan akan datang — dalam satu baris */}
      <Box overflowX="auto" pb={1}>
        {upcoming.length === 0 && displayOnGoing.length === 0 && (
          <Text color={mutedColor} fontSize="sm">
            Belum ada kegiatan.
          </Text>
        )}
        <HStack spacing={3} align="stretch" minW="max-content">
          {upcoming.map((ev) => (
            <Flex
              key={`${ev.name}-${ev.start}`}
              bg={bgColor}
              w={{ base: '190px', md: '210px' }}
              flexShrink={0}
              p={3.5}
              flexDir="column"
              rounded="card"
              boxShadow="soft"
            >
              <HStack spacing={1.5} mb={2}>
                <Box
                  color={
                    KATEGORI_COLOR[ev.category] === 'purple'
                      ? 'purple.400'
                      : 'blue.400'
                  }
                >
                  <FaCalendarCheck size={13} />
                </Box>
                <Badge
                  colorScheme={KATEGORI_COLOR[ev.category]}
                  variant="subtle"
                  fontSize="10px"
                >
                  {KATEGORI_LABEL[ev.category]}
                </Badge>
              </HStack>
              <Text fontSize="sm" fontWeight="semibold" noOfLines={2} flex={1}>
                {ev.name}
              </Text>
              <Text fontSize="xs" color={mutedColor} mt={1} noOfLines={1}>
                {formatRentang(ev)}
              </Text>
            </Flex>
          ))}
        </HStack>
      </Box>

      {/* Kegiatan berjalan / belum berjadwal — selalu tampil */}
      {displayOnGoing.length > 0 && (
        <VStack spacing={2} align="stretch" mt={3}>
          {displayOnGoing.map((o) => (
            <Flex
              key={o.name}
              bg={bgColor}
              p={3}
              rounded="card"
              alignItems="center"
              boxShadow="soft"
              borderLeft="4px solid"
              borderLeftColor="teal.400"
            >
              <Box mr={3} color="teal.500">
                <FaHourglassHalf size={14} />
              </Box>
              <Box flex={1} minW={0}>
                <Text
                  as="span"
                  fontSize="sm"
                  fontWeight="semibold"
                  noOfLines={1}
                >
                  {o.name}
                </Text>
                <Text as="div" fontSize="xs" color={mutedColor} noOfLines={1}>
                  {o.cadence}
                </Text>
              </Box>
              <Badge
                colorScheme="teal"
                variant="subtle"
                fontSize="10px"
                ml={2}
                flexShrink={0}
              >
                Berjalan
              </Badge>
            </Flex>
          ))}
        </VStack>
      )}
      <Text fontSize="xs" color={dateColor} mt={3}>
        Sumber: kalender program POSKU tahun ajaran 2026/2027
      </Text>
    </Box>
  );
};

const LoadingSection = () => (
  <Center py={8}>
    <Spinner size="md" color="purple.500" thickness="3px" />
  </Center>
);

const EmptySection = ({ message }: { message: string }) => {
  const emptyBg = useColorModeValue('gray.50', 'gray.800');
  const emptyBorder = useColorModeValue('gray.200', 'gray.700');
  const emptyTextColor = useColorModeValue('gray.600', 'gray.400');

  return (
    <Box
      bg={emptyBg}
      border="1px dashed"
      borderColor={emptyBorder}
      borderRadius="card"
      p={6}
      textAlign="center"
    >
      <Text color={emptyTextColor} fontSize="sm">
        {message}
      </Text>
    </Box>
  );
};

const NewsSection = ({
  newsItems,
  loading,
}: {
  newsItems: NewsItem[];
  loading: boolean;
}) => {
  const publishedNews = newsItems
    .filter((news) => news.isPublished)
    .sort(
      (a, b) =>
        new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime()
    )
    .slice(0, 10);
  const cardBg = useColorModeValue('white', 'gray.800');
  const dateColor = useColorModeValue('gray.600', 'gray.300');
  const titleColor = useColorModeValue('gray.800', 'gray.50');
  const mutedColor = useColorModeValue('gray.400', 'gray.500');

  return (
    <Box>
      <SectionHeader
        title="Berita Terbaru"
        icon={FaNewspaper}
        viewAllLink="/news"
        viewAllText="Lihat Semua Berita"
      />
      {loading && <LoadingSection />}
      {!loading && publishedNews.length > 0 && (
        <VStack spacing={2.5} align="stretch">
          {publishedNews.map((news) => (
            <Box
              as={Link}
              href={contentDetailHref('/news', news.slug)}
              key={news.id}
              bg={cardBg}
              borderRadius="card"
              boxShadow="soft"
              p={3.5}
              transition="box-shadow 160ms ease, transform 160ms ease"
              _hover={{ boxShadow: 'card', transform: 'translateY(-1px)' }}
            >
              <HStack align="flex-start" spacing={3}>
                <Flex
                  boxSize="38px"
                  align="center"
                  justify="center"
                  borderRadius="lg"
                  bg="blue.50"
                  color="blue.500"
                  flexShrink={0}
                >
                  <Icon as={FaNewspaper} boxSize={4} />
                </Flex>
                <Box flex={1} minW={0}>
                  <Text
                    fontSize="10px"
                    fontWeight={700}
                    letterSpacing="0.08em"
                    textTransform="uppercase"
                    color={dateColor}
                  >
                    {format(new Date(news.publishDate), 'dd MMM yyyy', {
                      locale: localeID,
                    })}
                  </Text>
                  <Text
                    mt={0.5}
                    fontSize="sm"
                    fontWeight={600}
                    lineHeight="short"
                    color={titleColor}
                    noOfLines={2}
                  >
                    {news.title}
                  </Text>
                </Box>
                <Icon
                  as={FaChevronRight}
                  boxSize={3}
                  mt={1.5}
                  color={mutedColor}
                  flexShrink={0}
                />
              </HStack>
            </Box>
          ))}
        </VStack>
      )}
      {!loading && publishedNews.length === 0 && (
        <EmptySection message="Belum ada berita yang dipublikasikan" />
      )}
    </Box>
  );
};

const EventsSection = ({
  eventItems,
  loading,
}: {
  eventItems: EventItem[];
  loading: boolean;
}) => {
  const activeEvents = eventItems
    .filter((event) => event.isActive)
    .sort(
      (a, b) =>
        new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
    )
    .slice(0, 10);
  const cardBg = useColorModeValue('white', 'gray.800');
  const dateColor = useColorModeValue('teal.600', 'teal.300');
  const pastEventTextColor = useColorModeValue('gray.400', 'gray.500');
  const activeEventTextColor = useColorModeValue('gray.800', 'gray.50');
  const mutedColor = useColorModeValue('gray.400', 'gray.500');

  return (
    <Box>
      <SectionHeader
        title="Acara & Kegiatan"
        icon={FaCalendarAlt}
        viewAllLink="/events"
        viewAllText="Lihat Semua Acara"
      />
      {loading && <LoadingSection />}
      {!loading && activeEvents.length > 0 && (
        <VStack spacing={2.5} align="stretch">
          {activeEvents.map((event) => {
            const isEventPast = new Date(event.endDate) < new Date();
            const eventTextColor = isEventPast
              ? pastEventTextColor
              : activeEventTextColor;

            return (
              <Box
                as={Link}
                href={contentDetailHref('/events', event.slug)}
                key={event.id}
                bg={cardBg}
                borderRadius="card"
                boxShadow="soft"
                p={3.5}
                color={eventTextColor}
                transition="box-shadow 160ms ease, transform 160ms ease"
                _hover={{ boxShadow: 'card', transform: 'translateY(-1px)' }}
              >
                <HStack align="flex-start" spacing={3}>
                  <Flex
                    boxSize="38px"
                    align="center"
                    justify="center"
                    borderRadius="lg"
                    bg="teal.50"
                    color="teal.600"
                    flexShrink={0}
                  >
                    <Icon as={FaCalendarAlt} boxSize={3.5} />
                  </Flex>
                  <Box flex={1} minW={0}>
                    <Text
                      fontSize="10px"
                      fontWeight={700}
                      letterSpacing="0.08em"
                      textTransform="uppercase"
                      color={dateColor}
                    >
                      {format(new Date(event.startDate), 'dd MMM yyyy', {
                        locale: localeID,
                      })}
                    </Text>
                    <Text
                      as="div"
                      mt={0.5}
                      fontSize="sm"
                      fontWeight={600}
                      lineHeight="short"
                      noOfLines={2}
                    >
                      {event.title}
                    </Text>
                  </Box>
                  <Icon
                    as={FaChevronRight}
                    boxSize={3}
                    mt={1.5}
                    color={mutedColor}
                    flexShrink={0}
                  />
                </HStack>
              </Box>
            );
          })}
        </VStack>
      )}
      {!loading && activeEvents.length === 0 && (
        <EmptySection message="Belum ada acara yang tersedia" />
      )}
    </Box>
  );
};

const Home = () => {
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [eventItems, setEventItems] = useState<EventItem[]>([]);
  const [eventsLoading, setEventsLoading] = useState(true);

  useEffect(() => {
    listNews()
      .then(setNewsItems)
      .finally(() => setNewsLoading(false));
    listEvents()
      .then(setEventItems)
      .finally(() => setEventsLoading(false));
  }, []);

  // `today` dihitung setelah mount agar hasil render server (UTC) dan klien
  // (zona waktu pengguna) konsisten — menghindari hydration mismatch.
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => {
    setToday(new Date());
  }, []);

  const kalender = useMemo(() => {
    const data = rawKalender as KalenderData;
    const upcoming = today ? upcomingEvents(data.events, today, 4) : [];
    return { data, upcoming };
  }, [today]);

  // Saran TanyaPOSKU: urutan tetap saat render server, lalu diacak di klien
  // + 1–2 pertanyaan dinamis dari agenda/acara terdekat.
  const [chatSuggestions, setChatSuggestions] = useState<string[]>(() =>
    mixSuggestions(POSKU_SUGGESTION_POOL, [], false)
  );
  useEffect(() => {
    if (!today) return;
    const dynamic: string[] = [];
    const nextAgenda = kalender.upcoming[0];
    if (nextAgenda)
      dynamic.push(`Kapan ${nextAgenda.name} dan apa kegiatannya?`);
    const nextEvent = eventItems
      .filter((e) => new Date(e.startDate).getTime() >= today.getTime())
      .sort(
        (a, b) =>
          new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
      )[0];
    if (nextEvent) dynamic.push(`Apa detail acara ${nextEvent.title}?`);
    setChatSuggestions(mixSuggestions(POSKU_SUGGESTION_POOL, dynamic));
  }, [today, kalender.upcoming, eventItems]);

  return (
    <VStack spacing={{ base: 7, md: 8 }} align="stretch" w="100%">
      <HeroSection />

      <Box>
        <SectionHeader title="Menu Utama" />
        <MainMenus
          items={[
            {
              label: 'Tentang POSKU',
              href: MENU_HREF.tentang,
              imageUrl: `${storageUrl}/logo_posku.png`,
            },
            {
              label: 'Muslimah Center',
              href: MENU_HREF.muslimah_center,
              imageUrl: `${storageUrl}/mc_light.png`,
            },
            {
              label: 'Pengurus',
              href: MENU_HREF.pengurus,
              icon: FaUsers,
            },
            {
              label: 'Kalender POSKU',
              href: MENU_HREF.kalender,
              icon: FaCalendarAlt,
            },
            {
              label: 'Kalender Akademik',
              href: MENU_HREF.kalender_akademik,
              icon: FaGraduationCap,
            },
            {
              label: 'Newsletter',
              href: MENU_HREF.newsletter,
              icon: FaEnvelopeOpenText,
            },
            {
              label: 'Quiz',
              href: MENU_HREF.quiz,
              icon: FiHelpCircle,
            },
            {
              label: 'Kehadiran',
              href: MENU_HREF.kehadiran,
              icon: FaUserCheck,
            },
            {
              label: 'Belajar',
              href: MENU_HREF.belajar,
              icon: FaBookOpen,
            },
          ]}
        />
      </Box>

      <OnlineNow />

      <NewsSection newsItems={newsItems} loading={newsLoading} />
      <EventsSection eventItems={eventItems} loading={eventsLoading} />

      {/* Kalender POSKU — diletakkan di bagian paling bawah */}
      <KalenderSection
        upcoming={kalender.upcoming}
        ongoing={kalender.data.ongoing_programs}
      />

      <Box h={{ base: '20px', md: '40px' }} />

      {/* Chat informasi publik POSKU (RAG: modul, kalender, konten situs) */}
      <DataChatBox
        api="/api/chat/posku"
        requireLogin
        title="TanyaPOSKU"
        assistantLabel="Asisten Informasi POSKU"
        introLine="Tanya kurikulum, kalender & konten"
        hint="Tanyakan seputar Modul Kuttab & Madrasah, kalender & jadwal kegiatan, donasi/amal, berita, podcast, atau konten POSKU lainnya."
        placeholder="Tanya soal kurikulum, jadwal, kegiatan…"
        showCount={false}
        loadingSteps={[
          'Mencari informasi terkait...',
          'Merangkum dari modul & kalender...',
          'Menyusun jawaban...',
        ]}
        suggestions={chatSuggestions}
      />
    </VStack>
  );
};

export default Home;
