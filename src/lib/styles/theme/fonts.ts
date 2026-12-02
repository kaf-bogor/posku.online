import type { DeepPartial, Theme } from '@chakra-ui/react';

// Satu font standar (system font stack) untuk seluruh situs.
const STANDARD_FONT_STACK =
  'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

export const fonts: DeepPartial<Theme['fonts']> = {
  heading: STANDARD_FONT_STACK,
  body: STANDARD_FONT_STACK,
};
