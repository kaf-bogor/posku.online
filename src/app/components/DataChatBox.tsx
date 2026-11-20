'use client';

import { useChat } from '@ai-sdk/react';
import {
  Box,
  Button,
  HStack,
  IconButton,
  Text,
  Textarea,
  VStack,
  useColorModeValue,
} from '@chakra-ui/react';
import { keyframes } from '@emotion/react';
import { TextStreamChatTransport } from 'ai';
import { useRef, useEffect, useState, useMemo } from 'react';
import {
  FiMaximize,
  FiMinimize,
  FiSend,
  FiStopCircle,
  FiX,
  FiMessageSquare,
} from 'react-icons/fi';

import useAuth from '~/lib/hooks/useAuth';
import { prepareAssistantMarkdown } from '~/lib/utils/waLink';

import AssistantMarkdown from './AssistantMarkdown';

const spinAnim = keyframes`
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
`;

const blinkAnim = keyframes`
  0%, 80%, 100% { opacity: 0.25; }
  40% { opacity: 1; }
`;

const fadeUpAnim = keyframes`
  from { opacity: 0; transform: translateY(6px); }
  to   { opacity: 1; transform: translateY(0); }
`;

/* ----------------------------- helpers ----------------------------- */

function getTextFromParts(
  parts: Array<{ type: string; text?: string }>
): string {
  return parts
    .filter((p) => p.type === 'text' && p.text)
    .map((p) => p.text)
    .join('');
}

/** Tangkap kalimat "N santri ditemukan" dari jawaban untuk ditampilkan sebagai chip. */
function extractResultCount(text: string): string | null {
  const m = text.match(
    /(\d+)\s+(santri|wali santri|wali|guru|kelas|keluarga)\s+ditemukan/i
  );
  if (!m) return null;
  const label = m[2].toLowerCase();
  const labelMap: Record<string, string> = {
    santri: 'santri',
    'wali santri': 'wali santri',
    wali: 'wali santri',
    guru: 'guru',
    kelas: 'kelas',
    keluarga: 'keluarga',
  };
  return `${m[1]} ${labelMap[label] ?? label} ditemukan`;
}

/* ----------------------------- constants ----------------------------- */

const DEFAULT_LOADING_STEPS = [
  'Mencari data terkait...',
  'Mencocokkan dengan santri & wali santri...',
  'Menyusun jawaban...',
];

const DEFAULT_SUGGESTIONS = [
  'Siapa saja guru di Kuttab Awal 1A?',
  'Berapa santri kelas Qonuni 2A?',
  'Wali santri yang bisa IT & digital',
];

// Tampilkan saran per 3 pertanyaan, lalu rotasi ke kelompok berikutnya.
const SUGGESTION_PAGE_SIZE = 3;
const SUGGESTION_ROTATE_MS = 8000;

/** Event global untuk membuka chat dari luar komponen. */
export const OPEN_CHAT_EVENT = 'posku:open-chat';

export function openChat() {
  window.dispatchEvent(new Event(OPEN_CHAT_EVENT));
}

/* ----------------------------- login gate ----------------------------- */

function useChatLogin(requireLogin: boolean) {
  const { user, loading, login } = useAuth();
  return { needsLogin: requireLogin && !user, authLoading: loading, login };
}

function ChatLoginPrompt({
  show,
  loading,
  onLogin,
  colors,
}: {
  show: boolean;
  loading: boolean;
  onLogin: () => void;
  colors: {
    borderColor: string;
    surfaceBg: string;
    headerText: string;
    mutedText: string;
    accent: string;
    accentHover: string;
  };
}) {
  if (!show) return null;
  return (
    <VStack
      align="stretch"
      spacing={3}
      mt={5}
      p={4}
      borderRadius="12px"
      border="1px solid"
      borderColor={colors.borderColor}
      bg={colors.surfaceBg}
    >
      <Text fontSize="14px" fontWeight={600} color={colors.headerText}>
        Masuk untuk mulai bertanya
      </Text>
      <Text fontSize="13px" color={colors.mutedText} lineHeight="1.5">
        Gunakan akun Google apa saja. Ini membantu kami menjaga layanan tetap
        lancar dan bebas penyalahgunaan.
      </Text>
      <Button
        onClick={onLogin}
        isLoading={loading}
        color="white"
        bg={colors.accent}
        _hover={{ bg: colors.accentHover }}
        borderRadius="10px"
        fontSize="14px"
      >
        Masuk dengan Google
      </Button>
    </VStack>
  );
}

