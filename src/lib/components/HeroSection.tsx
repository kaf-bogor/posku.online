import {
  Badge,
  Box,
  HStack,
  Heading,
  Image,
  Text,
  VStack,
  useColorModeValue,
} from '@chakra-ui/react';

import { storageUrl } from '~/lib/context/baseUrl';

const HeroSection = () => {
  const bgGradient = useColorModeValue(
    'linear(to-br, purple.50, blue.50, green.50)',
    'linear(to-br, purple.900, blue.900, gray.800)'
  );
  const titleColor = useColorModeValue('gray.800', 'white');
  const textColor = useColorModeValue('gray.700', 'gray.300');
  const chipBg = useColorModeValue('whiteAlpha.700', 'whiteAlpha.200');
  const chipColor = useColorModeValue('purple.700', 'purple.200');
  const archColor = useColorModeValue('purple.400', 'purple.300');

  return (
    <Box
      bgGradient={bgGradient}
      borderRadius="panel"
      p={{ base: 5, md: 7 }}
      position="relative"
      overflow="hidden"
      boxShadow="card"
    >
      <Box
        position="absolute"
        top="-72px"
        right="-46px"
        w="210px"
        h="250px"
        border="1px solid"
        borderColor={archColor}
        borderBottom="none"
        borderTopRadius="full"
        opacity={0.28}
        pointerEvents="none"
      />
      <Box
        position="absolute"
        bottom="-54px"
        right="42px"
        w="120px"
        h="120px"
        borderRadius="full"
        bg="blue.100"
        opacity={0.35}
        pointerEvents="none"
      />

      <VStack align="start" spacing={4} position="relative">
        <HStack spacing={2.5}>
          <Image
            src={`${storageUrl}/logo_posku.png`}
            alt="Logo POSKU Al-Fatih"
            boxSize="40px"
            objectFit="contain"
            borderRadius="full"
            bg="white"
            p={0.5}
          />
          <VStack align="start" spacing={0}>
            <Text
              fontSize="10px"
              fontWeight={700}
              letterSpacing="0.12em"
              textTransform="uppercase"
              color="purple.600"
              _dark={{ color: 'purple.200' }}
            >
              Assalamu&apos;alaikum
            </Text>
            <Text fontSize="sm" fontWeight={600} color={titleColor}>
              POSKU Al-Fatih Bogor
            </Text>
          </VStack>
        </HStack>

        <VStack align="start" spacing={2}>
          <Heading
            as="h1"
            fontSize={{ base: '2xl', md: '3xl' }}
            lineHeight="1.12"
            color={titleColor}
          >
            Ruang tumbuh bersama santri.
          </Heading>
          <Text
            fontSize={{ base: 'sm', md: 'md' }}
            lineHeight="1.65"
            color={textColor}
            maxW="42ch"
          >
            Informasi, kegiatan, amal, dan ruang belajar untuk keluarga Kuttab
            Al-Fatih Bogor.
          </Text>
        </VStack>

        <HStack spacing={2} wrap="wrap">
          <Badge bg={chipBg} color={chipColor} px={3} py={1}>
            Kuttab Al-Fatih
          </Badge>
          <Badge bg={chipBg} color={chipColor} px={3} py={1}>
            Bogor
          </Badge>
        </HStack>
      </VStack>
    </Box>
  );
};

export default HeroSection;
