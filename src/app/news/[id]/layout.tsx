import type { Metadata } from 'next';

import { pageMetadata, plainText } from '~/lib/seo';
import { getNews } from '~/lib/services/contentService';

type Props = {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const news = await getNews(id);

  if (!news) {
    return pageMetadata({ title: 'Berita tidak ditemukan', noIndex: true });
  }

  return pageMetadata({
    title: news.title,
    description: plainText(news.summary) || undefined,
    path: `/news/${news.slug || id}`,
    image: news.imageUrls?.[0],
    imageAlt: news.title,
    type: 'article',
    publishedTime: news.publishDate,
    authors: news.author ? [news.author] : undefined,
  });
}

export default function NewsDetailLayout({ children }: Props) {
  return children;
}
