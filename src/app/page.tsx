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
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
} from '@chakra-ui/react';
import { format } from 'date-fns';
import { id as localeID } from 'date-fns/locale';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  FaUsers,
  FaEnvelopeOpenText,
  FaNewspaper,
  FaCalendarAlt,
  FaUserCheck,
  FaBookOpen,
  FaChevronRight,
  FaGraduationCap,
} from 'react-icons/fa';
import { FiHelpCircle } from 'react-icons/fi';

import OnlineNow from '~/lib/components/OnlineNow';
import SectionHeader from '~/lib/components/SectionHeader';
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
import type { KalenderData } from '~/lib/utils/kalender';
import { upcomingEvents } from '~/lib/utils/kalender';

import DataChatBox from './components/DataChatBox';
import KalenderHomeTabs from './components/KalenderHomeTabs';
import MainMenus from './components/MainMenus';

// Garis/latar tipis di mode gelap (dipakai di beberapa daftar).
const DARK_HAIRLINE = 'whiteAlpha.100';

const LoadingSection = () => (
  <Center py={8}>
    <Spinner size="md" color="brand.500" thickness="3px" />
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
  embedded = false,
}: {
  newsItems: NewsItem[];
  loading: boolean;
  embedded?: boolean;
}) => {
  const publishedNews = newsItems
    .filter((news) => news.isPublished)
    .sort(
      (a, b) =>
        new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime()
    )
    .slice(0, 5);
  const cardBg = useColorModeValue('white', 'gray.800');
  const rowHover = useColorModeValue('gray.50', 'whiteAlpha.50');
  const rowRule = useColorModeValue('gray.100', DARK_HAIRLINE);
  const dateColor = useColorModeValue('gray.600', 'gray.300');
  const titleColor = useColorModeValue('gray.800', 'gray.50');
  const mutedColor = useColorModeValue('gray.400', 'gray.500');
  const newsIconBg = useColorModeValue('brand.50', DARK_HAIRLINE);
  const newsIconColor = useColorModeValue('brand.600', 'brand.300');

  return (
    <Box>
      {!embedded && (
        <SectionHeader
          title="Berita Terbaru"
          icon={FaNewspaper}
          viewAllLink="/news"
          viewAllText="Lihat Semua Berita"
        />
      )}
      {loading && <LoadingSection />}
      {!loading && publishedNews.length > 0 && (
        <VStack
          spacing={0}
          align="stretch"
          bg={cardBg}
          borderRadius="card"
          boxShadow="soft"
          overflow="hidden"
          sx={{ '& > a + a': { borderTop: '1px solid', borderColor: rowRule } }}
        >
          {publishedNews.map((news) => (
            <Box
              as={Link}
              href={contentDetailHref('/news', news.slug)}
              key={news.id}
              px={4}
              py={3}
              transition="background-color 160ms ease"
              _hover={{ bg: rowHover }}
            >
              <HStack align="flex-start" spacing={3}>
                <Flex
                  boxSize="38px"
                  align="center"
                  justify="center"
                  borderRadius="lg"
                  bg={newsIconBg}
                  color={newsIconColor}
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
  embedded = false,
}: {
  eventItems: EventItem[];
  loading: boolean;
  embedded?: boolean;
}) => {
  const activeEvents = eventItems
    .filter((event) => event.isActive)
    .sort(
      (a, b) =>
        new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
    )
    .slice(0, 5);
  const cardBg = useColorModeValue('white', 'gray.800');
  const rowHover = useColorModeValue('gray.50', 'whiteAlpha.50');
  const rowRule = useColorModeValue('gray.100', DARK_HAIRLINE);
  const dateColor = useColorModeValue('teal.600', 'teal.300');
  const pastEventTextColor = useColorModeValue('gray.500', 'gray.400');
  const eventIconBg = useColorModeValue('teal.50', DARK_HAIRLINE);
  const eventIconColor = useColorModeValue('teal.600', 'teal.300');
  const activeEventTextColor = useColorModeValue('gray.800', 'gray.50');
  const mutedColor = useColorModeValue('gray.400', 'gray.500');

  return (
    <Box>
      {!embedded && (
        <SectionHeader
          title="Laporan Kegiatan"
          icon={FaCalendarAlt}
          viewAllLink="/events"
          viewAllText="Lihat Semua Acara"
        />
      )}
      {loading && <LoadingSection />}
      {!loading && activeEvents.length > 0 && (
        <VStack
          spacing={0}
          align="stretch"
          bg={cardBg}
          borderRadius="card"
          boxShadow="soft"
          overflow="hidden"
          sx={{ '& > a + a': { borderTop: '1px solid', borderColor: rowRule } }}
        >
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
                px={4}
                py={3}
                color={eventTextColor}
                transition="background-color 160ms ease"
                _hover={{ bg: rowHover }}
              >
                <HStack align="flex-start" spacing={3}>
                  <Flex
                    boxSize="38px"
                    align="center"
                    justify="center"
                    borderRadius="lg"
                    bg={eventIconBg}
                    color={eventIconColor}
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

const ViewAllLink = ({ href, label }: { href: string; label: string }) => {
  const linkColor = useColorModeValue('brand.600', 'brand.200');
  const hoverBg = useColorModeValue('brand.50', 'gray.700');

  return (
    <HStack
      as={Link}
      href={href}
      spacing={1}
      minH="44px"
      px={2}
      flexShrink={0}
      borderRadius="lg"
      color={linkColor}
      fontSize="xs"
      fontWeight={600}
      transition="background-color 160ms ease"
      _hover={{ bg: hoverBg }}
    >
      <Text as="span" display={{ base: 'none', sm: 'inline' }}>
        {label}
      </Text>
      <Text as="span" display={{ base: 'inline', sm: 'none' }}>
        Lihat semua
      </Text>
      <Icon as={FaChevronRight} boxSize={2.5} />
    </HStack>
  );
};

const ActivityNewsTabs = ({
  eventItems,
  newsItems,
  eventsLoading,
  newsLoading,
}: {
  eventItems: EventItem[];
  newsItems: NewsItem[];
  eventsLoading: boolean;
  newsLoading: boolean;
}) => {
  const [tabIndex, setTabIndex] = useState(0);
  const isEvents = tabIndex === 0;

  return (
    <Tabs
      index={tabIndex}
      onChange={setTabIndex}
      variant="soft-rounded"
      size="sm"
      colorScheme="brand"
    >
      <Flex
        align="center"
        justify="space-between"
        gap={2}
        mb={{ base: 3, md: 4 }}
      >
        <TabList
          border="none"
          gap={1}
          minW={0}
          overflowX="auto"
          flexWrap="nowrap"
        >
          <Tab fontSize="sm" fontWeight={600} whiteSpace="nowrap">
            <HStack spacing={1.5}>
              <Icon
                as={FaCalendarAlt}
                boxSize={3.5}
                display={{ base: 'none', sm: 'inline' }}
              />
              <Text as="span">Laporan Kegiatan</Text>
            </HStack>
          </Tab>
          <Tab fontSize="sm" fontWeight={600} whiteSpace="nowrap">
            <HStack spacing={1.5}>
              <Icon
                as={FaNewspaper}
                boxSize={3.5}
                display={{ base: 'none', sm: 'inline' }}
              />
              <Text as="span">Berita Terbaru</Text>
            </HStack>
          </Tab>
        </TabList>

        <ViewAllLink
          href={isEvents ? '/events' : '/news'}
          label={isEvents ? 'Lihat Semua Acara' : 'Lihat Semua Berita'}
        />
      </Flex>

      <TabPanels>
        <TabPanel px={0} pt={0} pb={0}>
          <EventsSection
            eventItems={eventItems}
            loading={eventsLoading}
            embedded
          />
        </TabPanel>
        <TabPanel px={0} pt={0} pb={0}>
          <NewsSection newsItems={newsItems} loading={newsLoading} embedded />
        </TabPanel>
      </TabPanels>
    </Tabs>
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

      {/* Kalender POSKU & Kalender Akademik */}
      <KalenderHomeTabs
        upcoming={kalender.upcoming}
        ongoing={kalender.data.ongoing_programs}
        today={today}
      />

      <ActivityNewsTabs
        eventItems={eventItems}
        newsItems={newsItems}
        eventsLoading={eventsLoading}
        newsLoading={newsLoading}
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
