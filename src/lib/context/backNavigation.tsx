'use client';

import { usePathname, useRouter } from 'next/navigation';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

type OverlayEntry = { id: string; close: () => void };

type BackNavigationContextValue = {
  goBack: () => void;
  registerOverlay: (id: string, close: () => void) => void;
  unregisterOverlay: (id: string) => void;
  isTopOverlay: (id: string) => boolean;
  closeOverlay: (id: string) => void;
  hasOverlay: boolean;
};

const noop = () => {};

const BackNavigationContext = createContext<BackNavigationContextValue>({
  goBack: noop,
  registerOverlay: noop,
  unregisterOverlay: noop,
  isTopOverlay: () => false,
  closeOverlay: noop,
  hasOverlay: false,
});

export function useBackNavigation() {
  return useContext(BackNavigationContext);
}

export function BackNavigationProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const stackRef = useRef<OverlayEntry[]>([]);
  const navCountRef = useRef(0);
  const [hasOverlay, setHasOverlay] = useState(false);

  useEffect(() => {
    navCountRef.current += 1;
  }, [pathname]);

  const sync = useCallback(() => {
    setHasOverlay(stackRef.current.length > 0);
  }, []);

  const registerOverlay = useCallback(
    (id: string, close: () => void) => {
      stackRef.current = stackRef.current.filter((entry) => entry.id !== id);
      stackRef.current.push({ id, close });
      sync();
      if (typeof window === 'undefined') return;
      window.history.pushState(
        { ...(window.history.state || {}), __backOverlay: id },
        '',
        window.location.href
      );
    },
    [sync]
  );

  const unregisterOverlay = useCallback(
    (id: string) => {
      stackRef.current = stackRef.current.filter((entry) => entry.id !== id);
      sync();
    },
    [sync]
  );

  const isTopOverlay = useCallback((id: string) => {
    const top = stackRef.current[stackRef.current.length - 1];
    return Boolean(top) && top.id === id;
  }, []);

  const closeOverlay = useCallback(
    (id: string) => {
      if (isTopOverlay(id)) {
        window.history.back();
        return;
      }
      const entry = stackRef.current.find((item) => item.id === id);
      entry?.close();
    },
    [isTopOverlay]
  );

  const goBack = useCallback(() => {
    if (stackRef.current.length > 0) {
      window.history.back();
      return;
    }
    if (navCountRef.current > 1) {
      router.back();
    } else {
      router.push('/');
    }
  }, [router]);

  useEffect(() => {
    const onPop = () => {
      const top = stackRef.current[stackRef.current.length - 1];
      if (!top) return;
      stackRef.current = stackRef.current.slice(0, -1);
      sync();
      top.close();
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [sync]);

  const value = useMemo(
    () => ({
      goBack,
      registerOverlay,
      unregisterOverlay,
      isTopOverlay,
      closeOverlay,
      hasOverlay,
    }),
    [
      goBack,
      registerOverlay,
      unregisterOverlay,
      isTopOverlay,
      closeOverlay,
      hasOverlay,
    ]
  );

  return (
    <BackNavigationContext.Provider value={value}>
      {children}
    </BackNavigationContext.Provider>
  );
}

/**
 * Menghubungkan sebuah overlay (mis. Modal) dengan tombol back browser.
 * Mengembalikan handler yang dipakai sebagai `onClose`: menutup lewat
 * history agar tombol back browser dan tombol back aplikasi tetap sinkron.
 */
export function useHistoryOverlay(
  isOpen: boolean,
  onOpenChange: (open: boolean) => void
) {
  const { registerOverlay, unregisterOverlay, closeOverlay } =
    useBackNavigation();
  const idRef = useRef<string | null>(null);
  if (!idRef.current) {
    idRef.current = `overlay-${Math.random().toString(36).slice(2)}`;
  }
  const id = idRef.current;
  const changeRef = useRef(onOpenChange);
  changeRef.current = onOpenChange;

  useEffect(() => {
    if (!isOpen) return undefined;
    registerOverlay(id, () => changeRef.current(false));
    return () => {
      unregisterOverlay(id);
    };
  }, [isOpen, id, registerOverlay, unregisterOverlay]);

  return useCallback(() => {
    closeOverlay(id);
  }, [closeOverlay, id]);
}
