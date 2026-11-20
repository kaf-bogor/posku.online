'use client';

import { Box, useColorModeValue } from '@chakra-ui/react';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useContext, useEffect } from 'react';

import AppProgressBar from '~/app/components/AppProgressBar';
import BottomNav from '~/app/components/BottomNav';
import PwaNudge from '~/app/components/PwaNudge';
import Promo from '~/lib/components/Promo';
import { AppContext } from '~/lib/context/app';
import { BackNavigationProvider } from '~/lib/context/backNavigation';

import Header from './Header';

type LayoutProps = {
  children: ReactNode;
};

const ALLOWED_PROMO_PATH = ['/false'];

const Layout = ({ children }: LayoutProps) => {
  const { image, title, isDisplayPromo, subtitle, setIsDisplayPromo } =
    useContext(AppContext);

  const pathname = usePathname();
  const pageBg = useColorModeValue('gray.100', 'gray.900');

  useEffect(() => {
    setIsDisplayPromo(ALLOWED_PROMO_PATH.includes(pathname));
    return () => {
      setIsDisplayPromo(false);
    };
  }, [setIsDisplayPromo, pathname]);

  return (
    <BackNavigationProvider>
      <Box
        margin="0 auto"
        maxWidth="640px"
        minH="100dvh"
        bg={pageBg}
        position="relative"
        boxShadow={{
          base: 'none',
          md: '0 24px 80px rgba(15, 23, 42, 0.12)',
        }}
      >
        {isDisplayPromo && <Promo />}

        <AppProgressBar />

        <Header image={image} title={title} subtitle={subtitle} />

        <Box
          as="main"
          px={{ base: 4, sm: 5, md: 6 }}
          pt={{
            base: 'calc(80px + env(safe-area-inset-top))',
            md: 'calc(88px + env(safe-area-inset-top))',
          }}
          pb={{
            base: 'calc(96px + env(safe-area-inset-bottom))',
            md: 'calc(88px + env(safe-area-inset-bottom))',
          }}
        >
          {children}
        </Box>
        <BottomNav />
        <PwaNudge />
      </Box>
    </BackNavigationProvider>
  );
};

export default Layout;
