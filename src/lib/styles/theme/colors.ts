/**
 * Palet POSKU: oranye dari logo POSKU + cokelat dari materi cetak Kuttab
 * Al-Fatih (kalender), dengan abu-abu hangat netral (bukan krem).
 *
 * - brand.400  #EE8A2A  oranye logo — isi tombol utama (teks gelap di atasnya)
 * - brand.600  #A9500B  teks/tautan oranye di latar terang (>= 4.5:1)
 * - bark.500   #5B3A2E  cokelat kalender — satu-satunya pita brand
 * - bark.700   #3A2A23  tinta (teks utama)
 */
export const colors: Record<string, Record<string, string>> = {
  brand: {
    50: '#FFF4E8',
    100: '#FFE2C2',
    200: '#FCC98F',
    300: '#F6AC5C',
    400: '#EE8A2A',
    500: '#D9731A',
    600: '#A9500B',
    700: '#8A4209',
    800: '#6B3107',
    900: '#4A2206',
  },
  bark: {
    50: '#F7F1EE',
    100: '#EADDD6',
    200: '#D3BCB0',
    300: '#B08E7E',
    400: '#86604F',
    500: '#5B3A2E',
    600: '#4A2F25',
    700: '#3A2A23',
    800: '#2E211C',
    900: '#1F1612',
  },
  // Abu-abu hangat netral: menggantikan abu-abu Chakra agar teks & panel
  // menyatu dengan cokelat/oranye.
  gray: {
    50: '#FAFAF9',
    100: '#F5F5F4',
    200: '#E7E5E4',
    300: '#D6D3D1',
    400: '#A8A29E',
    500: '#736B66',
    600: '#57534E',
    700: '#44403C',
    800: '#292524',
    900: '#1C1917',
  },
};

/** Warna semantik (pakai lewat token, bukan heks langsung). */
export const semanticTokens = {
  colors: {
    ink: { default: 'bark.700', _dark: 'gray.100' },
    muted: { default: 'gray.500', _dark: 'gray.400' },
    accentText: { default: 'brand.600', _dark: 'brand.300' },
    surface: { default: 'white', _dark: 'gray.800' },
    canvas: { default: 'gray.100', _dark: 'gray.900' },
  },
};
