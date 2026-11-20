import type { ComponentStyleConfig } from '@chakra-ui/react';

import { Button } from './button';

const FOCUS_RING = '0 0 0 1px #9F7AEA';
const FOCUS_BORDER = 'purple.400';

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

export const components = {
  Button,
  Heading,
  Badge,
  Input,
  Select,
  Textarea,
};
