import {
  Box,
  Flex,
  Link as ChakraLink,
  Text,
  useColorModeValue,
} from '@chakra-ui/react';
import NextLink from 'next/link';
import { usePathname } from 'next/navigation';
import { FaBook, FaHandsHelping, FaHome, FaLink } from 'react-icons/fa';

type NavItem = {
  label: string;
  href: string;
  icon: string;
};

const navItems: NavItem[] = [
  { label: 'Beranda', href: '/', icon: 'home' },
  { label: 'Amal', href: '/amal', icon: 'donate' },
  { label: 'Links', href: '/links', icon: 'links' },
  { label: 'Belajar', href: '/belajar', icon: 'book' },
];

export default function BottomNav() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  const shellBg = useColorModeValue(
    'rgba(255, 255, 255, 0.94)',
    'rgba(26, 32, 44, 0.94)'
  );
  const activeBg = useColorModeValue('purple.100', 'purple.900');
  const activeColor = useColorModeValue('purple.600', 'purple.200');
  const inactiveColor = useColorModeValue('gray.600', 'gray.400');

  return (
    <Box
      position="fixed"
      bottom={0}
      left="50%"
      transform="translateX(-50%)"
      zIndex={100}
      w="100%"
      maxWidth="640px"
      bg={shellBg}
      boxShadow="0 -4px 20px rgba(15, 23, 42, 0.06)"
      style={{ backdropFilter: 'blur(20px) saturate(160%)' }}
      px={2}
      pt={2}
      pb="max(8px, env(safe-area-inset-bottom))"
    >
      <Flex justify="space-around" align="center" gap={1}>
        {navItems.map(({ label, href, icon }) => {
          const active = isActive(href);
          return (
            <ChakraLink
              as={NextLink}
              key={label}
              href={href}
              display="flex"
              flexDirection="column"
              alignItems="center"
              justifyContent="center"
              gap={0.5}
              minW="64px"
              minH="48px"
              px={3}
              py={1}
              borderRadius="xl"
              color={active ? activeColor : inactiveColor}
              fontWeight={600}
              bg={active ? activeBg : 'transparent'}
              transition="background-color 160ms ease, color 160ms ease, transform 120ms ease"
              _hover={{
                color: activeColor,
                bg: active ? activeBg : 'purple.50',
              }}
              _active={{ transform: 'scale(0.96)' }}
            >
              <Box as="span" display="flex" aria-hidden="true">
                {icon === 'home' && <FaHome size={19} />}
                {icon === 'donate' && <FaHandsHelping size={19} />}
                {icon === 'links' && <FaLink size={18} />}
                {icon === 'book' && <FaBook size={18} />}
              </Box>
              <Text fontSize="11px" lineHeight="1" letterSpacing="0.01em">
                {label}
              </Text>
            </ChakraLink>
          );
        })}
      </Flex>
    </Box>
  );
}
