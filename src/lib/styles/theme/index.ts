import type { StyleFunctionProps } from '@chakra-ui/react';
import { extendTheme } from '@chakra-ui/react';

import { colors } from './colors';
import { components } from './components';
import { config } from './config';
import { fonts } from './fonts';

const customTheme = extendTheme({
  fonts,
  colors,
  config,
  components,
  radii: {
    card: '20px',
    panel: '24px',
  },
  shadows: {
    card: '0 4px 20px rgba(15, 23, 42, 0.06)',
    soft: '0 2px 10px rgba(15, 23, 42, 0.05)',
    lift: '0 10px 30px rgba(15, 23, 42, 0.10)',
  },
  styles: {
    global: (props: StyleFunctionProps) => ({
      'html, body': {
        bg: props.colorMode === 'light' ? 'gray.200' : 'gray.900',
        color: props.colorMode === 'light' ? 'gray.900' : 'gray.50',
        WebkitFontSmoothing: 'antialiased',
        textRendering: 'optimizeLegibility',
      },
      body: {
        minHeight: '100dvh',
        overscrollBehaviorY: 'contain',
      },
      '::selection': {
        bg: 'purple.200',
        color: 'gray.900',
      },
      'h1, h2, h3, h4, h5, h6': {
        letterSpacing: '-0.025em',
      },
      ':focus-visible': {
        outline: '3px solid',
        outlineColor: 'purple.400',
        outlineOffset: '2px',
      },
    }),
  },
});

export default customTheme;
