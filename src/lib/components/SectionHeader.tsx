import {
  Flex,
  HStack,
  Heading,
  Icon,
  Text,
  useColorModeValue,
} from '@chakra-ui/react';
import NextLink from 'next/link';
import type { IconType } from 'react-icons';
import { FaChevronRight } from 'react-icons/fa';

interface SectionHeaderProps {
  title: string;
  icon?: IconType;
  viewAllLink?: string;
  viewAllText?: string;
}

const SectionHeader = ({
  title,
  icon,
  viewAllLink,
  viewAllText = 'Lihat semua',
}: SectionHeaderProps) => {
  const iconBg = useColorModeValue('brand.50', 'whiteAlpha.100');
  const iconColor = useColorModeValue('brand.600', 'brand.200');
  const titleColor = useColorModeValue('gray.800', 'gray.50');
  const linkColor = useColorModeValue('brand.600', 'brand.200');
  const hoverBg = useColorModeValue('brand.50', 'gray.700');

  return (
    <Flex
      justify="space-between"
      align="center"
      gap={3}
      mb={{ base: 3, md: 4 }}
    >
      <HStack spacing={2.5} minW={0}>
        {icon && (
          <Flex
            boxSize="32px"
            flexShrink={0}
            align="center"
            justify="center"
            borderRadius="lg"
            bg={iconBg}
            color={iconColor}
          >
            <Icon as={icon} boxSize={3.5} />
          </Flex>
        )}
        <Heading
          as="h2"
          fontSize={{ base: 'lg', md: 'xl' }}
          fontWeight={600}
          color={titleColor}
          lineHeight="1.15"
          noOfLines={2}
        >
          {title}
        </Heading>
      </HStack>

      {viewAllLink && (
        <HStack
          as={NextLink}
          href={viewAllLink}
          spacing={1}
          minH="44px"
          px={2}
          ml="auto"
          flexShrink={0}
          borderRadius="lg"
          color={linkColor}
          fontSize="xs"
          fontWeight={600}
          transition="background-color 160ms ease"
          _hover={{ bg: hoverBg }}
        >
          <Text as="span" display={{ base: 'none', sm: 'inline' }}>
            {viewAllText}
          </Text>
          <Text as="span" display={{ base: 'inline', sm: 'none' }}>
            Lihat semua
          </Text>
          <Icon as={FaChevronRight} boxSize={2.5} />
        </HStack>
      )}
    </Flex>
  );
};

export default SectionHeader;
