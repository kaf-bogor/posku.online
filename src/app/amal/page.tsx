'use client';

import {
  Badge,
  Box,
  Center,
  Heading,
  SimpleGrid,
  Spinner,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  VStack,
  useColorModeValue,
} from '@chakra-ui/react';
import { useEffect, useMemo, useState } from 'react';
import { FaHandsHelping } from 'react-icons/fa';

import DonationCard from '../admin/components/DonationCard';
import { listDonations } from '~/lib/services/donationService';
import type { DonationPage } from '~/lib/types/donation';

const CACHE_KEY = 'amal-campaigns';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

function readCache(): DonationPage[] | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { data, ts } = JSON.parse(raw) as {
      data: DonationPage[];
      ts: number;
    };
    if (Date.now() - ts > CACHE_TTL_MS) return null;
    return data;
  } catch {
    return null;
  }
}

function writeCache(data: DonationPage[]) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ data, ts: Date.now() }));
  } catch {
    // storage quota exceeded — ignore
  }
}

const AmalPage = () => {
  const textColor = useColorModeValue('gray.600', 'gray.300');
  const titleColor = useColorModeValue('gray.800', 'white');
  const cardBg = useColorModeValue('white', 'gray.800');
  const mutedColor = useColorModeValue('gray.500', 'gray.400');
  const accentColor = useColorModeValue('green.500', 'green.400');

  const [campaigns, setCampaigns] = useState<DonationPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);

    const cached = readCache();
    if (cached) {
      setCampaigns(cached);
      setLoading(false);
    }

    const fetchCampaigns = async () => {
      try {
        setError(null);
        const data = await listDonations();
        writeCache(data);
        setCampaigns(data);
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('Failed to fetch donations for /amal', err);
        if (!cached) {
          setCampaigns([]);
          setError(err instanceof Error ? err.message : 'Unknown error');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchCampaigns();
  }, []);

  const activeCampaigns = useMemo(
    () => campaigns.filter((campaign) => campaign.is_active === true),
    [campaigns]
  );
  const archivedCampaigns = useMemo(
    () => campaigns.filter((campaign) => campaign.is_active !== true),
    [campaigns]
  );

  const renderCampaigns = (items: DonationPage[]) =>
    items.length > 0 ? (
      <VStack spacing={{ base: 4, md: 5 }} align="stretch">
        {items.map((campaign) => (
          <DonationCard key={campaign.id} donation={campaign} />
        ))}
      </VStack>
    ) : (
      <Box bg={cardBg} shadow="soft" rounded="card" p={8} textAlign="center">
        <Text color={textColor} fontSize="sm">
          Belum ada amal pada kategori ini.
        </Text>
      </Box>
    );

  if (!mounted) {
    return (
      <Center minH="60vh">
        <VStack spacing={4}>
          <Spinner size="xl" color="green.500" thickness="4px" />
          <Text color={mutedColor}>Memuat kampanye...</Text>
        </VStack>
      </Center>
    );
  }

  if (loading) {
    return (
      <Center minH="60vh">
        <VStack spacing={4}>
          <Spinner size="xl" color="green.500" thickness="4px" />
          <Text color={textColor}>Memuat kampanye Amal...</Text>
        </VStack>
      </Center>
    );
  }

  if (error) {
    return (
      <Box bg={cardBg} shadow="soft" rounded="card" p={{ base: 6, md: 8 }}>
        <VStack spacing={3} textAlign="center">
          <Heading size="lg" color={titleColor}>
            Gagal memuat kampanye Amal
          </Heading>
          <Text color={textColor} maxW="520px">
            {error}
          </Text>
        </VStack>
      </Box>
    );
  }

  if (!campaigns.length) {
    return (
      <Box bg={cardBg} shadow="soft" rounded="card" p={{ base: 6, md: 10 }}>
        <VStack spacing={4} textAlign="center">
          <FaHandsHelping fontSize="56px" color={accentColor} />
          <Heading size="lg" color={titleColor}>
            Belum Ada Kampanye Amal
          </Heading>
          <Text color={textColor} maxW="400px">
            Saat ini belum ada kampanye amal yang tersedia. Silakan kembali lagi
            nanti.
          </Text>
        </VStack>
      </Box>
    );
  }

  return (
    <VStack spacing={{ base: 6, md: 8 }} align="stretch">
      <VStack align="start" spacing={2}>
        <Badge colorScheme="green" variant="subtle" px={3} py={1}>
          Amal & Kebaikan
        </Badge>
        <Heading as="h1" size="xl" color={titleColor}>
          Amal
        </Heading>
        <Text color={textColor} fontSize="sm" lineHeight="1.65" maxW="52ch">
          Wujudkan peradaban yang mulia melalui sinergi wakaf, ta’awun, dan
          infaq.
        </Text>
      </VStack>

      <SimpleGrid columns={2} spacing={3}>
        <Box bg={cardBg} shadow="soft" rounded="card" p={4}>
          <Text fontSize="xs" color={mutedColor} fontWeight={500}>
            Program aktif
          </Text>
          <Text fontSize="2xl" fontWeight={700} color={accentColor}>
            {activeCampaigns.length}
          </Text>
        </Box>
        <Box bg={cardBg} shadow="soft" rounded="card" p={4}>
          <Text fontSize="xs" color={mutedColor} fontWeight={500}>
            Arsip program
          </Text>
          <Text fontSize="2xl" fontWeight={700} color={titleColor}>
            {archivedCampaigns.length}
          </Text>
        </Box>
      </SimpleGrid>

      <Tabs variant="soft-rounded" colorScheme="green" isLazy>
        <TabList gap={1} overflowX="auto" pb={1}>
          <Tab fontSize="sm" whiteSpace="nowrap">
            Amal Aktif ({activeCampaigns.length})
          </Tab>
          <Tab fontSize="sm" whiteSpace="nowrap">
            Arsip ({archivedCampaigns.length})
          </Tab>
        </TabList>

        <TabPanels>
          <TabPanel px={0} pt={5}>
            {renderCampaigns(activeCampaigns)}
          </TabPanel>
          <TabPanel px={0} pt={5}>
            {renderCampaigns(archivedCampaigns)}
          </TabPanel>
        </TabPanels>
      </Tabs>
    </VStack>
  );
};

export default AmalPage;
