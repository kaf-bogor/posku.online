'use client';

import {
  Box,
  HStack,
  Heading,
  VStack,
  Badge,
  Progress,
  Text,
  Flex,
  useColorModeValue,
} from '@chakra-ui/react';
import { FiClock } from 'react-icons/fi';

import { formatTime } from '../utils';
import type { QuizSession, Quiz } from '~/lib/types/quiz';

export default function Header({
  currentSession,
  quiz,
  timeLeft,
  answeredQuestions,
  progress,
}: {
  currentSession: QuizSession;
  quiz: Quiz;
  timeLeft: number;
  answeredQuestions: number;
  progress: number;
}) {
  const mutedText = useColorModeValue('gray.600', 'gray.300');
  const timerColor = useColorModeValue('brand.600', 'brand.300');
  const urgentColor = useColorModeValue('red.500', 'red.300');

  return (
    <Box>
      <Flex
        justify="space-between"
        align={{ base: 'flex-start', sm: 'center' }}
        gap={3}
        mb={4}
        wrap="wrap"
      >
        <Box flex="1" minW="0">
          <Heading size="md" lineHeight="short">
            {quiz.title}
          </Heading>
          <Text color={mutedText} fontSize="sm" mt={0.5}>
            Pertanyaan {currentSession.currentQuestionIndex + 1} dari{' '}
            {quiz.questions.length}
          </Text>
        </Box>

        <VStack align={{ base: 'flex-start', sm: 'flex-end' }} spacing={2}>
          <HStack spacing={1.5}>
            <FiClock />
            <Text
              fontWeight="bold"
              color={timeLeft < 60 ? urgentColor : timerColor}
            >
              {formatTime(timeLeft)}
            </Text>
          </HStack>
          <Badge colorScheme="brand">
            {answeredQuestions}/{quiz.questions.length} terjawab
          </Badge>
        </VStack>
      </Flex>

      <Progress value={progress} colorScheme="brand" borderRadius="full" />
    </Box>
  );
}
