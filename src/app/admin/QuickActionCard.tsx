'use client';

import {
  Box,
  Card,
  CardBody,
  Flex,
  Icon,
  Text,
  useColorModeValue,
} from '@chakra-ui/react';
import NextLink from 'next/link';
import type { IconType } from 'react-icons';
import { FiChevronRight } from 'react-icons/fi';

const QuickActionCard = ({
  title,
  description,
  icon,
  href,
  color = 'blue',
}: {
  title: string;
  description: string;
  icon: IconType;
  href: string;
  color?: string;
}) => {
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'whiteAlpha.100');
  const hoverBorder = useColorModeValue(`${color}.300`, `${color}.600`);
  const iconBg = useColorModeValue(`${color}.50`, `${color}.900`);
  const iconColor = useColorModeValue(`${color}.600`, `${color}.200`);
  const descColor = useColorModeValue('gray.600', 'gray.400');
  const chevronColor = useColorModeValue('gray.400', 'gray.500');

  return (
    <Card
      as={NextLink}
      href={href}
      bg={cardBg}
      variant="outline"
      borderColor={borderColor}
      borderRadius="xl"
      shadow="sm"
      transition="border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease"
      _hover={{
        borderColor: hoverBorder,
        shadow: 'md',
        transform: 'translateY(-1px)',
      }}
      _active={{ transform: 'scale(0.99)' }}
      _focusVisible={{ outline: '2px solid', outlineColor: hoverBorder }}
      h="100%"
    >
      <CardBody p={{ base: 4, md: 5 }}>
        <Flex gap={{ base: 3, md: 4 }} align="flex-start">
          <Flex
            flexShrink={0}
            w={{ base: '44px', md: '48px' }}
            h={{ base: '44px', md: '48px' }}
            align="center"
            justify="center"
            borderRadius="lg"
            bg={iconBg}
            color={iconColor}
          >
            <Icon as={icon} boxSize={{ base: 5, md: 6 }} />
          </Flex>
          <Box flex="1" minW={0}>
            <Text
              fontWeight="bold"
              fontSize={{ base: 'md', md: 'lg' }}
              lineHeight="short"
            >
              {title}
            </Text>
            <Text mt={1} fontSize="sm" color={descColor} lineHeight="base">
              {description}
            </Text>
          </Box>
          <Icon
            as={FiChevronRight}
            boxSize={5}
            color={chevronColor}
            flexShrink={0}
            alignSelf="center"
          />
        </Flex>
      </CardBody>
    </Card>
  );
};

export default QuickActionCard;
