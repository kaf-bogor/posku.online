'use client';

import {
  Box,
  HStack,
  Icon,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  useColorModeValue,
} from '@chakra-ui/react';
import { useMemo, useState } from 'react';
import { FaCalendarAlt, FaGraduationCap } from 'react-icons/fa';

import SectionHeader from '~/lib/components/SectionHeader';
import rawAkademik from '~/lib/data/kalender_akademik.json';
import type { KalenderEvent, KalenderOngoing } from '~/lib/utils/kalender';
import { upcomingEvents } from '~/lib/utils/kalender';
import type { AkademikData } from '~/lib/utils/kalenderAkademik';
import { toKalenderEvents } from '~/lib/utils/kalenderAkademik';

import { AgendaTimeline, OngoingPrograms } from './KalenderAgenda';

const akademikData = rawAkademik as AkademikData;
const UPCOMING_LIMIT = 4;

type KalenderHomeTabsProps = {
  upcoming: KalenderEvent[];
  ongoing: KalenderOngoing[];
  today: Date | null;
};

/**
 * Bagian kalender di homepage: tab Kalender POSKU dan Kalender Akademik,
 * masing-masing menampilkan agenda terdekat dalam gaya ringkas.
 */
export default function KalenderHomeTabs({
  upcoming,
  ongoing,
  today,
}: KalenderHomeTabsProps) {
  const [tabIndex, setTabIndex] = useState(0);
  const [akademikTab, setAkademikTab] = useState(0);
  const muted = useColorModeValue('gray.500', 'gray.400');

  const akademikCalendars = useMemo(
    () =>
      akademikData.calendars.map((calendar) => ({
        title: calendar.title,
        source: calendar.source_modul,
        events: toKalenderEvents(calendar),
      })),
    []
  );

  const akademikUpcoming = useMemo(
    () =>
      akademikCalendars.map((calendar) =>
        today ? upcomingEvents(calendar.events, today, UPCOMING_LIMIT) : []
      ),
    [akademikCalendars, today]
  );

  const isPosku = tabIndex === 0;

  return (
    <Box>
      <SectionHeader
        title="Kalender"
        icon={FaCalendarAlt}
        viewAllLink={isPosku ? '/kalender_posku' : '/kalender_akademik'}
        viewAllText={
          isPosku ? 'Lihat Semua Kegiatan' : 'Lihat Kalender Lengkap'
        }
      />

      <Tabs
        index={tabIndex}
        onChange={setTabIndex}
        variant="soft-rounded"
        size="sm"
        colorScheme="brand"
      >
        <TabList
          border="none"
          gap={1}
          mb={{ base: 3, md: 4 }}
          overflowX="auto"
          flexWrap="nowrap"
        >
          <Tab fontSize="sm" fontWeight={600} whiteSpace="nowrap">
            <HStack spacing={1.5}>
              <Icon as={FaCalendarAlt} />
              <Text as="span">Kalender POSKU</Text>
            </HStack>
          </Tab>
          <Tab fontSize="sm" fontWeight={600} whiteSpace="nowrap">
            <HStack spacing={1.5}>
              <Icon as={FaGraduationCap} />
              <Text as="span">Kalender Akademik</Text>
            </HStack>
          </Tab>
        </TabList>

        <TabPanels>
          <TabPanel px={0} pt={0} pb={0}>
            {upcoming.length === 0 && ongoing.length === 0 ? (
              <Text color={muted} fontSize="sm">
                Belum ada kegiatan terjadwal. Cek lagi setelah rapat pengurus
                berikutnya.
              </Text>
            ) : null}

            <AgendaTimeline upcoming={upcoming} today={today} />
            <OngoingPrograms ongoing={ongoing} />

            <Text fontSize="xs" color={muted} mt={3} px={1}>
              Sumber: kalender program POSKU tahun ajaran 2026/2027
            </Text>
          </TabPanel>

          <TabPanel px={0} pt={0} pb={0}>
            <Tabs
              index={akademikTab}
              onChange={setAkademikTab}
              variant="soft-rounded"
              size="sm"
              colorScheme="gray"
            >
              <TabList
                border="none"
                gap={1}
                mb={3}
                overflowX="auto"
                flexWrap="nowrap"
              >
                {akademikCalendars.map((calendar) => (
                  <Tab
                    key={calendar.title}
                    fontSize="sm"
                    fontWeight={600}
                    whiteSpace="nowrap"
                  >
                    <HStack spacing={1.5}>
                      <Icon as={FaGraduationCap} />
                      <Text as="span">{calendar.title}</Text>
                    </HStack>
                  </Tab>
                ))}
              </TabList>

              <TabPanels>
                {akademikCalendars.map((calendar, index) => (
                  <TabPanel key={calendar.title} px={0} pt={0} pb={0}>
                    {today && akademikUpcoming[index].length === 0 ? (
                      <Text color={muted} fontSize="sm">
                        Belum ada kegiatan akademik terjadwal.
                      </Text>
                    ) : (
                      <AgendaTimeline
                        upcoming={akademikUpcoming[index]}
                        today={today}
                      />
                    )}

                    <Text fontSize="xs" color={muted} mt={3} px={1}>
                      Sumber: {calendar.source} · Tahun Ajaran{' '}
                      {akademikData.academic_year}
                    </Text>
                  </TabPanel>
                ))}
              </TabPanels>
            </Tabs>
          </TabPanel>
        </TabPanels>
      </Tabs>
    </Box>
  );
}
