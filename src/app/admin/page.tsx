'use client';

import {
  VStack,
  Spinner,
  Box,
  Button,
  Heading,
  Text,
  Alert,
  AlertIcon,
  HStack,
  Avatar,
  SimpleGrid,
  Card,
  CardBody,
  useColorModeValue,
  Container,
  Divider,
} from '@chakra-ui/react';
import {
  FaClipboardCheck,
  FaDonate,
  FaNewspaper,
  FaCalendarAlt,
  FaChalkboardTeacher,
  FaGoogle,
  FaShieldAlt,
  FaEnvelopeOpenText,
  FaBell,
} from 'react-icons/fa';
import { FiHelpCircle } from 'react-icons/fi';

import useAdminAuthorization from '~/lib/hooks/useAdminAuthorization';
import useAuth from '~/lib/hooks/useAuth';

import QuickActionCard from './QuickActionCard';

// Component for loading state
const LoadingView = () => {
  const cardBg = useColorModeValue('white', 'gray.800');

  return (
    <Container maxW="container.md" py={20}>
      <Card bg={cardBg} shadow="xl" borderRadius="2xl">
        <CardBody p={12}>
          <VStack spacing={6}>
            <Box
              p={4}
              borderRadius="full"
              bg={useColorModeValue('brand.50', 'bark.800')}
              color={useColorModeValue('brand.600', 'brand.300')}
            >
              <Spinner size="xl" thickness="3px" />
            </Box>
            <VStack spacing={2} textAlign="center">
              <Heading size="lg">Memuat Dashboard</Heading>
              <Text color="gray.500">Menyiapkan panel admin untuk Anda...</Text>
            </VStack>
          </VStack>
        </CardBody>
      </Card>
    </Container>
  );
};

// Component for login view
const LoginView = ({ onLogin }: { onLogin: () => Promise<void> }) => {
  const cardBg = useColorModeValue('white', 'gray.800');
  const bgGradient = useColorModeValue(
    'linear(to-br, brand.50, brand.50)',
    'linear(to-br, bark.800, brand.900)'
  );

  return (
    <Box bg={bgGradient} minH="100vh" py={20}>
      <Container maxW="container.sm">
        <Card bg={cardBg} shadow="2xl" borderRadius="2xl">
          <CardBody p={12}>
            <VStack spacing={8} textAlign="center">
              <VStack spacing={4}>
                <Box
                  p={4}
                  borderRadius="full"
                  bg={useColorModeValue('brand.50', 'bark.800')}
                  color={useColorModeValue('brand.600', 'brand.300')}
                >
                  <FaShieldAlt size={40} />
                </Box>
                <VStack spacing={2}>
                  <Heading size="xl" fontWeight="bold">
                    Admin Panel
                  </Heading>
                  <Text color="gray.500" fontSize="lg">
                    POSKU Al-Fatih Bogor
                  </Text>
                </VStack>
              </VStack>

              <VStack spacing={4} w="100%">
                <Text color="gray.600" textAlign="center">
                  Masuk dengan akun Google yang telah terdaftar sebagai admin
                  untuk mengakses panel manajemen konten.
                </Text>

                <Button
                  size="lg"
                  colorScheme="brand"
                  leftIcon={<FaGoogle />}
                  onClick={onLogin}
                  w="100%"
                  borderRadius="xl"
                  py={6}
                  fontSize="lg"
                  fontWeight="bold"
                  _hover={{ transform: 'translateY(-2px)' }}
                >
                  Masuk dengan Google
                </Button>
              </VStack>

              <Divider />

              <Alert status="info" borderRadius="lg">
                <AlertIcon />
                <Text fontSize="sm">
                  Hanya admin yang terdaftar yang dapat mengakses panel ini.
                </Text>
              </Alert>
            </VStack>
          </CardBody>
        </Card>
      </Container>
    </Box>
  );
};

// Component for unauthorized view
const UnauthorizedView = () => {
  const cardBg = useColorModeValue('white', 'gray.800');

  return (
    <Container maxW="container.md" py={20}>
      <Card bg={cardBg} shadow="xl" borderRadius="2xl">
        <CardBody p={12}>
          <VStack spacing={6}>
            <Box
              p={4}
              borderRadius="full"
              bg={useColorModeValue('red.50', 'red.900')}
              color={useColorModeValue('red.500', 'red.300')}
            >
              <Spinner size="xl" thickness="3px" />
            </Box>
            <VStack spacing={2} textAlign="center">
              <Heading size="lg" color="red.500">
                Akses Ditolak
              </Heading>
              <Text color="gray.500">
                Anda tidak memiliki izin untuk mengakses panel admin. Akan
                logout otomatis...
              </Text>
            </VStack>
          </VStack>
        </CardBody>
      </Card>
    </Container>
  );
};

// useAdminAuthorization moved to ~/lib/hooks/useAdminAuthorization

