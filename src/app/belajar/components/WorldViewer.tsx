'use client';

import { Box, HStack, Link, Text, useColorModeValue } from '@chakra-ui/react';

import type { ModulWorld } from '~/lib/belajar/modules';
import type { LevelId } from '~/lib/types/belajar';

/**
 * Menampilkan pengalaman 3D interaktif dari halaman HTML statis di
 * /public/belajar-3d. Halaman dimuat lewat iframe agar Three.js dan aset
 * beratnya tidak masuk ke bundle aplikasi.
 *
 * Level belajar diteruskan lewat hash (bukan query) supaya tetap terbawa
 * saat Cloudflare mengalihkan /nama.html ke /nama.
 */
export default function WorldViewer({
  world,
  level,
}: {
  world: ModulWorld;
  level?: LevelId;
}) {
  const barBg = useColorModeValue('gray.50', 'gray.800');
  const subColor = useColorModeValue('gray.600', 'gray.400');

  const src =
    world.passLevel && level ? `${world.src}#level=${level}` : world.src;
  const iframeHeight = world.primary
    ? { base: '78vh', md: '840px' }
    : { base: '72vh', md: '760px' };

  return (
    <Box borderRadius="card" overflow="hidden" boxShadow="card">
      <HStack justify="space-between" spacing={3} px={4} py={3} bg={barBg}>
        <Box>
          <Text fontSize="sm" fontWeight="bold">
            {world.title}
          </Text>
          <Text fontSize="xs" color={subColor}>
            {world.description}
          </Text>
        </Box>
        <Link
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          fontSize="xs"
          fontWeight="bold"
          color="purple.600"
          _dark={{ color: 'purple.200' }}
          whiteSpace="nowrap"
        >
          Layar penuh ↗
        </Link>
      </HStack>
      <Box
        key={`${world.src}-${level ?? 'all'}`}
        as="iframe"
        src={src}
        title={world.title}
        w="100%"
        h={iframeHeight}
        display="block"
        border="none"
        loading="lazy"
        allow="fullscreen"
      />
    </Box>
  );
}
