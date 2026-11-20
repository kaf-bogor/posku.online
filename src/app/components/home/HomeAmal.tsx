'use client';

import { Box, Link, Skeleton, Text } from '@chakra-ui/react';
import NextLink from 'next/link';
import { useEffect, useState } from 'react';

import DonationCard from '~/app/admin/components/DonationCard';
import { listDonations } from '~/lib/services/donationService';
import type { DonationPage } from '~/lib/types/donation';

/** Program amal aktif (yang paling atas), memakai kartu halaman Amal. */
export default function HomeAmal() {
  const [items, setItems] = useState<DonationPage[] | null>(null);

  useEffect(() => {
    let alive = true;
    listDonations({ active: true })
      .then((d) => alive && setItems(d.filter((x) => x.is_active)))
      .catch(() => alive && setItems([]));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <Box>
      {items === null ? <Skeleton h="320px" borderRadius="card" /> : null}
      {items && items.length === 0 ? (
        <Text color="muted" fontSize="md">
          Belum ada program amal yang dibuka. Program baru tampil di sini.
        </Text>
      ) : null}
      {items && items.length > 0 ? <DonationCard donation={items[0]} /> : null}
      <Link
        as={NextLink}
        href="/amal"
        color="accentText"
        fontWeight={500}
        mt={3}
        px={1}
        minH="44px"
        display="inline-flex"
        alignItems="center"
      >
        {items && items.length > 1
          ? `Lihat ${items.length - 1} program amal lainnya`
          : 'Lihat semua amal'}
      </Link>
    </Box>
  );
}
