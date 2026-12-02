'use client';

import {
  Box,
  Portal,
  Popover,
  PopoverArrow,
  PopoverBody,
  PopoverContent,
  PopoverTrigger,
  useColorModeValue,
} from '@chakra-ui/react';
import { createContext, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { censorName } from '~/lib/utils/censorName';

type NameVisibility = {
  canView: boolean;
  onLogin: () => void;
};

const NameVisibilityContext = createContext<NameVisibility>({
  canView: false,
  onLogin: () => {},
});

export const NameVisibilityProvider = ({
  canView,
  onLogin,
  children,
}: NameVisibility & { children: ReactNode }) => {
  const value = useMemo(() => ({ canView, onLogin }), [canView, onLogin]);
  return (
    <NameVisibilityContext.Provider value={value}>
      {children}
    </NameVisibilityContext.Provider>
  );
};

const PopoverHint = () => (
  <PopoverContent w="auto" maxW="220px" fontSize="sm" boxShadow="lg">
    <PopoverArrow />
    <PopoverBody px={3} py={2}>
      Login untuk melihat
    </PopoverBody>
  </PopoverContent>
);

/** Teks nama untuk konten HTML biasa (tab periode lama). */
export const MaskedValue = ({ value }: { value: string }) => {
  const { canView, onLogin } = useContext(NameVisibilityContext);

  if (canView) return value;

  return (
    <Popover trigger="hover" placement="top" openDelay={80} isLazy>
      <PopoverTrigger>
        <Box
          as="span"
          cursor="pointer"
          aria-label="Nama disensor. Login untuk melihat."
          onClick={onLogin}
        >
          {censorName(value)}
        </Box>
      </PopoverTrigger>
      <Portal>
        <PopoverHint />
      </Portal>
    </Popover>
  );
};

/** Baris dengan label (mis. "Ketua : ..."): label tetap, nilainya disensor. */
export const MaskedLine = ({ text }: { text: string }) => {
  const { canView } = useContext(NameVisibilityContext);
  const idx = text.indexOf(':');

  if (canView || idx === -1) return text;

  return (
    <>
      {text.slice(0, idx + 1)}
      <MaskedValue value={text.slice(idx + 1)} />
    </>
  );
};

type MaskedSvgTextProps = {
  x: number;
  y: number;
  text: string;
  fontSize?: number;
  fill: string;
};

/** Teks nama di dalam SVG: disensor + popover melayang saat di-hover. */
export const MaskedSvgText = ({
  x,
  y,
  text,
  fontSize = 10,
  fill,
}: MaskedSvgTextProps) => {
  const { canView, onLogin } = useContext(NameVisibilityContext);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const bg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const color = useColorModeValue('gray.700', 'gray.100');

  if (canView) {
    return (
      <text x={x} y={y} textAnchor="middle" fill={fill} fontSize={fontSize}>
        {text}
      </text>
    );
  }

  const showFrom = (el: Element) => {
    const rect = el.getBoundingClientRect();
    setPos({ x: rect.left + rect.width / 2, y: rect.bottom });
  };

  return (
    <>
      <text
        x={x}
        y={y}
        textAnchor="middle"
        fill={fill}
        fontSize={fontSize}
        role="button"
        tabIndex={0}
        aria-label="Nama disensor. Login untuk melihat."
        style={{ cursor: 'pointer' }}
        onMouseEnter={(event) => showFrom(event.currentTarget)}
        onMouseMove={(event) =>
          setPos({ x: event.clientX, y: event.clientY + 12 })
        }
        onMouseLeave={() => setPos(null)}
        onFocus={(event) => showFrom(event.currentTarget)}
        onBlur={() => setPos(null)}
        onClick={onLogin}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onLogin();
          }
        }}
      >
        {censorName(text)}
      </text>
      {pos && (
        <Portal>
          <Box
            position="fixed"
            left={pos.x}
            top={pos.y}
            transform="translate(-50%, 6px)"
            bg={bg}
            color={color}
            border="1px solid"
            borderColor={borderColor}
            borderRadius="md"
            boxShadow="lg"
            px={3}
            py={1.5}
            fontSize="xs"
            fontWeight={500}
            whiteSpace="nowrap"
            pointerEvents="none"
            zIndex="popover"
          >
            Login untuk melihat
          </Box>
        </Portal>
      )}
    </>
  );
};
