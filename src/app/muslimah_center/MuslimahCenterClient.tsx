'use client';

import {
  Box,
  Button,
  Flex,
  HStack,
  Heading,
  Icon,
  Image,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalHeader,
  ModalOverlay,
  SimpleGrid,
  Text,
  VStack,
  useColorModeValue,
} from '@chakra-ui/react';
import { useCallback, useContext, useEffect, useState } from 'react';
import type { IconType } from 'react-icons';
import {
  FaBookOpen,
  FaDumbbell,
  FaHeartbeat,
  FaPalette,
  FaStar,
  FaWhatsapp,
} from 'react-icons/fa';

import ContentWrapper from '~/app/components/ContentWrapper';
import { MaskedName, NamePrivacyProvider } from '~/lib/components/NamePrivacy';
import { AppContext, siteConfig } from '~/lib/context/app';
import { useHistoryOverlay } from '~/lib/context/backNavigation';
import { storageUrl } from '~/lib/context/baseUrl';

export type Sentra = {
  title: string;
  linkTitle?: string;
  link?: string;
  description: string;
};

type SentraMeta = { icon: IconType; color: string };

const SENTRA_META: { match: string; meta: SentraMeta }[] = [
  { match: 'bugar', meta: { icon: FaDumbbell, color: 'teal' } },
  { match: 'kreatif', meta: { icon: FaPalette, color: 'brand' } },
  { match: 'literasi', meta: { icon: FaBookOpen, color: 'blue' } },
  { match: 'sehat', meta: { icon: FaHeartbeat, color: 'pink' } },
];

const FALLBACK_META: SentraMeta = { icon: FaStar, color: 'gray' };

function metaFor(title: string): SentraMeta {
  const lower = title.toLowerCase();
  return (
    SENTRA_META.find((item) => lower.includes(item.match))?.meta ??
    FALLBACK_META
  );
}

function isRealName(linkTitle?: string): boolean {
  return Boolean(linkTitle) && linkTitle!.toLowerCase() !== 'contact';
}

function contactLabel(linkTitle?: string): string {
  return isRealName(linkTitle)
    ? `Hubungi ${linkTitle}`
    : 'Hubungi via WhatsApp';
}

const SentraCard = ({
  sentra,
  onOpen,
}: {
  sentra: Sentra;
  onOpen: () => void;
}) => {
  const { icon, color } = metaFor(sentra.title);
  const cardBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const titleColor = useColorModeValue('gray.800', 'white');
  const muted = useColorModeValue('gray.600', 'gray.400');
  const iconBg = useColorModeValue(`${color}.50`, `${color}.900`);
  const iconFg = useColorModeValue(`${color}.500`, `${color}.300`);

  return (
    <Box
      bg={cardBg}
      border="1px solid"
      borderColor={borderColor}
      borderRadius="xl"
      boxShadow="md"
      p={5}
      display="flex"
      flexDirection="column"
      transition="transform 0.2s ease, box-shadow 0.2s ease"
      _hover={{ transform: 'translateY(-4px)', boxShadow: 'xl' }}
    >
      <HStack spacing={3} mb={3} align="center">
        <Flex
          boxSize="44px"
          borderRadius="full"
          bg={iconBg}
          color={iconFg}
          align="center"
          justify="center"
          flexShrink={0}
        >
          <Icon as={icon} boxSize={5} />
        </Flex>
        <Heading size="md" color={titleColor} noOfLines={1}>
          {sentra.title}
        </Heading>
      </HStack>

      <Text
        noOfLines={3}
        color={muted}
        fontSize="sm"
        lineHeight="tall"
        flex={1}
      >
        {sentra.description}
      </Text>

      {isRealName(sentra.linkTitle) && (
        <Text fontSize="xs" color={muted} mt={2}>
          CP: <MaskedName value={sentra.linkTitle!} />
        </Text>
      )}

      <Button
        size="sm"
        variant="outline"
        colorScheme="teal"
        borderRadius="lg"
        w="full"
        mt={4}
        onClick={onOpen}
      >
        Selengkapnya
      </Button>
    </Box>
  );
};

