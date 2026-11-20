'use client';

import {
  Box,
  Flex,
  Heading,
  Image,
  Link,
  Text,
  VStack,
  useColorModeValue,
  usePrefersReducedMotion,
} from '@chakra-ui/react';
import NextLink from 'next/link';
import { useEffect, useRef, useState } from 'react';

import { MENU_HREF } from '~/lib/utils/homeLinks';

type Chapter = {
  title: string;
  text: string;
  photo: string;
  alt: string;
  /** titik fokus crop foto (object-position) */
  pos: string;
  links: { label: string; href: string }[];
};

const CHAPTERS: Chapter[] = [
  {
    title: 'Untuk wali santri',
    text: 'Kalender akademik, kehadiran santri, dan newsletter POSKU dalam satu tempat.',
    photo: '/images/home/ikrar.jpg',
    pos: '45% 40%',
    alt: 'Santri berbaris di selasar Kuttab saat ikrar, didampingi wali',
    links: [
      { label: 'Kalender Akademik', href: MENU_HREF.kalender_akademik },
      { label: 'Kehadiran', href: MENU_HREF.kehadiran },
      { label: 'Newsletter', href: MENU_HREF.newsletter },
    ],
  },
  {
    title: 'Untuk santri',
    text: 'Belajar Yuk: SPOK, matematika, bangun datar 3D, dan jelajah Baghdad. Kuis untuk mengulang materi.',
    photo: '/images/home/halaqah.jpg',
    pos: '72% 45%',
    alt: 'Ustadz membimbing halaqah santri di kelas',
    links: [
      { label: 'Belajar Yuk', href: MENU_HREF.belajar },
      { label: 'Kuis', href: MENU_HREF.quiz },
    ],
  },
  {
    title: 'Untuk komunitas',
    text: 'Muslimah Center, susunan pengurus, dan cerita tentang POSKU.',
    photo: '/images/home/tasmi.jpg',
    pos: '50% 35%',
    alt: 'Santri membacakan hafalan pada acara tasmi juziyyah',
    links: [
      { label: 'Muslimah Center', href: MENU_HREF.muslimah_center },
      { label: 'Pengurus', href: MENU_HREF.pengurus },
      { label: 'Tentang POSKU', href: MENU_HREF.tentang },
    ],
  },
];

// Tinggi panggung = area di antara header (80px) dan tombol chat yang
// mengapung di atas bottom nav (~168px), agar tautan tidak tertutup.
const STAGE_H = 'calc(100svh - 248px)';
const HEADER_PX = 80;

function ChapterLinks({ links }: { links: Chapter['links'] }) {
  return (
    <Flex wrap="wrap" columnGap={5} mt={2}>
      {links.map((l) => (
        <Link
          key={l.href}
          as={NextLink}
          href={l.href}
          color="accentText"
          fontWeight={500}
          fontSize="md"
          minH="44px"
          display="inline-flex"
          alignItems="center"
          backgroundImage="linear-gradient(currentColor, currentColor)"
          backgroundRepeat="no-repeat"
          backgroundPosition="0 calc(100% - 10px)"
          backgroundSize="0% 1.5px"
          transition="background-size 200ms ease"
          _hover={{ textDecoration: 'none', backgroundSize: '100% 1.5px' }}
        >
          {l.label}
        </Link>
      ))}
    </Flex>
  );
}

function ChapterBody({ c }: { c: Chapter }) {
  return (
    <>
      <Heading as="h3" fontSize="22px" lineHeight="1.2" fontWeight={500}>
        {c.title}
      </Heading>
      <Text mt={2} fontSize="md" lineHeight="1.6" color="muted">
        {c.text}
      </Text>
      <ChapterLinks links={c.links} />
    </>
  );
}

/** Tanpa gerak (reduced motion): tiap bab dengan fotonya sendiri. */
function StaticChapters() {
  return (
    <VStack align="stretch" spacing={8}>
      {CHAPTERS.map((c) => (
        <Box key={c.title}>
          <Image
            src={c.photo}
            alt={c.alt}
            w="100%"
            sx={{ aspectRatio: '16 / 10' }}
            objectFit="cover"
            borderRadius="card"
            mb={4}
          />
          <ChapterBody c={c} />
        </Box>
      ))}
    </VStack>
  );
}

/** Indeks bab aktif dari posisi scroll di dalam bagian yang ditahan. */
function useActiveChapter(enabled: boolean) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (!enabled) return undefined;
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const stage = window.innerHeight - 248;
      const travel = Math.max(1, r.height - stage);
      const p = Math.min(1, Math.max(0, (HEADER_PX - r.top) / travel));
      setActive(Math.min(CHAPTERS.length - 1, Math.floor(p * CHAPTERS.length)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [enabled]);
  return { ref, active };
}

/**
 * Momen "pinned-chapters": panggung (foto + bab aktif) tertahan selama dua
 * layar scroll; tiap bab membuka bergantian dan foto ber-crossfade.
 */
export default function LayananChapters() {
  const reduce = usePrefersReducedMotion();
  const { ref, active } = useActiveChapter(!reduce);
  const dim = useColorModeValue('gray.300', 'whiteAlpha.300');

  if (reduce) return <StaticChapters />;

  return (
    <Box
      ref={ref}
      position="relative"
      h={`calc(${STAGE_H} + 200svh)`}
      data-moment="pinned-chapters"
      data-moment-mounted=""
    >
      <Flex
        position="sticky"
        top={`${HEADER_PX}px`}
        h={STAGE_H}
        direction="column"
        py={3}
        gap={4}
      >
        <Box
          position="relative"
          flex={1}
          minH="200px"
          borderRadius="card"
          overflow="hidden"
          bg="gray.200"
        >
          {CHAPTERS.map((c, i) => (
            <Image
              key={c.photo}
              src={c.photo}
              alt={i === active ? c.alt : ''}
              aria-hidden={i !== active}
              position="absolute"
              inset={0}
              w="100%"
              h="100%"
              objectFit="cover"
              objectPosition={c.pos}
              opacity={i === active ? 1 : 0}
              transition="opacity 450ms ease"
            />
          ))}
        </Box>

        <Flex as="ol" listStyleType="none" gap={2} aria-label="Bab layanan">
          {CHAPTERS.map((c, i) => (
            <Box
              as="li"
              key={c.title}
              flex={1}
              h="3px"
              borderRadius="full"
              bg={i <= active ? 'brand.400' : dim}
              transition="background-color 300ms ease"
              aria-current={i === active ? 'step' : undefined}
            >
              <Box as="span" srOnly>
                {c.title}
              </Box>
            </Box>
          ))}
        </Flex>

        <Box minH="168px" aria-live="polite">
          <ChapterBody c={CHAPTERS[active]} />
        </Box>
      </Flex>
    </Box>
  );
}
