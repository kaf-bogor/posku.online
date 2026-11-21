import type { DeepPartial, Theme } from '@chakra-ui/react';
import {
  Figtree as FontBody,
  Newsreader as FontHeading,
} from 'next/font/google';

export const fontBody = FontBody({
  subsets: ['latin'],
  variable: '--font-body',
});

export const fontHeading = FontHeading({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-heading',
});

export const fonts: DeepPartial<Theme['fonts']> = {
  heading: `${fontHeading.style.fontFamily}, Georgia, serif`,
  body: `${fontBody.style.fontFamily}, ui-sans-serif, system-ui, sans-serif`,
};