const MuslimahCenterClient = ({
  sentras,
  canView,
}: {
  sentras: Sentra[];
  canView: boolean;
}) => {
  const { image, title, subtitle, setImage, setTitle, setSubtitle } =
    useContext(AppContext);
  const [selected, setSelected] = useState<Sentra | null>(null);

  const logoUrl = useColorModeValue(
    `${storageUrl}/mc_light.png`,
    `${storageUrl}/mc_dark.png`
  );

  const heroBg = useColorModeValue(
    'linear(to-br, teal.500, teal.600)',
    'linear(to-br, teal.800, teal.900)'
  );
  const cardBg = useColorModeValue('white', 'gray.700');
  const titleColor = useColorModeValue('gray.800', 'white');
  const muted = useColorModeValue('gray.600', 'gray.400');

  const selectedMeta = selected ? metaFor(selected.title) : FALLBACK_META;
  const modalIconBg = useColorModeValue(
    `${selectedMeta.color}.50`,
    `${selectedMeta.color}.900`
  );
  const modalIconFg = useColorModeValue(
    `${selectedMeta.color}.500`,
    `${selectedMeta.color}.300`
  );

  const login = useCallback(() => {
    const target = window.location.pathname + window.location.search;
    window.location.assign(
      `/api/auth/google?next=${encodeURIComponent(target)}`
    );
  }, []);

  useEffect(() => {
    setTitle('Muslimah Center');
    setImage(logoUrl);
    setSubtitle(
      'Muslimah Center memberdayakan muslimah melalui program edukatif, sosial, dan kesehatan.'
    );
    return () => {
      setImage(siteConfig.image);
      setTitle(siteConfig.title);
      setSubtitle(siteConfig.subtitle);
    };
  }, [image, logoUrl, title, subtitle, setImage, setTitle, setSubtitle]);

  const closeDetailModal = useHistoryOverlay(Boolean(selected), (open) => {
    if (!open) setSelected(null);
  });

  return (
    <NamePrivacyProvider canView={canView} onLogin={login}>
      <ContentWrapper withBg={false} withPadding={false}>
        <VStack spacing={6} align="stretch" w="full">
          {/* Hero */}
          <Box
            bgGradient={heroBg}
            borderRadius="xl"
            p={{ base: 5, md: 6 }}
            color="white"
            position="relative"
            overflow="hidden"
            boxShadow="lg"
          >
            <HStack spacing={4} align="center" position="relative" zIndex={1}>
              <Image
                src={logoUrl}
                alt="Muslimah Center"
                boxSize={{ base: '56px', md: '72px' }}
                borderRadius="full"
                bg="whiteAlpha.300"
                p={1}
                flexShrink={0}
              />
              <VStack align="start" spacing={0} minW={0}>
                <Heading size={{ base: 'md', md: 'lg' }} color="white">
                  Muslimah Center
                </Heading>
                <Text
                  fontSize={{ base: 'sm', md: 'md' }}
                  color="whiteAlpha.800"
                  noOfLines={2}
                >
                  Memberdayakan muslimah melalui program edukatif, sosial, dan
                  kesehatan.
                </Text>
              </VStack>
            </HStack>
            <Text mt={4} fontSize="xs" color="whiteAlpha.800">
              {sentras.length} sentra · hubungi contact person tiap sentra
            </Text>
            <Box
              position="absolute"
              top="-30px"
              right="-30px"
              boxSize="120px"
              borderRadius="full"
              bg="whiteAlpha.200"
            />
          </Box>

          {/* Sentra grid */}
          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} w="full">
            {sentras.map((sentra) => (
              <SentraCard
                key={sentra.title}
                sentra={sentra}
                onOpen={() => setSelected(sentra)}
              />
            ))}
          </SimpleGrid>
        </VStack>

        {/* Detail modal */}
        <Modal
          isOpen={Boolean(selected)}
          onClose={closeDetailModal}
          isCentered
          size="lg"
          scrollBehavior="inside"
        >
          <ModalOverlay />
          <ModalContent bg={cardBg}>
            <ModalHeader pb={2}>
              <HStack spacing={3} align="center">
                <Flex
                  boxSize="36px"
                  borderRadius="full"
                  bg={modalIconBg}
                  color={modalIconFg}
                  align="center"
                  justify="center"
                  flexShrink={0}
                >
                  <Icon as={selectedMeta.icon} boxSize={4} />
                </Flex>
                <Text fontSize="lg" fontWeight="bold" color={titleColor}>
                  {selected?.title}
                </Text>
              </HStack>
            </ModalHeader>
            <ModalCloseButton />
            <ModalBody pb={6}>
              <Text fontSize="sm" color={muted} lineHeight="tall">
                {selected?.description}
              </Text>
              {selected?.link &&
                (!canView && isRealName(selected.linkTitle) ? (
                  <Button
                    onClick={login}
                    mt={6}
                    w="full"
                    colorScheme="teal"
                    borderRadius="lg"
                    leftIcon={<FaWhatsapp />}
                  >
                    Login untuk melihat kontak
                  </Button>
                ) : (
                  <Button
                    as="a"
                    href={selected.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    mt={6}
                    w="full"
                    colorScheme="teal"
                    borderRadius="lg"
                    leftIcon={<FaWhatsapp />}
                  >
                    {contactLabel(selected.linkTitle)}
                  </Button>
                ))}
            </ModalBody>
          </ModalContent>
        </Modal>
      </ContentWrapper>
    </NamePrivacyProvider>
  );
};

export default MuslimahCenterClient;
