'use client';

import {
  Box,
  Container,
  Heading,
  Text,
  Stack,
  Card,
  CardBody,
  Button,
  Badge,
  HStack,
  Divider,
  VStack,
  useColorModeValue,
  Alert,
  AlertIcon,
  Center,
  Spinner,
  Flex,
  Icon,
  Stat,
  StatLabel,
  StatNumber,
  Select,
  SimpleGrid,
} from '@chakra-ui/react';
import { format } from 'date-fns';
import { useRouter } from 'next/navigation';
import { useState, useMemo } from 'react';
import { FiTrendingUp, FiClock, FiTarget, FiHome, FiEye } from 'react-icons/fi';

import { useQuiz } from '~/lib/context/quizContext';
import useAuth from '~/lib/hooks/useAuth';

const QuizHistoryPage = () => {
  const router = useRouter();
  const { user } = useAuth();
  const { userAttempts, quizzes, loading } = useQuiz();

  const [levelFilter, setLevelFilter] = useState('all');

  const cardBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const mutedText = useColorModeValue('gray.600', 'gray.300');
  const subtleText = useColorModeValue('gray.500', 'gray.400');
  const brandText = useColorModeValue('brand.600', 'brand.300');
  const rowHover = useColorModeValue('gray.50', 'whiteAlpha.50');

  const filteredAttempts = useMemo(() => {
    if (levelFilter === 'all') return userAttempts;

    return userAttempts.filter((attempt) => {
      const quiz = quizzes.find((q) => q.id === attempt.quizId);
      return quiz?.level === levelFilter;
    });
  }, [userAttempts, quizzes, levelFilter]);

  const getQuizTitle = (quizId: string) => {
    const quiz = quizzes.find((q) => q.id === quizId);
    return quiz?.title || 'Kuis Tidak Dikenal';
  };

  const getQuizLevel = (quizId: string) => {
    const quiz = quizzes.find((q) => q.id === quizId);
    return quiz?.level || 'Tidak Dikenal';
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'green';
    if (score >= 60) return 'yellow';
    return 'red';
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const stats = useMemo(() => {
    if (filteredAttempts.length === 0) {
      return {
        totalAttempts: 0,
        averageScore: 0,
        highestScore: 0,
        totalTimeSpent: 0,
      };
    }

    const totalScore = filteredAttempts.reduce(
      (sum, attempt) => sum + attempt.score,
      0
    );
    const totalTime = filteredAttempts.reduce(
      (sum, attempt) => sum + attempt.timeSpent,
      0
    );

    return {
      totalAttempts: filteredAttempts.length,
      averageScore: Math.round(totalScore / filteredAttempts.length),
      highestScore: Math.max(...filteredAttempts.map((a) => a.score)),
      totalTimeSpent: totalTime,
    };
  }, [filteredAttempts]);

  const levels = useMemo(() => {
    const uniqueLevels = new Set(quizzes.map((q) => q.level));
    return Array.from(uniqueLevels).sort();
  }, [quizzes]);

  if (loading) {
    return (
      <Container maxW="container.xl" py={8}>
        <Center minH="400px">
          <Spinner size="xl" />
        </Center>
      </Container>
    );
  }

  if (!user) {
    return (
      <Container maxW="container.xl" py={8}>
        <Alert status="warning" borderRadius="md">
          <AlertIcon />
          Silakan masuk untuk melihat riwayat kuis Anda.
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxW="container.xl" py={8}>
      <Stack spacing={8}>
        {/* Header */}
        <Box textAlign="center">
          <Heading size="lg" mb={2}>
            Riwayat Kuis
          </Heading>
          <Text color={mutedText}>
            Lacak kemajuan Anda dan tinjau kinerja kuis Anda sebelumnya
          </Text>
        </Box>

        {userAttempts.length === 0 ? (
          <Box textAlign="center" py={12}>
            <Text fontSize="lg" color={subtleText} mb={4}>
              Belum ada percobaan kuis
            </Text>
            <Text color={subtleText} mb={6}>
              Mulai mengikuti kuis untuk melihat kemajuan Anda di sini!
            </Text>
            <Button colorScheme="brand" onClick={() => router.push('/quiz')}>
              Jelajahi Kuis
            </Button>
          </Box>
        ) : (
          <>
            {/* Statistics */}
            <Card
              bg={cardBg}
              border="1px"
              borderColor={borderColor}
              shadow="sm"
            >
              <CardBody>
                <Heading size="md" mb={4}>
                  Statistik Anda
                </Heading>
                <SimpleGrid columns={{ base: 2, md: 4 }} spacing={6}>
                  <Stat textAlign="center">
                    <StatLabel>
                      <Icon as={FiTarget} mr={1} />
                      Total Percobaan
                    </StatLabel>
                    <StatNumber color={brandText}>
                      {stats.totalAttempts}
                    </StatNumber>
                  </Stat>

                  <Stat textAlign="center">
                    <StatLabel>
                      <Icon as={FiTrendingUp} mr={1} />
                      Skor Rata-rata
                    </StatLabel>
                    <StatNumber
                      color={`${getScoreColor(stats.averageScore)}.500`}
                    >
                      {stats.averageScore}%
                    </StatNumber>
                  </Stat>

                  <Stat textAlign="center">
                    <StatLabel>
                      <Icon as={FiTarget} mr={1} />
                      Skor Tertinggi
                    </StatLabel>
                    <StatNumber color="green.500">
                      {stats.highestScore}%
                    </StatNumber>
                  </Stat>

                  <Stat textAlign="center">
                    <StatLabel>
                      <Icon as={FiClock} mr={1} />
                      Total Waktu
                    </StatLabel>
                    <StatNumber>
                      {formatDuration(stats.totalTimeSpent)}
                    </StatNumber>
                  </Stat>
                </SimpleGrid>
              </CardBody>
            </Card>

            {/* Filter */}
            <Flex justify="space-between" align="center" gap={3} wrap="wrap">
              <Heading size="md" flex="1" minW="200px">
                Riwayat Kuis ({filteredAttempts.length} percobaan)
              </Heading>

              <Select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                maxW={{ base: 'full', sm: '200px' }}
              >
                <option value="all">Semua Tingkat</option>
                {levels.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </Select>
            </Flex>

            {/* History List */}
            <Card bg={cardBg} border="1px" borderColor={borderColor}>
              <CardBody p={0}>
                <VStack align="stretch" spacing={0} divider={<Divider />}>
                  {filteredAttempts.map((attempt) => {
                    const answered = Object.keys(attempt.answers).length;

                    return (
                      <Box
                        key={attempt.id}
                        px={4}
                        py={3.5}
                        transition="background-color 160ms ease"
                        _hover={{ bg: rowHover }}
                      >
                        <Flex justify="space-between" gap={3} wrap="wrap">
                          <Box flex="1" minW="0">
                            <Text fontWeight="semibold" noOfLines={2}>
                              {getQuizTitle(attempt.quizId)}
                            </Text>
                            <HStack mt={1.5} spacing={2} wrap="wrap">
                              <Badge
                                colorScheme={
                                  // eslint-disable-next-line no-nested-ternary
                                  getQuizLevel(attempt.quizId) === 'Beginner'
                                    ? 'green'
                                    : getQuizLevel(attempt.quizId) ===
                                        'Intermediate'
                                      ? 'yellow'
                                      : 'red'
                                }
                              >
                                {getQuizLevel(attempt.quizId)}
                              </Badge>
                              <Text fontSize="xs" color={subtleText}>
                                {format(
                                  attempt.submittedAt,
                                  'dd MMM yyyy · HH:mm'
                                )}
                              </Text>
                            </HStack>
                          </Box>

                          <VStack align="flex-end" spacing={1} flexShrink={0}>
                            <Badge
                              colorScheme={getScoreColor(attempt.score)}
                              fontSize="sm"
                              px={2}
                              py={1}
                            >
                              {attempt.score}%
                            </Badge>
                            <Text fontSize="xs" color={subtleText}>
                              {answered}/{attempt.totalQuestions} terjawab
                            </Text>
                            <Flex
                              align="center"
                              gap={1}
                              fontSize="xs"
                              color={subtleText}
                            >
                              <Icon as={FiClock} />
                              <Text>{formatDuration(attempt.timeSpent)}</Text>
                            </Flex>
                          </VStack>
                        </Flex>

                        <Button
                          size="xs"
                          mt={2.5}
                          leftIcon={<FiEye />}
                          onClick={() =>
                            router.push(`/quiz/${attempt.quizId}/result`)
                          }
                          variant="outline"
                        >
                          Lihat hasil
                        </Button>
                      </Box>
                    );
                  })}
                </VStack>
              </CardBody>
            </Card>

            {filteredAttempts.length === 0 && levelFilter !== 'all' && (
              <Box textAlign="center" py={8}>
                <Text fontSize="lg" color={subtleText}>
                  Tidak ada percobaan ditemukan untuk tingkat {levelFilter}
                </Text>
                <Button
                  variant="link"
                  onClick={() => setLevelFilter('all')}
                  mt={2}
                >
                  Tampilkan semua percobaan
                </Button>
              </Box>
            )}
          </>
        )}

        {/* Actions */}
        <Flex justify="center" gap={3} wrap="wrap">
          <Button
            leftIcon={<FiHome />}
            onClick={() => router.push('/quiz')}
            variant="outline"
          >
            Jelajahi Kuis
          </Button>
        </Flex>
      </Stack>
    </Container>
  );
};

export default QuizHistoryPage;
