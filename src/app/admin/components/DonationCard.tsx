import {
  Badge,
  Box,
  Flex,
  Heading,
  HStack,
  Image,
  Text,
  useColorModeValue,
  VStack,
} from '@chakra-ui/react';

import type { DonationPage } from '~/lib/types/donation';
import { formatIDR } from '~/lib/utils/currency';
import { generateSlug } from '~/lib/utils/slug';

import ActionSection from './DonationCard/Action';
import ProgressSection from './DonationCard/Progress';

export default function DonationCard({
  donation,
  onEdit,
  onDelete,
}: DonationCardProps) {
  const { id, slug, donors, title, target, imageUrls } = donation;
  const effectiveSlug = slug || generateSlug(title) || id;

  const cardBg = useColorModeValue('white', 'gray.800');
  const titleColor = useColorModeValue('gray.800', 'white');

  const calculateProgress = (collected: number, donationTarget: number) => {
    return donationTarget > 0
      ? Math.min((collected / donationTarget) * 100, 100)
      : 0;
  };

  const getTotalCollected = () => {
    return donors?.reduce((total, donor) => total + (donor.value || 0), 0) || 0;
  };

  const progress = calculateProgress(getTotalCollected(), target);

  return (
    <Box
      width="full"
      key={id}
      bg={cardBg}
      borderRadius="card"
      overflow="hidden"
      boxShadow="card"
      transition="transform 180ms ease, box-shadow 180ms ease"
      _hover={{
        transform: 'translateY(-2px)',
        boxShadow: 'lift',
      }}
    >
      <Flex direction={{ base: 'column', md: 'row' }} align="stretch">
        {/* Campaign Image */}
        <Box
          position="relative"
          overflow="hidden"
          w={{ base: '100%', md: '300px' }}
          h={{ base: '200px', md: 'auto' }}
          alignSelf="stretch"
          flexShrink={0}
        >
          <Image
            src={imageUrls?.[0] || ''}
            alt={title}
            w="100%"
            h="100%"
            objectFit="cover"
            transition="transform 0.3s ease"
            _hover={{ transform: 'scale(1.05)' }}
          />

          {/* Progress Overlay */}
          <Box
            position="absolute"
            bottom={0}
            left={0}
            right={0}
            bg="linear-gradient(to top, rgba(0,0,0,0.8), transparent)"
            p={4}
          >
            <VStack spacing={2} align="start">
              {target > 0 && (
                <Badge
                  colorScheme={progress >= 100 ? 'green' : 'brand'}
                  variant="solid"
                  borderRadius="full"
                  px={3}
                  py={1}
                  fontSize="sm"
                  fontWeight="bold"
                >
                  {progress.toFixed(0)}% tercapai
                </Badge>
              )}
              <Text
                color="white"
                fontSize="lg"
                fontWeight="bold"
                textShadow="0 1px 3px rgba(0,0,0,0.8)"
              >
                {formatIDR(getTotalCollected())}
              </Text>
              {target > 0 && (
                <Text
                  color="white"
                  fontSize="sm"
                  opacity={0.9}
                  textShadow="0 1px 2px rgba(0,0,0,0.8)"
                >
                  dari target {formatIDR(target)}
                </Text>
              )}
            </VStack>
          </Box>
        </Box>

        {/* Campaign Content */}
        <VStack
          spacing={4}
          p={{ base: 4, md: 5 }}
          align="stretch"
          flex={1}
          justify="space-between"
        >
          {/* Top Section */}
          <VStack spacing={4} align="stretch">
            {/* Title and Status */}
            <VStack spacing={2} align="stretch">
              <HStack justify="space-between" align="start">
                <Heading
                  as="h3"
                  size="lg"
                  color={titleColor}
                  lineHeight="shorter"
                  fontWeight="bold"
                  flex={1}
                >
                  {title}
                </Heading>
              </HStack>
            </VStack>

            <ProgressSection
              totalCollected={getTotalCollected()}
              target={target}
              progress={progress}
              donors={donors}
            />

            <ActionSection
              path={`/amal/${effectiveSlug}`}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </VStack>
        </VStack>
      </Flex>
    </Box>
  );
}

interface DonationCardProps {
  donation: DonationPage;
  onEdit?: () => void;
  onDelete?: () => void;
}
