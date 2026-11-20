import type {
  ComponentStyleConfig,
  StyleFunctionProps,
} from '@chakra-ui/react';

export const Button: ComponentStyleConfig = {
  baseStyle: {
    borderRadius: 'full',
    fontWeight: 600,
    minH: '44px',
    px: 5,
    transition:
      'background-color 160ms ease, border-color 160ms ease, transform 160ms ease',
    _focusVisible: {
      outline: '3px solid',
      outlineColor: 'brand.500',
      outlineOffset: '2px',
    },
    _active: {
      transform: 'scale(0.98)',
    },
  },
  sizes: {
    sm: {
      h: '36px',
      minH: '36px',
      px: 4,
      fontSize: 'sm',
    },
    md: {
      h: '44px',
      minH: '44px',
      px: 5,
      fontSize: 'sm',
    },
  },
  variants: {
    // Oranye logo + teks tinta gelap (putih di atas oranye gagal kontras).
    solid: (props: StyleFunctionProps) => {
      if (props.colorScheme !== 'brand') return {};
      return {
        bg: 'brand.400',
        color: 'bark.700',
        _hover: { bg: 'brand.300', _disabled: { bg: 'brand.400' } },
        _active: { bg: 'brand.500' },
        _dark: {
          bg: 'brand.300',
          color: 'gray.900',
          _hover: { bg: 'brand.200' },
          _active: { bg: 'brand.400' },
        },
      };
    },
  },
};
