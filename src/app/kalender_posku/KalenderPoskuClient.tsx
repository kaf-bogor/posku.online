'use client';

import {
  Box,
  Heading,
  Text,
  VStack,
  useColorModeValue,
} from '@chakra-ui/react';
import { useCallback } from 'react';

import KalenderView from '../components/KalenderView';
import { NamePrivacyProvider } from '~/lib/components/NamePrivacy';
import type { KalenderData } from '~/lib/utils/kalender';

type KalenderPoskuClientProps = {
  data: KalenderData;
  canView: boolean;
};

const KalenderPoskuClient = ({ data, canView }: KalenderPoskuClientProps) => {
  const headingColor = useColorModeValue('gray.900', 'white');
  const subColor = useColorModeValue('gray.600', 'gray.400');

  const login = useCallback(() => {
    const target = window.location.pathname + window.location.search;
    window.location.assign(
      `/api/auth/google?next=${encodeURIComponent(target)}`
    );
  }, []);

  return (
    <NamePrivacyProvider canView={canView} onLogin={login}>
      <Box
        maxW="3xl"
        mx="auto"
        px={{ base: 4, sm: 6 }}
        py={{ base: 6, sm: 10 }}
      >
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
    </NamePrivacyProvider>
  );
};

export default KalenderPoskuClient;
