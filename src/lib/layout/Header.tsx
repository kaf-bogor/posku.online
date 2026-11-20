import {
  Box,
  Flex,
  HStack,
  IconButton,
  Image,
  Link,
  Text,
  VStack,
  useColorMode,
  useColorModeValue,
} from '@chakra-ui/react';
import { RiMoonFill, RiSunLine } from 'react-icons/ri';

import AccountMenu from '~/lib/components/AccountMenu';
import PushBell from '~/lib/components/PushBell';
import ShareButton from '~/lib/components/ShareButton';

const Header = ({
  image,
  title,
  subtitle,
}: {
  image: string;
  title: string;
  subtitle: string;
}) => {
  const { colorMode, toggleColorMode } = useColorMode();
  const shellBg = useColorModeValue(
    'rgba(255, 255, 255, 0.96)',
    'rgba(26, 32, 44, 0.96)'
  );
  const muted = useColorModeValue('gray.600', 'gray.400');
  const iconColor = useColorModeValue('purple.700', 'purple.200');
  const logoBorder = useColorModeValue('white', 'gray.700');

  return (
    <Flex
      as="header"
      position="fixed"
      top={0}
      left="50%"
      transform="translateX(-50%)"
      w="full"
      maxWidth="640px"
      zIndex={1000}
      align="center"
      justify="space-between"
      gap={{ base: 2, md: 3 }}
      px={{ base: 3.5, sm: 5, md: 6 }}
      pt="env(safe-area-inset-top)"
      minH={{ base: '64px', md: '72px' }}
      bg={shellBg}
      boxShadow="0 2px 16px rgba(15, 23, 42, 0.06)"
      style={{ backdropFilter: 'blur(18px) saturate(160%)' }}
    >
      <HStack spacing={2.5} minW={0} flex={1}>
        <Link href="/" aria-label="Beranda POSKU" flexShrink={0}>
          <Image
            boxSize={{ base: '36px', md: '40px' }}
            src={image}
            alt="Logo POSKU"
            objectFit="contain"
            borderRadius="full"
            bg="white"
            border="1px solid"
            borderColor={logoBorder}
            p={0.5}
          />
        </Link>
        <VStack align="start" spacing={0} minW={0} flex={1}>
          <Text
            fontFamily="heading"
            fontWeight={600}
            fontSize={{ base: 'sm', md: 'lg' }}
            lineHeight="short"
            color="gray.800"
            _dark={{ color: 'white' }}
            noOfLines={1}
          >
            {title}
          </Text>
          <Text
            fontSize={{ base: '10px', md: 'xs' }}
            color={muted}
            lineHeight="short"
            noOfLines={1}
          >
            {subtitle}
          </Text>
        </VStack>
      </HStack>

      <HStack spacing={0.5} flexShrink={0}>
        <Box display={{ base: 'none', md: 'flex' }}>
          <ShareButton />
        </Box>
        <IconButton
          aria-label="Ganti tema"
          icon={colorMode === 'light' ? <RiMoonFill /> : <RiSunLine />}
          onClick={toggleColorMode}
          size="sm"
          variant="ghost"
          color={iconColor}
          display={{ base: 'none', md: 'inline-flex' }}
          _hover={{ bg: 'purple.50' }}
        />
        <Box display={{ base: 'none', md: 'flex' }}>
          <PushBell />
        </Box>
        <AccountMenu />
      </HStack>
    </Flex>
  );
};

export default Header;
