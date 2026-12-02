'use client';

import {
  Box,
  Portal,
  Popover,
  PopoverArrow,
  PopoverBody,
  PopoverContent,
  PopoverTrigger,
} from '@chakra-ui/react';
import { createContext, useContext, useMemo } from 'react';
import type { ReactNode } from 'react';

type NamePrivacy = {
  canView: boolean;
  onLogin: () => void;
};

// Default terbuka agar halaman yang tidak memakai provider tidak ikut tersensor.
const NamePrivacyContext = createContext<NamePrivacy>({
  canView: true,
  onLogin: () => {},
});

export const NamePrivacyProvider = ({
  canView,
  onLogin,
  children,
}: NamePrivacy & { children: ReactNode }) => {
  const value = useMemo(() => ({ canView, onLogin }), [canView, onLogin]);
  return (
    <NamePrivacyContext.Provider value={value}>
      {children}
    </NamePrivacyContext.Provider>
  );
};

export const useNamePrivacy = () => useContext(NamePrivacyContext);

/**
 * Nama untuk tamu. Nilai sudah disensor di server (2 huruf awal + "..."):
 * jangan sensor ulang agar titiknya tidak menumpuk. Hover memunculkan
 * "Login untuk melihat".
 */
export const MaskedName = ({ value }: { value: string }) => {
  const { canView, onLogin } = useNamePrivacy();

  if (canView) return value;

  return (
    <Popover trigger="hover" placement="top" openDelay={80} isLazy>
      <PopoverTrigger>
        <Box
          as="span"
          cursor="pointer"
          aria-label="Nama disensor. Login untuk melihat."
          onClick={onLogin}
        >
          {value}
        </Box>
      </PopoverTrigger>
      <Portal>
        <PopoverContent w="auto" maxW="220px" fontSize="sm" boxShadow="lg">
          <PopoverArrow />
          <PopoverBody px={3} py={2}>
            Login untuk melihat
          </PopoverBody>
        </PopoverContent>
      </Portal>
    </Popover>
  );
};
