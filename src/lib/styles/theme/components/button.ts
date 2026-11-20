import type { ComponentStyleConfig } from '@chakra-ui/react';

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
      outlineColor: 'purple.400',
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
};