export default function AdminPage() {
  const { user, loading, login } = useAuth('admin');
  const { notAllowed, error, adminsLoading } = useAdminAuthorization(user);

  const bgColor = useColorModeValue('gray.50', 'gray.900');
  const cardBg = useColorModeValue('white', 'gray.800');
  const headerBorder = useColorModeValue('gray.200', 'whiteAlpha.100');
  const mutedText = useColorModeValue('gray.600', 'gray.400');

  // Saat sesi masih dicek, tampilkan loading singkat
  if (loading) {
    return <LoadingView />;
  }

  // Belum login → langsung tampilkan halaman login Google
  if (!user) {
    return <LoginView onLogin={login} />;
  }

  // Sudah login → tunggu daftar admin sebelum cek otorisasi
  if (adminsLoading) {
    return <LoadingView />;
  }

  if (notAllowed) {
    return <UnauthorizedView />;
  }

  if (error) {
    return (
      <Container maxW="container.lg" py={20}>
        <Alert status="error" borderRadius="xl" p={6}>
          <AlertIcon />
          <VStack align="start" spacing={2}>
            <Heading size="md">Error Loading Admin Panel</Heading>
            <Text>{error}</Text>
          </VStack>
        </Alert>
      </Container>
    );
  }

  return (
    <Box bg={bgColor} minH="100vh" pb={8}>
      <Container maxW="container.xl">
        <VStack spacing={{ base: 5, md: 8 }} align="stretch">
          {/* Header */}
          <Card
            bg={cardBg}
            variant="outline"
            borderColor={headerBorder}
            borderRadius="xl"
            shadow="sm"
          >
            <CardBody p={{ base: 4, md: 6 }}>
              <VStack align="stretch" spacing={4}>
                <Box>
                  <Heading
                    as="h1"
                    fontSize={{ base: '2xl', md: '3xl' }}
                    fontWeight="bold"
                    lineHeight="short"
                  >
                    Admin Dashboard
                  </Heading>
                  <Text
                    color={mutedText}
                    fontSize={{ base: 'sm', md: 'md' }}
                    mt={1}
                  >
                    Panel manajemen POSKU Al-Fatih Bogor
                  </Text>
                </Box>
                <HStack spacing={3} minW={0}>
                  <Avatar
                    size="sm"
                    src={user.photoURL || undefined}
                    name={user.displayName || user.email || undefined}
                  />
                  <Box minW={0}>
                    <Text fontWeight="semibold" fontSize="sm" noOfLines={1}>
                      {user.displayName || user.email || 'Admin'}
                    </Text>
                    {user.displayName && user.displayName !== user.email && (
                      <Text color={mutedText} fontSize="xs" noOfLines={1}>
                        {user.email}
                      </Text>
                    )}
                  </Box>
                </HStack>
              </VStack>
            </CardBody>
          </Card>

          {/* Quick Actions */}
          <VStack spacing={{ base: 3, md: 4 }} align="stretch">
            <Heading
              as="h2"
              fontSize={{ base: 'lg', md: 'xl' }}
              fontWeight="bold"
            >
              Manajemen Konten
            </Heading>
            <SimpleGrid minChildWidth="300px" spacing={{ base: 3, md: 4 }}>
              <QuickActionCard
                title="Kelola Amal"
                description="Tambah, edit, dan kelola kampanye amal serta tracking dana yang terkumpul"
                icon={FaDonate}
                href="/admin/amal"
                color="green"
              />
              <QuickActionCard
                title="Fund Raise Kelas"
                description="Kelola fundraising per kelas dan tracking progress setiap program"
                icon={FaChalkboardTeacher}
                href="/admin/kelas"
                color="orange"
              />
              <QuickActionCard
                title="Kelola Quiz"
                description="Buat dan kelola quiz untuk menguji pengetahuan pengguna"
                icon={FiHelpCircle}
                href="/admin/quiz"
                color="teal"
              />
              <QuickActionCard
                title="Kelola Acara"
                description="Manajemen event dan kegiatan yang akan berlangsung atau telah selesai"
                icon={FaCalendarAlt}
                href="/admin/events"
                color="blue"
              />
              <QuickActionCard
                title="Kelola Berita"
                description="Publikasi berita terbaru dan update informasi untuk komunitas"
                icon={FaNewspaper}
                href="/admin/news"
                color="brand"
              />
              <QuickActionCard
                title="Kelola Kehadiran"
                description="Buat event kehadiran, kelola check-in peserta, dan generate QR code"
                icon={FaClipboardCheck}
                href="/admin/kehadiran"
                color="cyan"
              />
              <QuickActionCard
                title="Kelola Newsletter"
                description="Tambah, edit, dan kelola buletin yang ditampilkan di halaman newsletter"
                icon={FaEnvelopeOpenText}
                href="/admin/newsletter"
                color="pink"
              />
              <QuickActionCard
                title="Kirim Notifikasi"
                description="Kirim push notification ke seluruh perangkat yang berlangganan"
                icon={FaBell}
                href="/admin/notifications"
                color="yellow"
              />
            </SimpleGrid>
          </VStack>
        </VStack>
      </Container>
    </Box>
  );
}
