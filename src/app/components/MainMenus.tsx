'use client';

import { Flex, Grid, Image, Text, useColorModeValue } from '@chakra-ui/react';
import NextLink from 'next/link';
import type { IconType } from 'react-icons';

const MainMenus = ({
  items,
}: {
  items: {
    label: string;
    href: string;
    icon?: IconType;
    imageUrl?: string;
  }[];
}) => {
  const cardBg = useColorModeValue('white', 'gray.800');
  const labelColor = useColorModeValue('gray.800', 'gray.100');
  const iconBg = useColorModeValue('brand.50', 'whiteAlpha.100');
  const iconColor = useColorModeValue('brand.600', 'brand.200');
  const hoverBg = useColorModeValue('brand.50', 'gray.700');

  return (
    <Grid
      as="nav"
      aria-label="Menu utama"
      templateColumns="repeat(3, minmax(0, 1fr))"
      gap={{ base: 2, sm: 3 }}
      w="100%"
    >
      {items.map(({ href, label, icon: Icon, imageUrl }) => (
        <Flex
          key={href}
          as={NextLink}
          href={href}
          direction="column"
          align="center"
          justify="center"
          gap={1}
          minH={{ base: '92px', sm: '104px' }}
          px={1}
          py={1.5}
          bg={cardBg}
          borderRadius="card"
          boxShadow="soft"
          textAlign="center"
          transition="transform 160ms ease, box-shadow 160ms ease, background-color 160ms ease"
          _hover={{
            bg: hoverBg,
            boxShadow: 'card',
            transform: 'translateY(-2px)',
          }}
          _active={{ transform: 'scale(0.98)' }}
        >
          <Flex
            boxSize={{ base: '32px', sm: '42px' }}
            align="center"
            justify="center"
            borderRadius="full"
            bg={iconBg}
            color={iconColor}
            flexShrink={0}
          >
            {imageUrl && (
              <Image
                src={imageUrl}
                boxSize="24px"
                alt=""
                objectFit="contain"
                borderRadius="md"
              />
            )}
            {Icon && <Icon size={19} aria-hidden="true" />}
          </Flex>

          <Text
            fontSize={{ base: '11px', sm: 'xs' }}
            fontWeight={600}
            color={labelColor}
            lineHeight="1.25"
            noOfLines={2}
            minH="26px"
          >
            {label}
          </Text>
        </Flex>
      ))}
    </Grid>
  );
};

export default MainMenus;
