'use client';

import {
  Box,
  Flex,
  Image,
  Link,
  LinkBox,
  LinkOverlay,
  Skeleton,
  Text,
  VStack,
  useColorModeValue,
} from '@chakra-ui/react';
import NextLink from 'next/link';

import type { EventItem } from '~/lib/types/event';
import type { NewsItem } from '~/lib/types/news';
import { contentDetailHref } from '~/lib/utils/homeLinks';

type FeedItem = {
  key: string;
  kind: 'Berita' | 'Kegiatan';
  title: string;
  date: string;
  href: string;
  image: string;
};

// Foto dokumentasi Kuttab bila konten belum punya gambar.
const FALLBACK = [
  '/images/home/mukhayam.jpg',
  '/images/home/gedung-kuttab.jpg',
];

function toFeed(news: NewsItem[], events: EventItem[]): FeedItem[] {
  const n = news.map<FeedItem>((x, i) => ({
    key: `n-${x.id}`,
    kind: 'Berita',
    title: x.title,
    date: x.publishDate,
    href: contentDetailHref('/news', x.slug),
    image: x.imageUrls?.[0] || FALLBACK[i % 2],
  }));
  const e = events.map<FeedItem>((x, i) => ({
    key: `e-${x.id}`,
    kind: 'Kegiatan',
    title: x.title,
    date: x.startDate,
    href: contentDetailHref('/events', x.slug),
    image: x.imageUrls?.[0] || FALLBACK[(i + 1) % 2],
  }));
  return [...n, ...e]
    .filter((x) => x.date)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 4);
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function FeedRow({ item }: { item: FeedItem }) {
  const rule = useColorModeValue('gray.200', 'whiteAlpha.100');
  return (
    <LinkBox
      as="article"
      role="group"
      display="flex"
      gap={4}
      py={3}
      borderBottom="1px solid"
      borderColor={rule}
      _last={{ borderBottom: 'none' }}
    >
      <Box
        flexShrink={0}
        w="96px"
        h="96px"
        borderRadius="lg"
        overflow="hidden"
        bg="gray.200"
      >
        <Image
          src={item.image}
          alt=""
          w="100%"
          h="100%"
          objectFit="cover"
          transition="transform 300ms ease"
          _groupHover={{ transform: 'scale(1.03)' }}
        />
      </Box>
      <Box minW={0} flex={1}>
        <Text fontSize="xs" color="muted">
          {item.kind}, {formatDate(item.date)}
        </Text>
        <LinkOverlay as={NextLink} href={item.href}>
          <Text
            mt={1}
            fontSize="md"
            fontWeight={500}
            lineHeight="1.35"
            noOfLines={3}
            _groupHover={{ color: 'accentText' }}
            transition="color 160ms ease"
          >
            {item.title}
          </Text>
        </LinkOverlay>
      </Box>
    </LinkBox>
  );
}

export default function KabarFeed({
  news,
  events,
  loading,
}: {
  news: NewsItem[];
  events: EventItem[];
  loading: boolean;
}) {
  const surface = useColorModeValue('white', 'gray.800');
  const items = toFeed(news, events);

  return (
    <Box>
      <Box bg={surface} borderRadius="card" px={4} py={1}>
        {loading ? (
          <VStack align="stretch" spacing={3} py={3}>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} h="96px" borderRadius="lg" />
            ))}
          </VStack>
        ) : null}
        {!loading && items.length === 0 ? (
          <Text py={6} color="muted" fontSize="md">
            Belum ada berita atau kegiatan. Kabar baru tampil di sini begitu
            pengurus menerbitkannya.
          </Text>
        ) : null}
        {!loading && items.map((it) => <FeedRow key={it.key} item={it} />)}
      </Box>
      <Flex columnGap={6} mt={3} px={1} wrap="wrap">
        {[
          { label: 'Semua berita', href: '/news' },
          { label: 'Semua kegiatan', href: '/events' },
        ].map((l) => (
          <Link
            key={l.href}
            as={NextLink}
            href={l.href}
            color="accentText"
            fontWeight={500}
            minH="44px"
            display="inline-flex"
            alignItems="center"
          >
            {l.label}
          </Link>
        ))}
      </Flex>
    </Box>
  );
}
