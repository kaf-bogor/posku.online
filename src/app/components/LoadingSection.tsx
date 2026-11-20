import { Center, Spinner, Text, VStack } from '@chakra-ui/react';

export default function LoadingSection({
  resourceName = 'data',
}: {
  resourceName?: string;
}) {
  return (
    <Center py={10}>
      <VStack spacing={3}>
        <Spinner size="lg" color="purple.500" thickness="3px" />
        <Text color="purple.500" fontSize="sm" fontWeight={500}>
          Memuat {resourceName}...
        </Text>
      </VStack>
    </Center>
  );
}
