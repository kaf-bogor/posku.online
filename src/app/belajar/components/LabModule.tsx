'use client';

import {
  Badge,
  Button,
  Heading,
  HStack,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  VStack,
  useColorModeValue,
} from '@chakra-ui/react';
import { useCallback, useEffect, useState } from 'react';

import type { TopikLab } from '~/lib/belajar/kisiBase';
import { makeNilaiTempatSoal, makeSukuKataSoal } from '~/lib/belajar/labSoal';
import type { ModulMeta } from '~/lib/belajar/modules';
import { LEVELS } from '~/lib/belajar/modules';
import { getLevelProgress } from '~/lib/belajar/progress';
import type { LevelId, ModulId } from '~/lib/types/belajar';

import NilaiTempatLab from './NilaiTempatLab';
import QuizPlayer from './QuizPlayer';
import SukuKataLab from './SukuKataLab';

const NILAI_TEMPAT: TopikLab = 'nilai-tempat';

/** Level + tab Jelajah/Latihan untuk lab nilai tempat atau suku kata. */
export function LabBody({ lab, modulId }: { lab: TopikLab; modulId: ModulId }) {
  const [level, setLevel] = useState<LevelId>('mudah');
  const [tab, setTab] = useState(0);
  const [best, setBest] = useState<number | null>(null);

  useEffect(() => {
    setBest(getLevelProgress(modulId, level).bestScore ?? null);
  }, [modulId, level, tab]);

  const makeSoal = useCallback(
    () =>
      lab === NILAI_TEMPAT
        ? makeNilaiTempatSoal(level)
        : makeSukuKataSoal(level),
    [lab, level]
  );

  return (
    <VStack align="stretch" spacing={5}>
      <HStack spacing={2} wrap="wrap">
        {LEVELS.map((l) => (
          <Button
            key={l.id}
            size="sm"
            borderRadius="full"
            variant={level === l.id ? 'solid' : 'outline'}
            colorScheme="brand"
            onClick={() => setLevel(l.id)}
          >
            {l.label}
          </Button>
        ))}
        {best != null && (
          <Badge colorScheme="green" variant="subtle" px={3}>
            Skor terbaik: {best}
          </Badge>
        )}
      </HStack>

      <Tabs
        index={tab}
        onChange={setTab}
        variant="soft-rounded"
        colorScheme="brand"
        isLazy
      >
        <TabList>
          <Tab fontSize="sm">🧩 Jelajah</Tab>
          <Tab fontSize="sm">🎯 Latihan</Tab>
        </TabList>
        <TabPanels>
          <TabPanel px={0}>
            {lab === NILAI_TEMPAT ? (
              <NilaiTempatLab level={level} onPractice={() => setTab(1)} />
            ) : (
              <SukuKataLab level={level} onPractice={() => setTab(1)} />
            )}
          </TabPanel>
          <TabPanel px={0}>
            <QuizPlayer
              key={`${modulId}-${level}`}
              modulId={modulId}
              level={level}
              makeSoal={makeSoal}
            />
          </TabPanel>
        </TabPanels>
      </Tabs>
    </VStack>
  );
}

/** Modul interaktif yang materi dan soalnya dibuat di browser. */
export default function LabModule({ modul }: { modul: ModulMeta }) {
  const subColor = useColorModeValue('gray.600', 'gray.400');
  return (
    <VStack align="stretch" spacing={5}>
      <VStack align="start" spacing={1}>
        <Heading size="xl" fontWeight="extrabold">
          {modul.emoji} {modul.label}
        </Heading>
        <Text color={subColor} fontSize="sm" lineHeight="1.6">
          {modul.desc}
        </Text>
      </VStack>
      <LabBody
        lab={modul.lab === 'suku-kata' ? 'suku-kata' : NILAI_TEMPAT}
        modulId={modul.id}
      />
    </VStack>
  );
}
