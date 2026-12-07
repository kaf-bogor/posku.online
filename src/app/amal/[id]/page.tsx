import type { Metadata } from 'next';
import { unstable_cache } from 'next/cache';
import { notFound } from 'next/navigation';

import { pageMetadata, plainText } from '~/lib/seo';
import type { DonationPage } from '~/lib/types/donation';
import { generateSlug } from '~/lib/utils/slug';

import DonationDetailClient from './DonationDetailClient';

async function fetchDonation(slugOrId: string): Promise<DonationPage | null> {
  try {
    const base =
      process.env.NEXT_PUBLIC_D1_API_URL ||
      'https://posku-d1.kubido.workers.dev';
    const res = await fetch(
      `${base}/api/donations/${encodeURIComponent(slugOrId)}`,
      {
        headers: { Accept: 'application/json' },
        next: { revalidate: 60 },
      }
    );
    if (!res.ok) return null;
    return (await res.json()) as DonationPage;
  } catch {
    // ignore fetch errors — notFound() called below
  }
  return null;
}

const getCachedDonation = (slugOrId: string) =>
  unstable_cache(() => fetchDonation(slugOrId), [`donation-${slugOrId}`], {
    revalidate: 300,
    tags: ['donations'],
  })();

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const campaign = await getCachedDonation(params.id);

  if (!campaign) {
    return pageMetadata({ title: 'Amal tidak ditemukan', noIndex: true });
  }

  const raised = (campaign.donors || []).reduce((sum, d) => sum + d.value, 0);
  const percent = campaign.target
    ? Math.min(100, Math.round((raised / campaign.target) * 100))
    : 0;

  const canonicalSlug =
    campaign.slug || generateSlug(campaign.title) || params.id;

  return pageMetadata({
    title: campaign.title,
    description:
      plainText(campaign.summary) ||
      `Bantu wujudkan ${campaign.title}. ${percent}% tercapai dari target.`,
    path: `/amal/${canonicalSlug}`,
    image: campaign.imageUrls?.[0],
    imageAlt: campaign.title,
  });
}

export default async function DonationDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const campaign = await getCachedDonation(params.id);

  if (!campaign) {
    notFound();
  }

  return <DonationDetailClient campaign={campaign} />;
}
