'use client';

/* eslint-disable react-hooks/rules-of-hooks */

import {
  Badge,
  Box,
  Flex,
  Heading,
  HStack,
  Icon,
  SimpleGrid,
  Text,
  VStack,
  useColorModeValue,
} from '@chakra-ui/react';
import {
  FaInstagram,
  FaWhatsapp,
  FaGlobe,
  FaWpforms,
  FaRegCommentDots,
  FaExternalLinkAlt,
  FaHeart,
  FaUsers,
  FaBookOpen,
} from 'react-icons/fa';

const categorizedLinks = [
  {
    category: 'Formulir',
    description: 'Formulir pendaftaran dan data wali santri',
    icon: FaWpforms,
    color: 'blue',
    links: [
      {
        label: "Daftar Program Ta'awun Tali Asih POSKU",
        description: 'Formulir pendaftaran program bantuan sosial',
        href: 'https://bit.ly/posku-tali-asih',
        icon: FaHeart,
      },
      {
        label: 'Formulir Data Wali Santri',
        description: 'Isi data lengkap wali santri Kuttab Al-Fatih',
        href: 'https://forms.gle/CCNE2XC4s5t8HALz8',
        icon: FaUsers,
      },
    ],
  },
  {
    category: 'Belajar',
    description: 'Materi & latihan interaktif untuk anak-anak',
    icon: FaBookOpen,
    color: 'teal',
    links: [
      {
        label: 'Belajar Yuk!',
        description:
          'SPOK, matematika dasar, bangun datar 3D, & jelajah Baghdad 3D',
        href: '/belajar',
        icon: FaBookOpen,
      },
    ],
  },
  {
    category: 'Feedback',
    description: 'Berikan saran dan masukan untuk perbaikan',
    icon: FaRegCommentDots,
    color: 'purple',
    links: [
      {
        label: 'Saran & Masukan',
        description: 'Kirimkan feedback untuk kemajuan POSKU',
        href: 'https://bit.ly/posku-saran-masukan',
        icon: FaRegCommentDots,
      },
    ],
  },
  {
    category: 'Sosial Media',
    description: 'Ikuti akun media sosial resmi kami',
    icon: FaInstagram,
    color: 'pink',
    links: [
      {
        label: 'Instagram Kuttab Al-Fatih Bogor',
        description: '@posku_bogor - Akun resmi Kuttab Al-Fatih Bogor',
        href: 'https://www.instagram.com/posku_bogor/',
        icon: FaInstagram,
      },
      {
        label: 'Instagram POSKU',
        description: '@poskukuttabalfatihbogor - Paguyuban Orang Tua',
        href: 'https://www.instagram.com/poskukuttabalfatihbogor',
        icon: FaInstagram,
      },
    ],
  },
  {
    category: 'Kontak',
    description: 'Hubungi pengurus POSKU',
    icon: FaWhatsapp,
    color: 'green',
    links: [
      {
        label: 'WhatsApp Qowamah',
        description: 'Kontak pengurus putra - Ahli keluarga laki-laki',
        href: 'https://wa.me/+6285710123686',
        icon: FaWhatsapp,
      },
      {
        label: 'WhatsApp Ummahat',
        description: 'Kontak pengurus putri - Ahli keluarga perempuan',
        href: 'https://wa.me/+628119118212',
        icon: FaWhatsapp,
      },
    ],
  },
  {
    category: 'Website',
    description: 'Kunjungi website resmi Kuttab Al-Fatih',
    icon: FaGlobe,
    color: 'orange',
    links: [
      {
        label: 'Kuttab Al-Fatih',
        description: 'Website resmi Kuttab Al-Fatih pusat',
        href: 'https://kuttabalfatih.com/',
        icon: FaBookOpen,
      },
      {
        label: 'Kuttab Al-Fatih Bogor',
        description: 'Informasi khusus cabang Bogor',
        href: 'https://sites.google.com/view/kafbogor',
        icon: FaGlobe,
      },
    ],
  },
];

