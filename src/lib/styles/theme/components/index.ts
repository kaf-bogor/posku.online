import type { ComponentStyleConfig } from '@chakra-ui/react';

import { Button } from './button';

const FOCUS_RING = '0 0 0 1px #D9731A';
const FOCUS_BORDER = 'brand.500';

const Heading: ComponentStyleConfig = {
  baseStyle: {
    fontFamily: 'heading',
    fontWeight: 600,
    letterSpacing: '-0.025em',
  },
};

const Badge: ComponentStyleConfig = {
  baseStyle: {
    borderRadius: 'full',
    fontWeight: 600,
    textTransform: 'none',
    px: 2.5,
  },
};

const Input: ComponentStyleConfig = {
  baseStyle: {
    field: {
      borderRadius: 'xl',
      minH: '44px',
      _focusVisible: {
        borderColor: FOCUS_BORDER,
        boxShadow: FOCUS_RING,
      },
    },
  },
};

const Select: ComponentStyleConfig = {
  baseStyle: {
    field: {
      borderRadius: 'xl',
      minH: '44px',
      _focusVisible: {
        borderColor: FOCUS_BORDER,
        boxShadow: FOCUS_RING,
      },
    },
  },
};

const Textarea: ComponentStyleConfig = {
  baseStyle: {
    borderRadius: 'xl',
    _focusVisible: {
      borderColor: FOCUS_BORDER,
      boxShadow: FOCUS_RING,
    },
  },
};

// Tab soft-rounded: Chakra tidak punya warna mode gelap untuk tab terpilih.
const Tabs: ComponentStyleConfig = {
  variants: {
    'soft-rounded': {
      tab: {
        _selected: {
          bg: 'brand.100',
          color: 'brand.700',
          _dark: { bg: 'whiteAlpha.200', color: 'brand.200' },
        },
      },
    },
  },
};

export const components = {
  Tabs,
  Button,
  Heading,
  Badge,
  Input,
  Select,
  Textarea,
};
