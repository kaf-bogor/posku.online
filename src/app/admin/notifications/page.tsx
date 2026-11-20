'use client';

import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Heading,
  Input,
  Text,
  Textarea,
  VStack,
  useColorModeValue,
  useToast,
} from '@chakra-ui/react';
import { useContext, useState } from 'react';

import { AppContext } from '~/lib/context/app';
import useAuth from '~/lib/hooks/useAuth';

export default function AdminNotificationsPage() {
  useAuth('admin');
  const toast = useToast();
  const { bgColor, borderColor } = useContext(AppContext);
  const titleColor = useColorModeValue('gray.800', 'white');
  const muted = useColorModeValue('gray.500', 'gray.400');

  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    body: '',
    url: '/',
    icon: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/push/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title.trim(),
          body: form.body.trim(),
          url: form.url.trim() || '/',
          icon: form.icon.trim() || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        sent?: number;
        total?: number;
        failed?: number;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      toast({
        title: 'Notifikasi dikirim',
        description: `${data.sent ?? 0} dari ${data.total ?? 0} perangkat terkirim, ${data.failed ?? 0} gagal.`,
        status: 'success',
        duration: 6000,
        isClosable: true,
      });
    } catch (err) {
      toast({
        title: 'Gagal mengirim',
        description: err instanceof Error ? err.message : 'Terjadi kesalahan',
        status: 'error',
        duration: 6000,
        isClosable: true,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <VStack align="stretch" spacing={6}>
      <Box>
        <Heading size="lg" color={titleColor}>
          Kirim Notifikasi
        </Heading>
        <Text color={muted} fontSize="sm" mt={1}>
          Kirim push notification ke semua perangkat yang sudah berlangganan.
        </Text>
      </Box>

      <Box
        p={5}
        bg={bgColor}
        borderWidth="1px"
        borderColor={borderColor}
        borderRadius="xl"
        shadow="sm"
      >
        <form onSubmit={handleSubmit}>
          <VStack align="stretch" spacing={4}>
            <FormControl isRequired>
              <FormLabel>Judul</FormLabel>
              <Input
                value={form.title}
                placeholder="cth: Kajian Bulanan Orang Tua"
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </FormControl>

            <FormControl>
              <FormLabel>Isi notifikasi</FormLabel>
              <Textarea
                value={form.body}
                rows={4}
                maxLength={300}
                placeholder="Ringkasan singkat (maks. 300 karakter)"
                onChange={(e) => setForm({ ...form, body: e.target.value })}
              />
            </FormControl>

            <FormControl>
              <FormLabel>Tautan saat notifikasi diklik</FormLabel>
              <Input
                value={form.url}
                placeholder="/events"
                onChange={(e) => setForm({ ...form, url: e.target.value })}
              />
            </FormControl>

            <FormControl>
              <FormLabel>URL ikon (opsional)</FormLabel>
              <Input
                value={form.icon}
                placeholder="https://..."
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
              />
            </FormControl>

            <Button
              colorScheme="green"
              type="submit"
              isLoading={saving}
              loadingText="Mengirim..."
              alignSelf="flex-end"
            >
              Kirim ke Semua
            </Button>
          </VStack>
        </form>
      </Box>
    </VStack>
  );
}