/* ----------------------------- component ----------------------------- */

export default function DataChatBox({
  api = '/api/chat/data-santri',
  title = 'Tanya Data Santri',
  hint = 'Tanyakan apa saja tentang santri, kelas, guru, dan wali santri.',
  placeholder = 'Tanyakan sesuatu tentang data santri…',
  loadingSteps = DEFAULT_LOADING_STEPS,
  suggestions = DEFAULT_SUGGESTIONS,
  assistantLabel = 'Asisten Data POSKU',
  introLine = 'Tanyakan data santri & wali santri',
  showCount = true,
  sourceNote = '· sumber data tahun 2025–2027',
  requireLogin = false,
}: {
  api?: string;
  title?: string;
  hint?: string;
  placeholder?: string;
  loadingSteps?: string[];
  suggestions?: string[];
  assistantLabel?: string;
  introLine?: string;
  showCount?: boolean;
  sourceNote?: string;
  /** Wajib login Google (akun apa saja) sebelum bisa bertanya. */
  requireLogin?: boolean;
}) {
  const { needsLogin, authLoading, login } = useChatLogin(requireLogin);

  const transport = useMemo(() => new TextStreamChatTransport({ api }), [api]);
  const { messages, sendMessage, stop, status, error } = useChat({
    transport,
  });

  const [input, setInput] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  // Tombol lain di halaman (mis. "Tanya POSKU" di beranda) membuka chat ini.
  useEffect(() => {
    const open = () => setIsOpen(true);
    window.addEventListener(OPEN_CHAT_EVENT, open);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, open);
  }, []);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const isPreparing = status === 'submitted';
  const isStreaming = status === 'streaming';
  const isBusy = isPreparing || isStreaming;

  const lastAssistantText = useMemo(() => {
    const lastAssistant = [...messages].findLast((m) => m.role === 'assistant');
    if (!lastAssistant) return '';
    return getTextFromParts(
      lastAssistant.parts as Array<{ type: string; text?: string }>
    );
  }, [messages]);
  const resultCount =
    !showCount || isStreaming ? null : extractResultCount(lastAssistantText);

  // Kelompokkan saran jadi beberapa halaman (3 pertanyaan per halaman).
  const suggestionPages = useMemo(() => {
    if (suggestions.length <= SUGGESTION_PAGE_SIZE) return [suggestions];
    const pages: string[][] = [];
    for (let i = 0; i < suggestions.length; i += SUGGESTION_PAGE_SIZE) {
      pages.push(
        Array.from(
          { length: SUGGESTION_PAGE_SIZE },
          (_, j) => suggestions[(i + j) % suggestions.length]
        )
      );
    }
    return pages;
  }, [suggestions]);

  const [suggestionPage, setSuggestionPage] = useState(0);

  // Rotasi kelompok saran selama percakapan masih kosong.
  useEffect(() => {
    if (suggestionPages.length <= 1 || !isOpen || messages.length > 0) {
      return undefined;
    }
    const id = setInterval(() => {
      setSuggestionPage((p) => (p + 1) % suggestionPages.length);
    }, SUGGESTION_ROTATE_MS);
    return () => clearInterval(id);
  }, [suggestionPages.length, isOpen, messages.length]);

  const visibleSuggestions =
    suggestionPages[suggestionPage % suggestionPages.length] ?? [];

  // Rotasi status selama menunggu respons pertama.
  useEffect(() => {
    if (!isPreparing) {
      setStepIdx(0);
      return undefined;
    }
    const id = setInterval(
      () => setStepIdx((i) => (i + 1) % loadingSteps.length),
      1700
    );
    return () => clearInterval(id);
  }, [isPreparing, loadingSteps.length]);

  // Auto-scroll ke pesan terbaru.
  useEffect(() => {
    if (isOpen) {
      sentinelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, isStreaming, isOpen, isFullscreen]);

  // Focus input saat dibuka.
  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => inputRef.current?.focus(), 80);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [isOpen]);

  function handleSubmit() {
    const value = input.trim();
    if (!value || isBusy) return;
    sendMessage({ text: value });
    setInput('');
    requestAnimationFrame(() => {
      if (inputRef.current) inputRef.current.style.height = 'auto';
    });
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  function autoGrow() {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }

  function runSuggestion(text: string) {
    if (isBusy) return;
    sendMessage({ text });
  }

  function handleStop() {
    stop();
  }

  // ---- palet liquid glass (iOS) ----
  const panelBg = useColorModeValue(
    'rgba(255,255,255,0.72)',
    'rgba(28,25,23,0.62)'
  );
  const convBg = useColorModeValue(
    'rgba(250,250,249,0.45)',
    'rgba(20,17,15,0.42)'
  );
  const surfaceBg = useColorModeValue(
    'rgba(255,255,255,0.5)',
    'rgba(41,37,36,0.5)'
  );
  const borderColor = useColorModeValue(
    'rgba(255,255,255,0.6)',
    'rgba(168,162,158,0.22)'
  );
  const panelShadow = useColorModeValue(
    '0 20px 60px rgba(58,42,35,0.16)',
    '0 24px 70px rgba(0,0,0,0.5)'
  );
  const fabBg = useColorModeValue('#EE8A2A', '#F6AC5C');
  const fabBorder = useColorModeValue(
    'rgba(255,255,255,0.7)',
    'rgba(255,255,255,0.25)'
  );
  const headerText = useColorModeValue('#3A2A23', '#F5F5F4');
  const mutedText = useColorModeValue('#78716C', '#A8A29E');
  // Oranye tua (brand.600) sebagai latar dgn teks putih (>= 4.5:1);
  // accentText utk teks oranye di atas panel gelap.
  const accent = '#A9500B';
  const accentHover = '#8A4209';
  const accentText = useColorModeValue('#A9500B', '#F6AC5C');
  const userBubbleBg = '#A9500B';
  const assistantBubbleBg = useColorModeValue(
    'rgba(255,255,255,0.82)',
    'rgba(41,37,36,0.6)'
  );
  const inputBg = useColorModeValue(
    'rgba(255,255,255,0.7)',
    'rgba(28,25,23,0.55)'
  );
  const scrollTrackColor = useColorModeValue('#D6D3D1', '#44403C');
  const scrollbarColor = useColorModeValue(
    '#D6D3D1 transparent',
    '#44403C transparent'
  );
  const errorText = useColorModeValue('#b91c1c', '#fca5a5');
  const hoverBg = useColorModeValue('blackAlpha.50', 'whiteAlpha.100');

  // Launcher (tombol FAB) — di atas bottom-nav di mobile
  if (!isOpen) {
    return (
      <Box
        position="fixed"
        bottom={{
          base: 'calc(env(safe-area-inset-bottom, 0px) + 76px)',
          md: 'calc(env(safe-area-inset-bottom, 0px) + 86px)',
          lg: 6,
        }}
        right={{ base: 4, md: 'calc(50% - 296px)' }}
        zIndex={1200}
      >
        <IconButton
          aria-label="Buka chat"
          onClick={() => setIsOpen(true)}
          borderRadius="full"
          w={{ base: 12, md: 14 }}
          h={{ base: 12, md: 14 }}
          color="#3A2A23"
          border="1px solid"
          borderColor={fabBorder}
          icon={<FiMessageSquare size={22} />}
          _hover={{ transform: 'translateY(-2px)' }}
          _active={{ transform: 'translateY(0) scale(0.96)' }}
          transition="all .18s ease"
          style={{
            background: fabBg,
            backdropFilter: 'blur(18px) saturate(180%)',
            WebkitBackdropFilter: 'blur(18px) saturate(180%)',
            boxShadow: '0 10px 34px rgba(0,0,0,0.18)',
          }}
        />
      </Box>
    );
  }

  // Panel ukuran responsif
  const panelSizing = isFullscreen
    ? {
        top: 0,
        bottom: 0,
        left: { base: 0, md: 'auto' },
        right: { base: 0, md: 0 },
        w: { base: '100vw', md: '440px' },
        h: '100dvh',
        borderRadius: { base: 0, md: 0 },
      }
    : {
        bottom: {
          base: 0,
          md: 'calc(env(safe-area-inset-bottom, 0px) + 88px)',
          lg: 6,
        },
        right: 0,
        left: { base: 0, md: 'auto' },
        w: { base: '100vw', md: '420px' },
        h: {
          base: '100dvh',
          md: 'min(600px, calc(100dvh - 140px))',
          lg: 'min(640px, calc(100dvh - 48px))',
        },
        borderRadius: { base: 0, md: '20px' },
        pb: { base: 'env(safe-area-inset-bottom)', md: 0 },
      };

  return (
    <Box
      position="fixed"
      zIndex={1400}
      bg={panelBg}
      border="1px solid"
      borderColor={borderColor}
      boxShadow={isFullscreen || !isOpen ? 'none' : panelShadow}
      display="flex"
      flexDirection="column"
      overflow="hidden"
      fontFamily="'Inter', var(--chakra-fonts-body), system-ui, sans-serif"
      sx={{
        backdropFilter: 'blur(28px) saturate(180%)',
        WebkitBackdropFilter: 'blur(28px) saturate(180%)',
        '@media (max-width: 767px)': {
          borderRadius: '0 !important',
        },
      }}
      {...panelSizing}
    >
      {/* ===== Header ===== */}
      <Box
        px={4}
        py={3}
        borderBottom="1px solid"
        borderColor={borderColor}
        bg={surfaceBg}
        flexShrink={0}
      >
        <HStack justify="space-between" align="center" spacing={3}>
          <HStack spacing={2.5} minW={0}>
            <Box
              w={8}
              h={8}
              borderRadius="10px"
              bg={accent}
              color="white"
              display="flex"
              alignItems="center"
              justifyContent="center"
              flexShrink={0}
            >
              <FiMessageSquare size={16} />
            </Box>
            <Box minW={0}>
              <Text
                fontSize="14px"
                fontWeight={700}
                color={headerText}
                lineHeight="1.2"
                noOfLines={1}
              >
                {title}
              </Text>
              <HStack spacing={1.5} mt={0.5}>
                <Box
                  w={1.5}
                  h={1.5}
                  borderRadius="full"
                  bg={isBusy ? '#f59e0b' : '#22c55e'}
                />
                <Text fontSize="11px" color={mutedText} noOfLines={1}>
                  {isBusy ? 'Memproses…' : 'Siap membantu'}
                </Text>
              </HStack>
            </Box>
          </HStack>

          <HStack spacing={0.5}>
            <IconButton
              aria-label={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
              variant="ghost"
              size="sm"
              color={mutedText}
              _hover={{ bg: hoverBg, color: headerText }}
              onClick={() => setIsFullscreen((v) => !v)}
              icon={isFullscreen ? <FiMinimize /> : <FiMaximize />}
            />
            <IconButton
              aria-label="Tutup chat"
              variant="ghost"
              size="sm"
              color={mutedText}
              _hover={{ bg: hoverBg, color: headerText }}
              onClick={() => {
                setIsOpen(false);
                setIsFullscreen(false);
              }}
              icon={<FiX />}
            />
          </HStack>
        </HStack>
      </Box>

      {/* ===== Conversation ===== */}
      <Box
        ref={scrollRef}
        flex={1}
        overflowY="auto"
        px={3}
        py={4}
        bg={convBg}
        sx={{
          scrollbarWidth: 'thin',
          scrollbarColor,
          '&::-webkit-scrollbar': { width: '6px' },
          '&::-webkit-scrollbar-thumb': {
            bg: scrollTrackColor,
            borderRadius: '999px',
          },
        }}
      >
        {messages.length === 0 && (
          <Box textAlign="left" px={1}>
            <VStack align="start" spacing={2}>
              <Text
                fontSize="12px"
                fontWeight={600}
                color={accentText}
                letterSpacing="0.08em"
                textTransform="uppercase"
              >
                {assistantLabel}
              </Text>
              <Text
                fontSize="16px"
                fontWeight={700}
                color={headerText}
                lineHeight="1.3"
              >
                {introLine}
              </Text>
              <Text fontSize="13px" color={mutedText} lineHeight="1.5">
                {hint}
              </Text>
            </VStack>

            <ChatLoginPrompt
              show={needsLogin}
              loading={authLoading}
              onLogin={login}
              colors={{
                borderColor,
                surfaceBg,
                headerText,
                mutedText,
                accent,
                accentHover,
              }}
            />
            <VStack align="stretch" spacing={2} mt={5} hidden={needsLogin}>
              <Text
                fontSize="11px"
                fontWeight={600}
                color={mutedText}
                letterSpacing="0.06em"
                textTransform="uppercase"
              >
                Coba tanyakan
              </Text>
              {visibleSuggestions.map((s) => (
                <Button
                  key={`${suggestionPage}-${s}`}
                  size="sm"
                  justifyContent="flex-start"
                  textAlign="left"
                  variant="outline"
                  borderColor={borderColor}
                  color={headerText}
                  bg={surfaceBg}
                  fontWeight={500}
                  fontSize="13px"
                  borderRadius="10px"
                  h="auto"
                  py={2}
                  px={3}
                  whiteSpace="normal"
                  sx={{ animation: `${fadeUpAnim} 0.28s ease-out both` }}
                  _hover={{
                    borderColor: accent,
                    color: accent,
                    bg: surfaceBg,
                  }}
                  isDisabled={isBusy}
                  onClick={() => runSuggestion(s)}
                >
                  {s}
                </Button>
              ))}
            </VStack>
          </Box>
        )}

        {messages.map((msg) => {
          const text = getTextFromParts(
            msg.parts as Array<{ type: string; text?: string }>
          );
          if (!text) return null;
          const isUser = msg.role === 'user';
          return (
            <HStack
              key={msg.id}
              align="flex-start"
              spacing={2}
              mb={4}
              justify={isUser ? 'flex-end' : 'flex-start'}
              sx={{ animation: `${fadeUpAnim} 0.22s ease-out both` }}
            >
              {!isUser && (
                <Box
                  w={7}
                  h={7}
                  borderRadius="9px"
                  bg={accent}
                  color="white"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  flexShrink={0}
                  mt={0.5}
                >
                  <FiMessageSquare size={14} />
                </Box>
              )}
              <Box maxW={isUser ? '82%' : '86%'}>
                {isUser ? (
                  <Box
                    px={3.5}
                    py={2.5}
                    bg={userBubbleBg}
                    color="white"
                    fontSize="14px"
                    lineHeight="1.5"
                    borderRadius="14px 14px 2px 14px"
                    whiteSpace="pre-wrap"
                    wordBreak="break-word"
                    boxShadow="0 1px 2px rgba(58,42,35,.12)"
                  >
                    {text}
                  </Box>
                ) : (
                  <Box
                    px={3.5}
                    py={3}
                    bg={assistantBubbleBg}
                    border="1px solid"
                    borderColor={borderColor}
                    color={headerText}
                    fontSize="14px"
                    borderRadius="2px 14px 14px 14px"
                    wordBreak="break-word"
                    boxShadow="0 1px 3px rgba(58,42,35,.05)"
                  >
                    <AssistantMarkdown text={prepareAssistantMarkdown(text)} />
                    {resultCount && (
                      <HStack
                        spacing={1.5}
                        mt={3}
                        pt={2.5}
                        borderTop="1px dashed"
                        borderColor={borderColor}
                      >
                        <Text
                          color={accentText}
                          fontSize="12px"
                          fontWeight={700}
                        >
                          {resultCount}
                        </Text>
                        <Text color={mutedText} fontSize="12px">
                          {sourceNote}
                        </Text>
                      </HStack>
                    )}
                  </Box>
                )}
              </Box>
            </HStack>
          );
        })}

        {/* Loading / typing */}
        {isPreparing && (
          <HStack align="flex-start" spacing={2}>
            <Box
              w={7}
              h={7}
              borderRadius="9px"
              bg={accent}
              color="white"
              display="flex"
              alignItems="center"
              justifyContent="center"
              flexShrink={0}
            >
              <FiMessageSquare size={14} />
            </Box>
            <Box
              px={3.5}
              py={2.5}
              bg={assistantBubbleBg}
              border="1px solid"
              borderColor={borderColor}
              borderRadius="2px 14px 14px 14px"
            >
              <HStack spacing={2.5}>
                <Box
                  w={3}
                  h={3}
                  borderRadius="full"
                  border="2px solid"
                  borderColor={accent}
                  borderTopColor="transparent"
                  sx={{ animation: `${spinAnim} 0.8s linear infinite` }}
                />
                <Text fontSize="12px" color={mutedText}>
                  {loadingSteps[stepIdx % loadingSteps.length]}
                </Text>
              </HStack>
            </Box>
          </HStack>
        )}
        {isStreaming && (
          <HStack align="flex-start" spacing={2}>
            <Box
              w={7}
              h={7}
              borderRadius="9px"
              bg={accent}
              color="white"
              display="flex"
              alignItems="center"
              justifyContent="center"
              flexShrink={0}
            >
              <FiMessageSquare size={14} />
            </Box>
            <Box
              px={3.5}
              py={3}
              bg={assistantBubbleBg}
              border="1px solid"
              borderColor={borderColor}
              borderRadius="2px 14px 14px 14px"
            >
              <HStack spacing={1}>
                <Text color={mutedText} fontSize="12px">
                  Mengetik
                </Text>
                {[0, 1, 2].map((i) => (
                  <Box
                    key={i}
                    w={1}
                    h={1}
                    borderRadius="full"
                    bg={mutedText}
                    sx={{
                      animation: `${blinkAnim} 1.3s infinite both`,
                      animationDelay: `${i * 0.2}s`,
                    }}
                  />
                ))}
              </HStack>
            </Box>
          </HStack>
        )}

        {error && (
          <Box
            px={3.5}
            py={2.5}
            mt={2}
            bg="rgba(239,68,68,0.08)"
            border="1px solid"
            borderColor="rgba(239,68,68,0.3)"
            color={errorText}
            fontSize="13px"
            borderRadius="10px"
          >
            Gagal mengambil jawaban. Silakan coba lagi.
          </Box>
        )}
        <Box ref={sentinelRef} h="1px" />
      </Box>

      {/* ===== Composer ===== */}
      <Box
        hidden={needsLogin}
        borderTop="1px solid"
        borderColor={borderColor}
        bg={surfaceBg}
        px={3}
        pt={3}
        pb={3}
        flexShrink={0}
        sx={{
          paddingBottom: {
            base: 'max(12px, env(safe-area-inset-bottom))',
            md: '12px',
          },
        }}
      >
        <HStack align="flex-end" spacing={2}>
          <Box
            flex={1}
            bg={inputBg}
            border="1px solid"
            borderColor={borderColor}
            borderRadius="12px"
            _focusWithin={{
              borderColor: accent,
              boxShadow: `0 0 0 1px ${accent}`,
            }}
            transition="border-color .15s, box-shadow .15s"
          >
            <Textarea
              ref={inputRef}
              value={input}
              rows={1}
              minH="40px"
              maxH="140px"
              resize="none"
              placeholder={placeholder}
              fontSize="14px"
              bg="transparent"
              border="none"
              _focus={{ boxShadow: 'none' }}
              _placeholder={{ color: mutedText }}
              px={3}
              py={2.5}
              onChange={(e) => {
                setInput(e.target.value);
                autoGrow();
              }}
              onKeyDown={handleKeyDown}
            />
          </Box>

          {isStreaming ? (
            <IconButton
              aria-label="Hentikan"
              onClick={handleStop}
              h="40px"
              w="40px"
              flexShrink={0}
              colorScheme="red"
              variant="outline"
              borderRadius="10px"
              icon={<FiStopCircle size={18} />}
            />
          ) : (
            <IconButton
              aria-label="Kirim"
              type="submit"
              onClick={handleSubmit}
              isDisabled={!input.trim() || isBusy}
              h="40px"
              w="40px"
              flexShrink={0}
              color="white"
              bg={accent}
              borderRadius="10px"
              _hover={{ bg: accentHover }}
              _active={{ transform: 'scale(.96)' }}
              _disabled={{
                opacity: 0.45,
                cursor: 'not-allowed',
                boxShadow: 'none',
              }}
              transition="all .15s"
              icon={<FiSend size={17} />}
            />
          )}
        </HStack>
        <Text mt={1.5} fontSize="10.5px" color={mutedText} textAlign="center">
          Enter untuk kirim · Shift + Enter untuk baris baru
        </Text>
      </Box>
    </Box>
  );
}
