import type { Metadata } from 'next';

// Satu sumber untuk metadata SEO / Open Graph semua halaman.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://poskubogor.com'
).replace(/\/$/, '');
export const SITE_NAME = 'POSKU Bogor';
export const SITE_DESCRIPTION =
  'Website Persatuan Orangtua Santri Kuttab Al-Fatih Bogor';
export const DEFAULT_OG_IMAGE = '/og-image.png';

type PageMetaInput = {
  title?: string;
  description?: string;
  /** Path halaman (mis. `/news/abc`). Tanpa path, og:url & canonical tidak diisi. */
  path?: string;
  /** URL absolut atau path relatif ke SITE_URL. */
  image?: string | null;
  imageAlt?: string;
  type?: 'website' | 'article';
  publishedTime?: string;
  authors?: string[];
  /** Halaman privat / admin: jangan diindeks. */
  noIndex?: boolean;
};

/** Encode karakter seperti spasi; aman untuk URL yang sudah ter-encode. */
const safeEncode = (url: string) => {
  try {
    return encodeURI(decodeURI(url));
  } catch {
    return url.replace(/ /g, '%20');
  }
};

const toAbsolute = (url: string) =>
  safeEncode(
    /^https?:\/\//i.test(url)
      ? url
      : `${SITE_URL}${url.startsWith('/') ? '' : '/'}${url}`
  );

/** Buang tag HTML & spasi berlebih, potong ke `max` karakter. */
export const plainText = (html: string | null | undefined, max = 160) => {
  const text = (html ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
};

/**
 * Bangun Metadata lengkap. openGraph & twitter selalu diisi penuh karena
 * Next mengganti (bukan menggabung) objek openGraph milik layout induk.
 */
export function pageMetadata({
  title,
  description = SITE_DESCRIPTION,
  path,
  image,
  imageAlt,
  type = 'website',
  publishedTime,
  authors,
  noIndex,
}: PageMetaInput = {}): Metadata {
  const ogTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
  const url = path ? toAbsolute(path) : undefined;
  const hasCustomImage = Boolean(image);
  const imageUrl = toAbsolute(image || DEFAULT_OG_IMAGE);
  const ogImage = hasCustomImage
    ? { url: imageUrl, alt: imageAlt ?? title ?? SITE_NAME }
    : { url: imageUrl, width: 1200, height: 630, alt: SITE_NAME };

  return {
    ...(title ? { title } : {}),
    description,
    ...(url ? { alternates: { canonical: url } } : {}),
    openGraph: {
      type,
      siteName: SITE_NAME,
      locale: 'id_ID',
      title: ogTitle,
      description,
      ...(url ? { url } : {}),
      images: [ogImage],
      ...(type === 'article' && publishedTime ? { publishedTime } : {}),
      ...(type === 'article' && authors?.length ? { authors } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description,
      images: [imageUrl],
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}
