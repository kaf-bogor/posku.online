'use client';

import { useCallback, useEffect, useState } from 'react';

import {
  getCurrentSubscription,
  isPushSupported,
  subscribeToPush,
  unsubscribeFromPush,
} from '~/lib/services/pushService';

/**
 * Status + kontrol notifikasi. Bila izin sudah "granted", langganan
 * disinkronkan otomatis saat mount. Prompt izin ditangani oleh dialog
 * PwaNudge atau tombol lonceng.
 */
export default function usePushNotifications() {
  const [supported, setSupported] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;

    if (!isPushSupported()) {
      setLoading(false);
      return () => {
        active = false;
      };
    }

    setSupported(true);

    const bootstrap = async () => {
      const existing = await getCurrentSubscription();
      if (!active) return;

      setSubscribed(Boolean(existing));
      setLoading(false);

      if (existing) return;

      if (Notification.permission === 'granted') {
        try {
          await subscribeToPush();
          if (active) setSubscribed(true);
        } catch {
          // abaikan — izin bisa dicabut kapan saja
        }
      }
    };

    bootstrap();

    return () => {
      active = false;
    };
  }, []);

  const toggle = useCallback(async () => {
    setBusy(true);
    try {
      if (subscribed) {
        await unsubscribeFromPush();
        setSubscribed(false);
        return 'off' as const;
      }
      await subscribeToPush();
      setSubscribed(true);
      return 'on' as const;
    } finally {
      setBusy(false);
    }
  }, [subscribed]);

  return { supported, subscribed, loading, busy, toggle };
}
