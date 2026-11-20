import { Box, SimpleGrid, Image, Text, Link } from '@chakra-ui/react';

import ContentWrapper from '~/app/components/ContentWrapper';
import { listNewsletters } from '~/lib/services/contentService';
import { sortNewslettersByDateDesc } from '~/lib/utils/adminNewsletter';
import { resolveStorageUrl } from '~/lib/utils/newsletter';

export const dynamic = 'force-dynamic';

type NewsletterItem = {
  id?: string;
  order: number;
  title: string;
  image_url: string;
  document_url: string | null;
};

async function getNewsletters(): Promise<NewsletterItem[]> {
  try {
    return (await listNewsletters()) as NewsletterItem[];
  } catch {
    return [];
  }
}

export default async function Page() {
  const newsletters = await getNewsletters();

  if (newsletters.length === 0) {
    return (
      <ContentWrapper>
        <Text textAlign="center" color="gray.500" py={12}>
          Belum ada newsletter.
        </Text>
      </ContentWrapper>
    );
  }

  return (
    <ContentWrapper>
      <SimpleGrid columns={[1, 1, 3]} spacing={6}>
        {sortNewslettersByDateDesc(newsletters).map((item) => (
          <Box
            key={item.id ?? `${item.order}-${item.title}`}
            borderWidth={1}
            borderRadius="lg"
            overflow="hidden"
          >
            <Image
              src={resolveStorageUrl(item.image_url)}
              alt={item.title}
              objectFit="contain"
              boxSize="100%"
              height={['400px', '400px', '300px']}
            />
            <Box p={4}>
              <Text fontWeight="bold" fontSize="xl" mb={2}>
                {item.title}
              </Text>
              {item.document_url ? (
                <Link
                  href={resolveStorageUrl(item.document_url)}
                  isExternal
                  color="brand.600"
                >
                  Lihat dokumen
                </Link>
              ) : (
                'Tidak terbit'
              )}
            </Box>
          </Box>
        ))}
      </SimpleGrid>
    </ContentWrapper>
  );
}
