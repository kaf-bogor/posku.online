'use client';

import {
  Box,
  Heading,
  Text,
  VStack,
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
  Badge,
  HStack,
  useColorModeValue,
} from '@chakra-ui/react';
import { useMemo, useState } from 'react';
import { FaCalendarAlt, FaGraduationCap } from 'react-icons/fa';

import KalenderView from '../components/KalenderView';
import rawData from '~/lib/data/kalender_akademik.json';
import type { KalenderKategori } from '~/lib/utils/kalender';
import type { AkademikData } from '~/lib/utils/kalenderAkademik';
import { toKalenderEvents } from '~/lib/utils/kalenderAkademik';

const data = rawData as AkademikData;

const AKADEMIK_CATEGORIES: KalenderKategori[] = ['event'];
const AKADEMIK_CATEGORY_LABELS: Partial<Record<KalenderKategori, string>> = {
  event: 'Kegiatan',
};

const KalenderAkademikPage = () => {
  const headingColor = useColorModeValue('gray.900', 'white');
  const subColor = useColorModeValue('gray.600', 'gray.400');
  const [tab, setTab] = useState(0);

  const calendars = useMemo(
    () =>
      data.calendars.map((calendar) => ({
        ...calendar,
        events: toKalenderEvents(calendar),
      })),
    []
  );

  return (
    <Box maxW="3xl" mx="auto" px={{ base: 4, sm: 6 }} py={{ base: 6, sm: 10 }}>
      <VStack align="stretch" spacing={6}>
        <VStack align="start" spacing={1}>
          <Heading size="xl" fontWeight="extrabold" color={headingColor}>
            Kalender Akademik
          </Heading>
          <Text color={subColor} fontSize="md">
            Kuttab Al Fatih Bogor · Tahun Ajaran {data.academic_year}
          </Text>
        </VStack>

        <Tabs
          index={tab}
          onChange={setTab}
          variant="soft-rounded"
          colorScheme="purple"
        >
          <TabList>
            {calendars.map((calendar) => (
              <Tab key={calendar.title}>
                <HStack spacing={2}>
                  {calendar.title === 'Kuttab Awal' ? (
                    <FaCalendarAlt />
                  ) : (
                    <FaGraduationCap />
                  )}
                  <Text>{calendar.title}</Text>
                </HStack>
              </Tab>
            ))}
          </TabList>

          <TabPanels>
            {calendars.map((calendar) => (
              <TabPanel key={calendar.title} px={0}>
                <VStack align="stretch" spacing={5}>
                  <HStack spacing={2}>
                    <Text fontSize="sm" color={subColor}>
                      Sumber:
                    </Text>
                    <Badge colorScheme="purple" variant="subtle" fontSize="xs">
                      {calendar.source_modul}
                    </Badge>
                  </HStack>

                  <KalenderView
                    events={calendar.events}
                    categories={AKADEMIK_CATEGORIES}
                    categoryLabels={AKADEMIK_CATEGORY_LABELS}
                  />
                </VStack>
              </TabPanel>
            ))}
          </TabPanels>
        </Tabs>
      </VStack>
    </Box>
  );
};

export default KalenderAkademikPage;
