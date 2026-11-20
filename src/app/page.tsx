'use client';

import { Box, Image } from '@chakra-ui/react';
import { useEffect, useMemo, useState } from 'react';

import OnlineNow from '~/lib/components/OnlineNow';
import {
  POSKU_SUGGESTION_POOL,
  mixSuggestions,
} from '~/lib/data/chatSuggestions';
import rawKalender from '~/lib/data/kalender_posku.json';
import { listEvents, listNews } from '~/lib/services/contentService';
import type { EventItem } from '~/lib/types/event';
import type { NewsItem } from '~/lib/types/news';
import type { KalenderData } from '~/lib/utils/kalender';
import { upcomingEvents } from '~/lib/utils/kalender';

import DataChatBox from './components/DataChatBox';
import HomeAmal from './components/home/HomeAmal';
import HomeClose from './components/home/HomeClose';
import HomeHero from './components/home/HomeHero';
import HomeSection from './components/home/HomeSection';
import KabarFeed from './components/home/KabarFeed';
import LayananChapters from './components/home/LayananChapters';
import KalenderAgenda from './components/KalenderAgenda';

/*
 * Beranda (taste-skill 2.5): kind service · palet dari logo POSKU (oranye
 * #EE8A2A) + cokelat Kuttab (#3A2A23), alasan: warna lembaga sendiri dari
 * logo & kalender cetak KAF · huruf red-hat · hero split (versi ponsel:
 * kolom aplikasi 640px) · momen pinned-chapters (Layanan) · close-type ·
 * footer-dark · ritme space · tombol arrow.
 */

function useHomeContent() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    Promise.allSettled([listNews(), listEvents()]).then(([n, e]) => {
      if (n.status === 'fulfilled') setNews(n.value);
      if (e.status === 'fulfilled') setEvents(e.value);
      setLoading(false);
    });
  }, []);
  return { news, events, loading };
}

function useChatSuggestions(
  today: Date | null,
  nextAgendaName: string | undefined,
  events: EventItem[]
) {
  // Urutan tetap saat render server, lalu diacak di klien + 1–2 pertanyaan
  // dinamis dari agenda/acara terdekat.
  const [list, setList] = useState<string[]>(() =>
    mixSuggestions(POSKU_SUGGESTION_POOL, [], false)
  );
  useEffect(() => {
    if (!today) return;
    const dynamic: string[] = [];
    if (nextAgendaName)
      dynamic.push(`Kapan ${nextAgendaName} dan apa kegiatannya?`);
    const nextEvent = events
      .filter((e) => new Date(e.startDate).getTime() >= today.getTime())
      .sort(
        (a, b) =>
          new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
      )[0];
    if (nextEvent) dynamic.push(`Apa detail acara ${nextEvent.title}?`);
    setList(mixSuggestions(POSKU_SUGGESTION_POOL, dynamic));
  }, [today, nextAgendaName, events]);
  return list;
}

const Home = () => {
  const { news, events, loading } = useHomeContent();

  // `today` dihitung setelah mount agar render server (UTC) dan klien
  // konsisten — menghindari hydration mismatch.
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => {
    setToday(new Date());
  }, []);

  const kalender = useMemo(() => {
    const data = rawKalender as KalenderData;
    const upcoming = today ? upcomingEvents(data.events, today, 4) : [];
    return { data, upcoming };
  }, [today]);

  const suggestions = useChatSuggestions(
    today,
    kalender.upcoming[0]?.name,
    events
  );

  return (
    <Box w="100%">
      <HomeHero next={kalender.upcoming[0]} />

      <HomeSection
        id="agenda"
        title="Agenda POSKU yang akan datang"
        lead="Kajian, rapat, dan libur Kuttab, diurut dari yang paling dekat."
      >
        <Image
          src="/images/home/mukhayam.jpg"
          alt="Santri mendengarkan arahan saat mukhayam di bumi perkemahan"
          w="100%"
          sx={{ aspectRatio: '16 / 7' }}
          objectFit="cover"
          objectPosition="50% 70%"
          borderRadius="card"
          mb={5}
        />
        <KalenderAgenda
          upcoming={kalender.upcoming}
          ongoing={kalender.data.ongoing_programs}
          today={today}
        />
      </HomeSection>

      <HomeSection
        id="layanan"
        title="Layanan POSKU untuk wali, santri, dan komunitas"
        lead="Tiga pintu masuk, sesuai keperluan Anda."
      >
        <LayananChapters />
      </HomeSection>

      <HomeSection
        id="kabar"
        title="Kabar dan kegiatan POSKU"
        lead="Berita terbaru dan kegiatan yang sudah berjalan."
      >
        <KabarFeed news={news} events={events} loading={loading} />
      </HomeSection>

      <HomeSection
        id="amal"
        title="Amal POSKU yang sedang berjalan"
        lead="Ikut berwakaf dan bersedekah lewat program yang dikelola POSKU."
      >
        <HomeAmal />
      </HomeSection>

      <HomeClose online={<OnlineNow />} />

      {/* Chat informasi publik POSKU (RAG: modul, kalender, konten situs) */}
      <DataChatBox
        api="/api/chat/posku"
        requireLogin
        title="TanyaPOSKU"
        assistantLabel="Asisten Informasi POSKU"
        introLine="Tanya kurikulum, kalender & konten"
        hint="Tanyakan seputar Modul Kuttab & Madrasah, kalender & jadwal kegiatan, donasi/amal, berita, podcast, atau konten POSKU lainnya."
        placeholder="Tanya soal kurikulum, jadwal, kegiatan…"
        showCount={false}
        loadingSteps={[
          'Mencari informasi terkait...',
          'Merangkum dari modul & kalender...',
          'Menyusun jawaban...',
        ]}
        suggestions={suggestions}
      />
    </Box>
  );
};

export default Home;
