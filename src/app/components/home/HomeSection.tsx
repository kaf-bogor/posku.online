'use client';

import type { BoxProps } from '@chakra-ui/react';
import { Box, Heading, Text } from '@chakra-ui/react';
import type { ReactNode } from 'react';

/** Tiap bagian setelah hero minimal satu layar penuh (taste-skill). */
export const SCREEN_MIN_H = '100svh';

/** Hero: layar pertama di bawah header (80px). */
export const HERO_MIN_H = 'calc(100svh - 80px - env(safe-area-inset-top))';

/** Ruang bawah agar isi tidak tertutup bottom nav. */
export const NAV_CLEAR = 'calc(104px + env(safe-area-inset-bottom))';

/**
 * Satu bagian beranda: h2 di atas, lead singkat, lalu isi. Minimal setinggi
 * satu layar (aturan taste-skill: satu bagian per layar), isi rata atas.
 */
export default function HomeSection({
  id,
  title,
  lead,
  children,
  fullScreen = true,
  ...rest
}: {
  id: string;
  title: string;
  lead?: string;
  children: ReactNode;
  /** false utk bagian yang memang lebih pendek (mis. penutup di atas footer). */
  fullScreen?: boolean;
} & Omit<BoxProps, 'title' | 'fill'>) {
  return (
    <Box
      as="section"
      id={id}
      aria-labelledby={`${id}-title`}
      minH={fullScreen ? SCREEN_MIN_H : undefined}
      pt={{ base: 8, md: 10 }}
      pb={NAV_CLEAR}
      scrollMarginTop="96px"
      {...rest}
    >
      <Heading
        as="h2"
        id={`${id}-title`}
        fontSize={{ base: '28px', md: '32px' }}
        lineHeight="1.15"
        letterSpacing="-0.025em"
        maxW="22ch"
      >
        {title}
      </Heading>
      {lead ? (
        <Text mt={2} fontSize="md" color="muted" lineHeight="1.6" maxW="46ch">
          {lead}
        </Text>
      ) : null}
      <Box mt={6}>{children}</Box>
    </Box>
  );
}
