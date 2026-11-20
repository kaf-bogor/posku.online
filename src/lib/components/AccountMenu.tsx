'use client';

import {
  Avatar,
  Button,
  Divider,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Spinner,
  Text,
  useColorModeValue,
} from '@chakra-ui/react';
import { useRouter } from 'next/navigation';
import {
  FaAddressBook,
  FaSignOutAlt,
  FaUserGraduate,
  FaUserShield,
} from 'react-icons/fa';

import useAuth from '~/lib/hooks/useAuth';

export default function AccountMenu() {
  const { user, loading, login, logout } = useAuth();
  const router = useRouter();
  const menuBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const muted = useColorModeValue('gray.500', 'gray.400');

  if (loading) {
    return <Spinner size="sm" color="purple.500" />;
  }

  if (!user) {
    return (
      <Button
        size={{ base: 'xs', md: 'sm' }}
        colorScheme="purple"
        borderRadius="lg"
        onClick={login}
      >
        Masuk
      </Button>
    );
  }

  return (
    <Menu placement="bottom-end">
      <MenuButton
        as={Button}
        variant="ghost"
        size="sm"
        px={1}
        borderRadius="full"
        aria-label="Akun"
      >
        <Avatar
          size="sm"
          name={user.displayName || user.name || user.email}
          src={user.photoURL || undefined}
        />
      </MenuButton>
      <MenuList bg={menuBg} borderColor={borderColor} minW="220px">
        <Text px={3} py={2} fontSize="sm" fontWeight="bold" noOfLines={1}>
          {user.displayName || user.name || user.email}
        </Text>
        <Text px={3} pb={2} fontSize="xs" color={muted} noOfLines={1}>
          {user.email}
        </Text>
        <Divider />
        {user.admin && (
          <MenuItem
            icon={<FaUserShield />}
            onClick={() => router.push('/admin')}
          >
            Admin Dashboard
          </MenuItem>
        )}
        {user.pengurus && (
          <MenuItem
            icon={<FaUserGraduate />}
            onClick={() => router.push('/data_santri')}
          >
            Data Santri
          </MenuItem>
        )}
        {user.pengurus && (
          <MenuItem
            icon={<FaAddressBook />}
            onClick={() => router.push('/data_wali_santri')}
          >
            Data Wali Santri
          </MenuItem>
        )}
        <Divider />
        <MenuItem icon={<FaSignOutAlt />} color="red.400" onClick={logout}>
          Keluar
        </MenuItem>
      </MenuList>
    </Menu>
  );
}
