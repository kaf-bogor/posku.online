import type { StyleFunctionProps } from '@chakra-ui/react';
import { extendTheme } from '@chakra-ui/react';

import { colors, semanticTokens } from './colors';
import { components } from './components';
import { config } from './config';
import { fonts } from './fonts';

const customTheme = extendTheme({
  fonts,
  colors,
  semanticTokens,
  config,
  components,
  radii: {
    card: '20px',
    panel: '24px',
  },
  shadows: {
    card: '0 4px 20px rgba(58, 42, 35, 0.06)',
    soft: '0 2px 10px rgba(58, 42, 35, 0.05)',
    lift: '0 10px 30px rgba(58, 42, 35, 0.10)',
  },
  styles: {
    global: (props: StyleFunctionProps) => ({
      'html, body': {
        bg: props.colorMode === 'light' ? 'gray.200' : 'gray.900',
        color: props.colorMode === 'light' ? 'bark.700' : 'gray.50',
        WebkitFontSmoothing: 'antialiased',
        textRendering: 'optimizeLegibility',
      },
      body: {
        minHeight: '100dvh',
        overscrollBehaviorY: 'contain',
      },
      '::selection': {
        bg: 'brand.200',
        color: 'gray.900',
      },
      'h1, h2, h3, h4, h5, h6': {
        letterSpacing: '-0.025em',
      },
      ':focus-visible': {
        outline: '3px solid',
        outlineColor: 'brand.500',
        outlineOffset: '2px',
      },
    }),
  },
});

export default customTheme;