const LinksPage = () => {
  const cardBg = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.600', 'gray.300');
  const titleColor = useColorModeValue('gray.800', 'white');
  const eyebrowColor = useColorModeValue('purple.600', 'purple.300');

  return (
    <VStack align="stretch" spacing={{ base: 6, md: 8 }}>
      <VStack align="start" spacing={2}>
        <Text
          fontSize="10px"
          fontWeight={700}
          letterSpacing="0.12em"
          textTransform="uppercase"
          color={eyebrowColor}
        >
          Tautan & Kontak
        </Text>
        <Heading as="h1" size="xl" color={titleColor}>
          Tautan Penting
        </Heading>
        <Text fontSize="sm" color={textColor} maxW="52ch" lineHeight="1.65">
          Akses cepat ke formulir, kontak, media sosial, dan website resmi POSKU
          Al-Fatih Bogor.
        </Text>
      </VStack>

      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={{ base: 4, md: 5 }}>
        {categorizedLinks.map(
          ({ category, description, icon: CategoryIcon, color, links }) => (
            <Box
              key={category}
              bg={cardBg}
              borderRadius="card"
              p={{ base: 4, md: 5 }}
              boxShadow="card"
              transition="box-shadow 180ms ease, transform 180ms ease"
              _hover={{ boxShadow: 'lift', transform: 'translateY(-2px)' }}
            >
              <VStack spacing={4} align="stretch">
                <HStack spacing={3} align="center">
                  <Flex
                    boxSize="40px"
                    align="center"
                    justify="center"
                    borderRadius="full"
                    bg={useColorModeValue(`${color}.50`, `${color}.900`)}
                    color={useColorModeValue(`${color}.600`, `${color}.200`)}
                    flexShrink={0}
                  >
                    <CategoryIcon size={18} />
                  </Flex>
                  <VStack align="start" spacing={0} flex={1} minW={0}>
                    <Heading as="h2" size="md" color={titleColor}>
                      {category}
                    </Heading>
                    <Text fontSize="xs" color={textColor} noOfLines={2}>
                      {description}
                    </Text>
                  </VStack>
                  <Badge
                    colorScheme={color}
                    variant="subtle"
                    borderRadius="full"
                    px={2.5}
                    flexShrink={0}
                  >
                    {links.length}
                  </Badge>
                </HStack>

                <VStack spacing={2} align="stretch">
                  {links.map(
                    ({
                      href,
                      label,
                      description: linkDesc,
                      icon: LinkIcon,
                    }) => {
                      const isExternal = href.startsWith('http');
                      return (
                        <Flex
                          key={href}
                          as="a"
                          href={href}
                          target={isExternal ? '_blank' : undefined}
                          rel={isExternal ? 'noopener noreferrer' : undefined}
                          align="flex-start"
                          gap={3}
                          minH="56px"
                          p={3}
                          borderRadius="xl"
                          bg={useColorModeValue('gray.50', 'whiteAlpha.100')}
                          transition="background-color 160ms ease, box-shadow 160ms ease"
                          _hover={{
                            bg: useColorModeValue('gray.100', 'whiteAlpha.200'),
                            boxShadow: 'soft',
                          }}
                        >
                          <Flex
                            boxSize="32px"
                            align="center"
                            justify="center"
                            borderRadius="lg"
                            bg={useColorModeValue(
                              `${color}.50`,
                              `${color}.900`
                            )}
                            color={useColorModeValue(
                              `${color}.600`,
                              `${color}.200`
                            )}
                            flexShrink={0}
                            mt={0.5}
                          >
                            <LinkIcon size={14} />
                          </Flex>
                          <Box flex={1} minW={0}>
                            <Text
                              fontSize="sm"
                              fontWeight={600}
                              color={titleColor}
                              lineHeight="short"
                              noOfLines={2}
                            >
                              {label}
                            </Text>
                            <Text
                              fontSize="xs"
                              color={textColor}
                              mt={0.5}
                              lineHeight="short"
                              noOfLines={2}
                            >
                              {linkDesc}
                            </Text>
                          </Box>
                          <Icon
                            as={FaExternalLinkAlt}
                            boxSize={3}
                            color="gray.400"
                            mt={1.5}
                            flexShrink={0}
                          />
                        </Flex>
                      );
                    }
                  )}
                </VStack>
              </VStack>
            </Box>
          )
        )}
      </SimpleGrid>
    </VStack>
  );
};

export default LinksPage;
