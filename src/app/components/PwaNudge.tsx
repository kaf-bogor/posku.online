'use client';

import {
  Box,
  Button,
  Divider,
  HStack,
  Heading,
  Icon,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
  VStack,
  useColorModeValue,
  useToast,
} from '@chakra-ui/react';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FaBell, FaCheckCircle, FaDownload, FaMobileAlt } from 'react-icons/fa';

import {
  getCurrentSubscription,
  isPushSupported,
  subscribeToPush,
} from '~/lib/services/pushService';

// Muncul lagi paling cepat setiap 12 jam, dan hanya sekali per sesi.
const COOLDOWN_MS = 12 * 60 * 60 * 1000;
const COOLDOWN_KEY = 'pwa-nudge-last-shown';
const SESSION_KEY = 'pwa-nudge-dismissed';

type Platform = 'ios' | 'android' | 'desktop';
type PermissionState = NotificationPermission | 'unsupported';

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: minimal-ui)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone ===
      true
  );
}

function detectPlatform(): Platform {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent;
  const isIOS = /iphone|ipad|ipod/i.test(ua) && !/crios|fxios/i.test(ua);
  if (isIOS) return 'ios';
  if (/android/i.test(ua)) return 'android';
  return 'desktop';
}

function installInstructionFor(platform: Platform): string {
  if (platform === 'ios') {
    return 'Ketuk ikon Bagikan di Safari, lalu pilih "Tambahkan ke Layar Utama".';
  }
  if (platform === 'android') {
    return 'Buka menu browser (⋮), lalu pilih "Instal aplikasi" / "Tambahkan ke layar utama".';
  }
  return 'Klik ikon instal di bilah alamat browser, atau buka menu browser lalu pilih "Instal".';
}

function isNudgeCoolingDown(): boolean {
  try {
    if (sessionStorage.getItem(SESSION_KEY) === '1') return true;
    const last = Number(localStorage.getItem(COOLDOWN_KEY) || 0);
    return Date.now() - last < COOLDOWN_MS;
  } catch {
    return false;
  }
}

function markNudgeShown(): void {
  try {
    localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
  } catch {
    // abaikan
  }
}

function markNudgeDismissed(): void {
  try {
    sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    // abaikan
  }
}

