'use client';

import {
  Box,
  Button,
  DarkMode,
  Flex,
  Heading,
  Image,
  Link,
  Text,
} from '@chakra-ui/react';
import NextLink from 'next/link';
import type { ReactNode } from 'react';

import { openChat } from '~/app/components/DataChatBox';
import { storageUrl } from '~/lib/context/baseUrl';
import { MENU_HREF } from '~/lib/utils/homeLinks';

/** Penutup bergaya tipografi (close-type) + footer gelap (footer-dark). */
export default function HomeClose({ online }: { online?: ReactNode }) {
  return (
    <>
      <Flex
        as="section"
        aria-labelledby="tanya-title"
        direction="column"
        minH="100svh"
        pt={10}
        pb="calc(104px + env(safe-area-inset-bottom))"
      >
        <Heading
          as="h2"
          id="tanya-title"
          fontSize={{ base: '44px', md: '56px' }}
          lineHeight="1.02"
          letterSpacing="-0.035em"
          fontWeight={400}
          maxW="12ch"
        >
          Ada yang ingin ditanyakan? Tanya POSKU.
        </Heading>
        <Text mt={4} fontSize="17px" color="muted" maxW="36ch" lineHeight="1.5">
          Jawaban dari modul Kuttab, kalender kegiatan, dan isi situs ini.
        </Text>
        <Image
          src="/images/home/gedung-kuttab.jpg"
          alt="Gedung Kuttab Al-Fatih Bogor"
          mt={6}
          w="100%"
          sx={{ aspectRatio: '16 / 9' }}
          objectFit="cover"
          objectPosition="60% 40%"
          borderRadius="card"
        />
        <Button
          mt={6}
          colorScheme="brand"
          size="lg"
          h="56px"
          fontSize="md"
          w={{ base: '100%', sm: 'auto' }}
          alignSelf={{ base: 'stretch', sm: 'flex-start' }}
          onClick={openChat}
        >
          Tanya POSKU
        </Button>
      </Flex>

      {/* Footer gelap selebar kolom (melewati padding main di kedua sisi). */}
      <Box
        as="footer"
        mx={{ base: -4, sm: -5, md: -6 }}
        mb={{ base: '-96px', md: '-88px' }}
        px={{ base: 4, sm: 5, md: 6 }}
        pt={10}
        pb={{ base: '136px', md: '128px' }}
        bg="bark.700"
        color="gray.100"
      >
        <Flex align="center" gap={3}>
          <Image
            src={`${storageUrl}/logo_posku.png`}
            alt=""
            boxSize="44px"
            borderRadius="full"
            bg="white"
            p={0.5}
          />
          <Box>
            <Text fontFamily="heading" fontSize="20px" lineHeight="1.2">
              POSKU Al-Fatih Bogor
            </Text>
            <Text fontSize="sm" color="gray.300">
              Persatuan Orang tua Santri Kuttab Al-Fatih
            </Text>
          </Box>
        </Flex>

        <Flex mt={8} gap={10} wrap="wrap">
          <Box>
            <Text fontSize="sm" color="gray.400" mb={1}>
              POSKU
            </Text>
            {[
              ['Tentang POSKU', MENU_HREF.tentang],
              ['Pengurus', MENU_HREF.pengurus],
              ['Kalender POSKU', MENU_HREF.kalender],
              ['Tautan penting', '/links'],
            ].map(([label, href]) => (
              <Link
                key={href}
                as={NextLink}
                href={href}
                display="flex"
                alignItems="center"
                minH="44px"
                color="gray.100"
                _hover={{ color: 'brand.300' }}
              >
                {label}
              </Link>
            ))}
          </Box>
          <Box>
            <Text fontSize="sm" color="gray.400" mb={1}>
              Instagram
            </Text>
            {[
              ['@posku_bogor', 'https://www.instagram.com/posku_bogor/'],
              [
                '@poskukuttabalfatihbogor',
                'https://www.instagram.com/poskukuttabalfatihbogor',
              ],
            ].map(([label, href]) => (
              <Link
                key={href}
                href={href}
                isExternal
                display="flex"
                alignItems="center"
                minH="44px"
                color="gray.100"
                _hover={{ color: 'brand.300' }}
              >
                {label}
              </Link>
            ))}
          </Box>
        </Flex>

        {online ? (
          <Box mt={8}>
            <DarkMode>{online}</DarkMode>
          </Box>
        ) : null}

        <Text mt={8} fontSize="xs" color="gray.400">
          Foto: dokumentasi Kuttab Al-Fatih Bogor (Kalender 2027).
        </Text>
      </Box>
    </>
  );
}
