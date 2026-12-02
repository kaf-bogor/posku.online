'use client';

import {
  Box,
  Container,
  Heading,
  Text,
  SimpleGrid,
  Card,
  CardBody,
  Stack,
  Badge,
  Button,
  Icon,
  useColorModeValue,
  Alert,
  AlertIcon,
  Spinner,
  Center,
  Flex,
} from '@chakra-ui/react';
import { useRouter } from 'next/navigation';
import { FiClock, FiPlay, FiCheck } from 'react-icons/fi';

import { useQuiz } from '~/lib/context/quizContext';
import useAuth from '~/lib/hooks/useAuth';

const QuizListPage = () => {
  const router = useRouter();
  const { user } = useAuth();
  const { quizzes, loading: quizLoading, hasAttempted, error } = useQuiz();

  const cardBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const mutedText = useColorModeValue('gray.600', 'gray.300');
  const subtleText = useColorModeValue('gray.500', 'gray.400');

  if (quizLoading) {
    return (
      <Container maxW="container.xl" py={8}>
        <Center minH="400px">
          <Spinner size="xl" />
        </Center>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxW="container.xl" py={8}>
        <Alert status="error" borderRadius="md">
          <AlertIcon />
          {error}
        </Alert>
      </Container>
    );
  }

  const handleStartQuiz = (quizId: string) => {
    if (!user) {
      router.push('/quiz/auth');
      return;
    }
    router.push(`/quiz/${quizId}`);
  };

  return (
    <Container maxW="container.xl" py={8}>
      <Stack spacing={6}>
        <Box textAlign="center">
          <Heading size="lg" mb={2}>
            Kuis Tersedia
          </Heading>
          <Text color={mutedText}>
            Pilih kuis untuk menguji pengetahuan Anda. Setiap kuis hanya dapat
            dicoba sekali.
          </Text>
        </Box>

        {quizzes.length === 0 ? (
          <Box textAlign="center" py={12}>
            <Text fontSize="lg" color={subtleText}>
              Belum ada kuis yang tersedia saat ini.
            </Text>
            <Text color={subtleText} mt={2}>
              Silakan kembali nanti untuk kuis baru!
            </Text>
          </Box>
        ) : (
          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
            {quizzes.map((quiz) => {
              const attempted = hasAttempted(quiz.id);

              return (
                <Card
                  key={quiz.id}
                  bg={cardBg}
                  border="1px"
                  borderColor={borderColor}
                  shadow="sm"
                  _hover={{
                    shadow: 'md',
                    transform: 'translateY(-2px)',
                  }}
                  transition="all 0.2s"
                >
                  <CardBody display="flex" flexDirection="column">
                    <Stack spacing={3} flex={1}>
                      <Badge
                        alignSelf="flex-start"
                        colorScheme={
                          // eslint-disable-next-line no-nested-ternary
                          quiz.level === 'Beginner'
                            ? 'green'
                            : quiz.level === 'Intermediate'
                              ? 'yellow'
                              : 'red'
                        }
                      >
                        {quiz.level}
                      </Badge>

                      <Heading size="md" noOfLines={2} lineHeight="short">
                        {quiz.title}
                      </Heading>

                      <Text
                        color={mutedText}
                        fontSize="sm"
                        noOfLines={3}
                        lineHeight="tall"
                      >
                        {quiz.description}
                      </Text>

                      <Flex
                        align="center"
                        gap={4}
                        fontSize="sm"
                        color={subtleText}
                        wrap="wrap"
                        pt={1}
                      >
                        <Flex align="center" gap={1}>
                          <Icon as={FiClock} />
                          <Text>{quiz.timeLimit} min</Text>
                        </Flex>

                        <Text>{quiz.questions.length} pertanyaan</Text>
                      </Flex>
                    </Stack>

                    <Button
                      colorScheme="brand"
                      leftIcon={<FiPlay />}
                      onClick={() => handleStartQuiz(quiz.id)}
                      size="sm"
                      w="full"
                      mt={4}
                      whiteSpace="normal"
                      height="auto"
                      py={2}
                    >
                      {user ? 'Lihat Detail' : 'Masuk untuk melihat'}
                    </Button>

                    {user && attempted && (
                      <Badge
                        colorScheme="green"
                        alignSelf="center"
                        mt={3}
                        px={2}
                        py={0.5}
                      >
                        <Icon as={FiCheck} mr={1} />
                        Selesai
                      </Badge>
                    )}
                  </CardBody>
                </Card>
              );
            })}
          </SimpleGrid>
        )}

        {user && (
          <Box textAlign="center" mt={8}>
            <Button
              variant="outline"
              onClick={() => router.push('/quiz/history')}
            >
              Lihat Riwayat Saya
            </Button>
          </Box>
        )}
      </Stack>
    </Container>
  );
};

export default QuizListPage;