export default function PwaNudge() {
  const pathname = usePathname();
  const toast = useToast();

  const [isOpen, setIsOpen] = useState(false);
  const [installed, setInstalled] = useState(true);
  const [notificationsOn, setNotificationsOn] = useState(true);
  const [permission, setPermission] = useState<PermissionState>('default');
  const [platform, setPlatform] = useState<Platform>('desktop');
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(
    null
  );
  const [busy, setBusy] = useState(false);
  const shownRef = useRef(false);

  const muted = useColorModeValue('gray.600', 'gray.400');
  const okColor = useColorModeValue('green.500', 'green.300');
  const sectionBg = useColorModeValue('gray.50', 'gray.700');

  const refresh = useCallback(async () => {
    const installedNow = isStandalone();
    setInstalled(installedNow);

    let notifOk = false;
    if (isPushSupported()) {
      const perm: NotificationPermission =
        typeof Notification !== 'undefined'
          ? Notification.permission
          : 'denied';
      const sub = await getCurrentSubscription();
      setPermission(perm);
      notifOk = perm === 'granted' && Boolean(sub);
    } else {
      setPermission('unsupported');
    }

    setNotificationsOn(notifOk);
    return { installedNow, notifOk };
  }, []);

  const maybeShow = useCallback(async () => {
    if (pathname.startsWith('/admin') || shownRef.current) return;
    if (isNudgeCoolingDown()) return;

    const { installedNow, notifOk } = await refresh();
    if (installedNow && notifOk) return;

    shownRef.current = true;
    markNudgeShown();
    setIsOpen(true);
  }, [pathname, refresh]);

  useEffect(() => {
    setPlatform(detectPlatform());

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setInstallPrompt(null);
      setInstalled(true);
      refresh();
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh();
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);

    // Jangan menutupi layar pertama: tampil setelah pengunjung menggulir
    // minimal satu layar (sudah terlibat), bukan langsung saat halaman dimuat.
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onEngaged = () => {
      if (window.scrollY < window.innerHeight) return;
      window.removeEventListener('scroll', onEngaged);
      timer = setTimeout(maybeShow, 1200);
    };
    window.addEventListener('scroll', onEngaged, { passive: true });

    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener('scroll', onEngaged);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
    };
  }, [maybeShow, refresh]);

  useEffect(() => {
    if (isOpen && installed && notificationsOn) setIsOpen(false);
  }, [isOpen, installed, notificationsOn]);

  const dismiss = () => {
    setIsOpen(false);
    markNudgeDismissed();
  };

  const handleInstall = async () => {
    if (!installPrompt) return;
    setBusy(true);
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setInstallPrompt(null);
        setInstalled(true);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleEnableNotifications = async () => {
    setBusy(true);
    try {
      await subscribeToPush();
      await refresh();
      toast({
        title: 'Notifikasi diaktifkan',
        status: 'success',
        duration: 2500,
        isClosable: true,
      });
    } catch (err) {
      toast({
        title: 'Gagal mengaktifkan notifikasi',
        description: err instanceof Error ? err.message : 'Terjadi kesalahan',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
      await refresh();
    } finally {
      setBusy(false);
    }
  };

  const installInstruction = installInstructionFor(platform);

  let installBody: ReactNode;
  if (installed) {
    installBody = (
      <Text fontSize="sm" color={okColor} mt={1}>
        Aplikasi sudah terpasang.
      </Text>
    );
  } else {
    installBody = (
      <>
        <Text fontSize="sm" color={muted} mt={1}>
          {installInstruction}
        </Text>
        {installPrompt && (
          <Button
            mt={3}
            size="sm"
            colorScheme="brand"
            leftIcon={<FaDownload />}
            isLoading={busy}
            onClick={handleInstall}
            alignSelf="flex-start"
          >
            Instal Sekarang
          </Button>
        )}
      </>
    );
  }

  let notificationBody: ReactNode;
  if (notificationsOn) {
    notificationBody = (
      <Text fontSize="sm" color={okColor} mt={1}>
        Notifikasi sudah aktif.
      </Text>
    );
  } else if (platform === 'ios' && !installed) {
    notificationBody = (
      <Text fontSize="sm" color={muted} mt={1}>
        Pasang aplikasi terlebih dahulu; notifikasi di iPhone hanya tersedia
        setelah dipasang ke Layar Utama.
      </Text>
    );
  } else if (permission === 'denied') {
    notificationBody = (
      <Text fontSize="sm" color={muted} mt={1}>
        Notifikasi diblokir. Buka pengaturan situs (ikon gembok) → Notifikasi →
        Izinkan, lalu muat ulang halaman.
      </Text>
    );
  } else if (permission === 'unsupported') {
    notificationBody = (
      <Text fontSize="sm" color={muted} mt={1}>
        Browser ini belum mendukung notifikasi.
      </Text>
    );
  } else {
    notificationBody = (
      <>
        <Text fontSize="sm" color={muted} mt={1}>
          Aktifkan agar menerima info kegiatan, berita, dan pengumuman terbaru.
        </Text>
        <Button
          mt={3}
          size="sm"
          colorScheme="yellow"
          leftIcon={<FaBell />}
          isLoading={busy}
          onClick={handleEnableNotifications}
          alignSelf="flex-start"
        >
          Aktifkan Notifikasi
        </Button>
      </>
    );
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={dismiss}
      isCentered
      size="md"
      scrollBehavior="inside"
    >
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>Lengkapi Pengalaman POSKU</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <VStack align="stretch" spacing={4}>
            <Text fontSize="sm" color={muted}>
              Pasang aplikasi dan aktifkan notifikasi agar informasi POSKU
              langsung sampai ke Anda.
            </Text>

            <Box bg={sectionBg} borderRadius="lg" p={4}>
              <HStack spacing={3} align="start">
                <Icon
                  as={installed ? FaCheckCircle : FaMobileAlt}
                  boxSize={5}
                  color={installed ? okColor : 'brand.400'}
                  mt={0.5}
                />
                <Box flex={1}>
                  <Heading size="sm">Pasang Aplikasi (PWA)</Heading>
                  {installBody}
                </Box>
              </HStack>
            </Box>

            <Box bg={sectionBg} borderRadius="lg" p={4}>
              <HStack spacing={3} align="start">
                <Icon
                  as={notificationsOn ? FaCheckCircle : FaBell}
                  boxSize={5}
                  color={notificationsOn ? okColor : 'yellow.500'}
                  mt={0.5}
                />
                <Box flex={1}>
                  <Heading size="sm">Notifikasi</Heading>
                  {notificationBody}
                </Box>
              </HStack>
            </Box>
          </VStack>
        </ModalBody>
        <Divider />
        <ModalFooter gap={2}>
          <Button variant="ghost" onClick={dismiss}>
            Nanti
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
