import type { DeepPartial, Theme } from '@chakra-ui/react';
import {
  Red_Hat_Display as FontHeading,
  Red_Hat_Text as FontBody,
} from 'next/font/google';

// Pasangan huruf hasil deal taste-skill (red-hat): tenang & mudah didekati,
// cocok untuk sekolah. Judul berat 400 dengan tracking rapat.
export const fontBody = FontBody({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-body',
});

export const fontHeading = FontHeading({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-heading',
});

export const fonts: DeepPartial<Theme['fonts']> = {
  heading: `${fontHeading.style.fontFamily}, system-ui, sans-serif`,
  body: `${fontBody.style.fontFamily}, system-ui, sans-serif`,
};
