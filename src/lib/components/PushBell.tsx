'use client';

import { IconButton, Tooltip, useToast } from '@chakra-ui/react';
import { FaBell, FaBellSlash } from 'react-icons/fa';

import usePushNotifications from '~/lib/hooks/usePushNotifications';

export default function PushBell() {
  const { supported, subscribed, loading, busy, toggle } =
    usePushNotifications();
  const toast = useToast();

  if (!supported || loading) return null;

  const handleToggle = async () => {
    try {
      const result = await toggle();
      toast({
        title:
          result === 'on' ? 'Notifikasi diaktifkan' : 'Notifikasi dimatikan',
        status: result === 'on' ? 'success' : 'info',
        duration: 2500,
        isClosable: true,
      });
    } catch (err) {
      toast({
        title: 'Gagal mengatur notifikasi',
        description: err instanceof Error ? err.message : 'Terjadi kesalahan',
        status: 'error',
        duration: 4000,
        isClosable: true,
      });
    }
  };

  return (
    <Tooltip label={subscribed ? 'Matikan notifikasi' : 'Aktifkan notifikasi'}>
      <IconButton
        aria-label="Notifikasi"
        icon={subscribed ? <FaBell /> : <FaBellSlash />}
        onClick={handleToggle}
        isLoading={busy}
        variant="ghost"
        color={subscribed ? 'yellow.500' : undefined}
        size={{ base: 'sm', md: 'md' }}
      />
    </Tooltip>
  );
}
