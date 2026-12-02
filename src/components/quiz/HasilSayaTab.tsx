/* eslint-disable react/no-array-index-key */
import {
  TabPanel,
  Center,
  Spinner,
  Box,
  Text,
  VStack,
  Card,
  CardBody,
  Stack,
  HStack,
  Badge,
  Divider,
  Flex,
  useColorModeValue,
} from '@chakra-ui/react';

interface QuestionAnswer {
  id: string;
  quizTitle: string;
  questionTitle: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  options: string[];
  submittedAt: Date;
}

interface HasilSayaTabProps {
  userQuestionAnswers: QuestionAnswer[];
  userAttemptsLoading: boolean;
}

const HasilSayaTab = ({
  userQuestionAnswers,
  userAttemptsLoading,
}: HasilSayaTabProps) => {
  const cardBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const mutedText = useColorModeValue('gray.500', 'gray.400');
  const defaultOptionBorder = useColorModeValue('gray.200', 'gray.600');
  const correctBg = useColorModeValue('green.50', 'green.900');
  const correctBorder = useColorModeValue('green.200', 'green.700');
  const correctText = useColorModeValue('green.700', 'green.200');
  const incorrectBg = useColorModeValue('red.50', 'red.900');
  const incorrectBorder = useColorModeValue('red.200', 'red.700');
  const incorrectText = useColorModeValue('red.700', 'red.200');
  const brandText = useColorModeValue('brand.600', 'brand.300');

  if (userAttemptsLoading) {
    return (
      <TabPanel px={0}>
        <Center py={8}>
          <Spinner />
        </Center>
      </TabPanel>
    );
  }

  if (userQuestionAnswers.length === 0) {
    return (
      <TabPanel px={0}>
        <Box textAlign="center" py={8}>
          <Text color={mutedText} mb={2}>
            Anda belum menyelesaikan pertanyaan apapun
          </Text>
          <Text color={mutedText} fontSize="sm">
            Mulai mengikuti kuis untuk melihat jawaban Anda di sini
          </Text>
        </Box>
      </TabPanel>
    );
  }

  return (
    <TabPanel px={0}>
      <VStack spacing={4} align="stretch">
        {userQuestionAnswers.map((qa) => (
          <Card
            key={qa.id}
            bg={cardBg}
            border="1px"
            borderColor={borderColor}
            size="sm"
          >
            <CardBody>
              <Stack spacing={3}>
                {/* Header */}
                <HStack justify="space-between" align="flex-start" spacing={3}>
                  <VStack align="start" spacing={1}>
                    <Text fontSize="sm" fontWeight="bold" color={brandText}>
                      {qa.quizTitle}
                    </Text>
                    <Text fontSize="xs" color={mutedText}>
                      {qa.submittedAt
                        ? new Date(qa.submittedAt).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : '-'}
                    </Text>
                  </VStack>
                  <Badge colorScheme={qa.isCorrect ? 'green' : 'red'} size="sm">
                    {qa.isCorrect ? '✓ Benar' : '✗ Salah'}
                  </Badge>
                </HStack>

                <Divider />

                {/* Question */}
                <Box>
                  <Text fontWeight="medium" mb={3}>
                    {qa.questionTitle}
                  </Text>

                  {/* Options with user's answer highlighted */}
                  <VStack spacing={2} align="stretch">
                    {qa.options.map((option, optionIndex) => {
                      const optionLetter = String.fromCharCode(
                        65 + optionIndex
                      );
                      const isUserAnswer = qa.userAnswer === optionLetter;
                      const isCorrectAnswer = qa.correctAnswer === optionLetter;

                      let bgColor = 'transparent';
                      let optionBorderColor = defaultOptionBorder;
                      let textColor = 'inherit';

                      if (isCorrectAnswer) {
                        bgColor = correctBg;
                        optionBorderColor = correctBorder;
                        textColor = correctText;
                      } else if (isUserAnswer && !qa.isCorrect) {
                        bgColor = incorrectBg;
                        optionBorderColor = incorrectBorder;
                        textColor = incorrectText;
                      }

                      return (
                        // eslint-disable-next-line react/no-array-index-key
                        <Box
                          key={`${qa.id}-option-${optionIndex}`}
                          p={3}
                          borderRadius="md"
                          border="1px"
                          borderColor={optionBorderColor}
                          bg={bgColor}
                          position="relative"
                        >
                          <Flex gap={2} wrap="wrap" align="center">
                            <Text fontWeight="medium" color={textColor}>
                              {optionLetter}.
                            </Text>
                            <Text color={textColor} flex="1" minW="0">
                              {option}
                            </Text>
                            {isUserAnswer && !isCorrectAnswer && (
                              <Badge size="sm" colorScheme="red" flexShrink={0}>
                                Jawaban Anda
                              </Badge>
                            )}
                            {isCorrectAnswer && (
                              <Badge
                                size="sm"
                                colorScheme="green"
                                variant="outline"
                                flexShrink={0}
                              >
                                Jawaban Benar
                              </Badge>
                            )}
                          </Flex>
                        </Box>
                      );
                    })}
                  </VStack>
                </Box>
              </Stack>
            </CardBody>
          </Card>
        ))}
      </VStack>
    </TabPanel>
  );
};

export default HasilSayaTab;
