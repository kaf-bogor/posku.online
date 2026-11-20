'use client';

import {
  Badge,
  Box,
  HStack,
  Heading,
  Link,
  Text,
  VStack,
  useColorModeValue,
} from '@chakra-ui/react';
import NextLink from 'next/link';
import { useContext } from 'react';

import DataChatBox from '~/app/components/DataChatBox';
import { AppContext } from '~/lib/context/app';
import { useTahunAjaran } from '~/lib/hooks/useTahunAjaran';

interface ClassInfo {
  students: unknown[];
}

const TAHUN_AJARAN = [
  {
    tahun: '2026/2027',
    label: 'Tahun Ajaran 2026 / 2027',
    href: '/data_santri/ta_2026_2027',
    description: 'Pembagian kelas, pengajar, dan daftar santri TA 2026/2027',
  },
  {
    tahun: '2025/2026',
    label: 'Tahun Ajaran 2025 / 2026',
    href: '/data_santri/ta_2025_2026',
    description: 'Pembagian kelas, pengajar, dan daftar santri TA 2025/2026',
  },
];

function useYearCounts(tahun: string) {
  const { data, loading, error } = useTahunAjaran<ClassInfo[]>(tahun);
  const classes = data ?? [];
  return {
    totalKelas: classes.length,
    totalSantri: classes.reduce((sum, c) => sum + (c.students?.length ?? 0), 0),
    loading,
    error,
  };
}

export default function DataSantriPage() {
  const { bgColor, borderColor } = useContext(AppContext);
  const cardShadow = useColorModeValue('md', 'dark-lg');
  const headingColor = useColorModeValue('gray.900', 'white');
  const subHeadingColor = useColorModeValue('gray.600', 'gray.400');
  const cardHoverBg = useColorModeValue('brand.50', 'bark.800');
  const labelColor = useColorModeValue('brand.700', 'brand.300');
  const counts2026 = useYearCounts('2026/2027');
  const counts2025 = useYearCounts('2025/2026');
  const counts = {
    '2026/2027': counts2026,
    '2025/2026': counts2025,
  };

  return (
    <Box py={{ base: 6, sm: 10 }}>
      <VStack align="flex-start" spacing={1} mb={8}>
        <Heading size="xl" fontWeight="extrabold" color={headingColor}>
          Data Santri
        </Heading>
        <Text color={subHeadingColor} fontSize="lg">
          Kuttab Al-Fatih Bogor — pilih tahun ajaran
        </Text>
      </VStack>

      <VStack spacing={4} align="stretch">
        {TAHUN_AJARAN.map((ta) => {
          const { totalKelas, totalSantri, loading, error } =
            counts[ta.tahun as keyof typeof counts];
          const hasData = !loading && !error;
          return (
            <Link
              key={ta.href}
              as={NextLink}
              href={ta.href}
              _hover={{ textDecoration: 'none' }}
            >
              <Box
                bg={bgColor}
                border="1px solid"
                borderColor={borderColor}
                borderRadius="xl"
                boxShadow={cardShadow}
                px={6}
                py={5}
                cursor="pointer"
                transition="all 0.15s ease"
                _hover={{
                  bg: cardHoverBg,
                  transform: 'translateY(-2px)',
                  boxShadow: 'lg',
                }}
              >
                <HStack justify="space-between" align="flex-start" gap={3}>
                  <Text fontWeight="bold" fontSize="lg" color={labelColor}>
                    {ta.label}
                  </Text>
                  <HStack spacing={2} flexShrink={0}>
                    <Badge
                      colorScheme="brand"
                      borderRadius="full"
                      px={3}
                      py={1}
                      fontSize="sm"
                    >
                      {hasData ? `${totalKelas} Kelas` : '— Kelas'}
                    </Badge>
                    <Badge
                      colorScheme="brand"
                      borderRadius="full"
                      px={3}
                      py={1}
                      fontSize="sm"
                    >
                      {hasData ? `${totalSantri} Santri` : '— Santri'}
                    </Badge>
                  </HStack>
                </HStack>
                <Text fontSize="sm" color={subHeadingColor} mt={1}>
                  {ta.description}
                </Text>
              </Box>
            </Link>
          );
        })}
      </VStack>

      <DataChatBox
        title="Tanya Data Santri"
        hint="Tanyakan apa saja tentang santri, kelas, guru, dan wali santri (TA 2025/2026 & 2026/2027)."
      />
    </Box>
  );
}
