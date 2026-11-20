import { theme } from '@chakra-ui/react';

/**
 * Aliases used by the redesigned components. They point back to Chakra's
 * original palette so the app keeps its familiar purple / teal / gray look.
 */
const { gray, purple, teal } = theme.colors;

export const colors: Record<string, Record<string, string>> = {
  brand: {
    ...purple,
    // Text should stay neutral gray, not dark purple.
    800: gray[800],
    900: gray[900],
  },
  sage: teal,
  // Surface / border aliases.
  sand: {
    50: gray[50],
    100: gray[100],
    200: gray[100],
    300: gray[200],
    400: gray[300],
    500: gray[400],
    600: gray[500],
    700: gray[600],
    800: gray[700],
    900: gray[800],
  },
  // Page canvas aliases.
  cream: {
    50: '#FFFFFF',
    100: gray[50],
    200: gray[100],
    300: gray[100],
    400: gray[200],
    500: gray[300],
    600: gray[400],
    700: gray[500],
    800: gray[600],
    900: gray[700],
  },
};
