import type { Metadata } from 'next';

import { pageMetadata } from '~/lib/seo';
import { getEvent } from '~/lib/services/contentService';

type Props = {
  children: React.ReactNode;
  params: Promise<{ eventId: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { eventId } = await params;
  const event = await getEvent(eventId);
  const title = event ? `Kehadiran: ${event.title}` : 'Kehadiran Acara';

  return pageMetadata({
    title,
    description: event
      ? `Daftar hadir acara ${event.title} — POSKU Kuttab Al-Fatih Bogor.`
      : 'Daftar hadir acara POSKU Kuttab Al-Fatih Bogor.',
    path: `/kehadiran/${eventId}`,
    image: event?.imageUrls?.[0],
    noIndex: true,
  });
}

export default function KehadiranEventLayout({ children }: Props) {
  return children;
}
