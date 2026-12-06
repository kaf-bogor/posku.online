'use client';

import {
  Box,
  Button,
  HStack,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalHeader,
  ModalOverlay,
  Text,
  useColorModeValue,
  useDisclosure,
} from '@chakra-ui/react';
import { useState } from 'react';

import type { VideoKonsep, Visual } from '~/lib/types/belajar';

import { KEYFRAMES_CSS } from './anim';
import {
  VisualBenda,
  VisualGarisBilangan,
  VisualKalimat,
  VisualLangit,
  VisualPasanganBilangan,
  VisualTumbuhBiji,
} from './VisualDasar';
import VisualKpkFpb from './VisualKpkFpb';
import {
  VisualDiagram,
  VisualKartu,
  VisualNilaiTempat,
  VisualPasangan,
  VisualSukuKata,
} from './VisualLain';
import {
  VisualBagi,
  VisualBangun,
  VisualBersusun,
  VisualFaktor,
  VisualKali,
  VisualKelipatan,
  VisualKembalian,
  VisualKuadrat,
  VisualPersegi,
  VisualTangga,
  VisualTukar,
  VisualUang,
} from './VisualMatematika';

const JUDUL_VIDEO: Record<VideoKonsep, string> = {
  kpk: 'Cara mencari KPK',
  fpb: 'Cara mencari FPB',
  'luas-keliling': 'Luas dan keliling',
  'pangkat-2': 'Bilangan pangkat 2',
  'tangga-satuan': 'Tangga satuan',
  'nilai-tempat': 'Nilai tempat',
  'suku-kata': 'Suku kata',
  'proses-hujan': 'Proses terjadinya hujan',
  'perubahan-wujud': 'Perubahan wujud benda',
};

function IsiMatematika({ v }: { v: Visual }) {
  switch (v.type) {
    case 'kelipatan':
      return <VisualKelipatan a={v.a} b={v.b} />;
    case 'faktor':
      return <VisualFaktor a={v.a} b={v.b} />;
    case 'kpkFpb':
      return <VisualKpkFpb a={v.a} b={v.b} cari={v.cari} />;
    case 'bersusun':
      return <VisualBersusun a={v.a} b={v.b} op={v.op} />;
    case 'kali':
      return <VisualKali a={v.a} b={v.b} />;
    case 'bagi':
      return <VisualBagi a={v.a} b={v.b} />;
    case 'uang':
      return <VisualUang items={v.items} />;
    case 'kembalian':
      return <VisualKembalian harga={v.harga} bayar={v.bayar} />;
    case 'tukar':
      return <VisualTukar besar={v.besar} kecil={v.kecil} />;
    case 'tangga':
      return <VisualTangga tangga={v.tangga} dari={v.dari} ke={v.ke} n={v.n} />;
    case 'persegi':
      return <VisualPersegi p={v.p} l={v.l} mode={v.mode} />;
    case 'kuadrat':
      return <VisualKuadrat n={v.n} />;
    case 'bangun':
      return <VisualBangun nama={v.nama} />;
    case 'garisBilangan':
      return <VisualGarisBilangan angka={v.angka} sorot={v.sorot} />;
    case 'pasanganBilangan':
      return <VisualPasanganBilangan total={v.total} a={v.a} />;
    case 'benda':
      return <VisualBenda a={v.a} b={v.b} op={v.op} emoji={v.emoji} />;
    default:
      return null;
  }
}

function IsiLain({ v }: { v: Visual }) {
  switch (v.type) {
    case 'nilaiTempat':
      return <VisualNilaiTempat n={v.n} sorot={v.sorot} />;
    case 'sukuKata':
      return <VisualSukuKata kata={v.kata} />;
    case 'diagram':
      return <VisualDiagram nama={v.nama} sorot={v.sorot} />;
    case 'pasangan':
      return <VisualPasangan kiri={v.kiri} kanan={v.kanan} relasi={v.relasi} />;
    case 'kartu':
      return <VisualKartu emoji={v.emoji} teks={v.teks} />;
    case 'kalimat':
      return <VisualKalimat bagian={v.bagian} judul={v.judul} />;
    case 'langit':
      return <VisualLangit sorot={v.sorot} />;
    case 'tumbuhBiji':
      return <VisualTumbuhBiji sorot={v.sorot} />;
    default:
      return null;
  }
}

function Isi({ v }: { v: Visual }) {
  return IsiMatematika({ v }) ?? IsiLain({ v });
}

/** Penjelasan bergambar (beranimasi) + tombol video konsep Manim. */
export default function SoalVisual({
  visual,
  video,
}: {
  visual?: Visual;
  video?: VideoKonsep;
}) {
  const [putar, setPutar] = useState(0);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const bg = useColorModeValue('gray.50', 'blackAlpha.300');

  if (!visual && !video) return null;

  return (
    <Box className="sv-root" mt={4}>
      <style>{KEYFRAMES_CSS}</style>
      {visual && (
        <Box bg={bg} borderRadius="xl" p={{ base: 3, md: 4 }}>
          <HStack justify="space-between" mb={3}>
            <Text fontSize="sm" fontWeight={800}>
              👀 Lihat caranya
            </Text>
            <Button
              size="xs"
              variant="ghost"
              onClick={() => setPutar((n) => n + 1)}
            >
              ↻ Putar ulang
            </Button>
          </HStack>
          <Box key={putar}>
            <Isi v={visual} />
          </Box>
        </Box>
      )}

      {video && (
        <>
          <Button
            mt={3}
            size="sm"
            w="full"
            colorScheme="purple"
            variant="outline"
            onClick={onOpen}
          >
            🎬 Tonton video: {JUDUL_VIDEO[video]}
          </Button>
          <Modal isOpen={isOpen} onClose={onClose} size="xl" isCentered>
            <ModalOverlay />
            <ModalContent mx={3} overflow="hidden">
              <ModalHeader fontSize="md">🎬 {JUDUL_VIDEO[video]}</ModalHeader>
              <ModalCloseButton />
              <ModalBody p={0} bg="black">
                {isOpen && (
                  <Box
                    as="video"
                    src={`/belajar-video/${video}.mp4`}
                    controls
                    autoPlay
                    playsInline
                    w="100%"
                    display="block"
                  />
                )}
              </ModalBody>
            </ModalContent>
          </Modal>
        </>
      )}
    </Box>
  );
}
