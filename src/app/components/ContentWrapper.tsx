'use client';

import { Box, VStack } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { useContext } from 'react';

import { AppContext } from '~/lib/context/app';

export default function ContentWrapper({
  withBg = true,
  withPadding = true,
  children,
}: Props) {
  const { bgColor } = useContext(AppContext);

  return (
    <VStack gap={6} align="stretch" mb={6}>
      <Box
        bg={withBg ? bgColor : 'transparent'}
        shadow={withBg ? 'card' : 'none'}
        rounded="card"
        w="full"
        p={withPadding ? { base: 4, md: 5 } : 0}
      >
        {children}
      </Box>
    </VStack>
  );
}

type Props = {
  withPadding?: boolean;
  withBg?: boolean;
  children?: ReactNode;
};
