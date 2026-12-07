import type { Metadata } from 'next';

import { pageMetadata, plainText } from '~/lib/seo';
import { getEvent } from '~/lib/services/contentService';

type Props = {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const event = await getEvent(id);

  if (!event) {
    return pageMetadata({ title: 'Acara tidak ditemukan', noIndex: true });
  }

  return pageMetadata({
    title: event.title,
    description: plainText(event.summary) || undefined,
    path: `/events/${event.slug || id}`,
    image: event.imageUrls?.[0],
    imageAlt: event.title,
  });
}

export default function EventDetailLayout({ children }: Props) {
  return children;
}
