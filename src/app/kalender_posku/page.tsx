'use client';

import {
  Box,
  Heading,
  Text,
  VStack,
  useColorModeValue,
} from '@chakra-ui/react';

import KalenderView from '../components/KalenderView';
import rawData from '~/lib/data/kalender_posku.json';
import type { KalenderData } from '~/lib/utils/kalender';

const data = rawData as KalenderData;

const KalenderPoskuPage = () => {
  const headingColor = useColorModeValue('gray.900', 'white');
  const subColor = useColorModeValue('gray.600', 'gray.400');

  return (
    <Box maxW="3xl" mx="auto" px={{ base: 4, sm: 6 }} py={{ base: 6, sm: 10 }}>
      <VStack align="stretch" spacing={6}>
        <VStack align="start" spacing={1}>
          <Heading size="xl" fontWeight="extrabold" color={headingColor}>
            Kalender POSKU
          </Heading>
          <Text color={subColor} fontSize="md">
            {data.subtitle} · {data.range}
          </Text>
        </VStack>

        <KalenderView
          events={data.events}
          holidays={data.holidays}
          ongoing={data.ongoing_programs}
        />
      </VStack>
    </Box>
  );
};

export default KalenderPoskuPage;
