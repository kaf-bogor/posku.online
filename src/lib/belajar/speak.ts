import { useEffect, useState } from 'react';

/** Bacakan teks dengan suara bahasa Indonesia bila browser mendukung. */
export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speak(text: string, rate = 0.9): void {
  if (!canSpeak()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'id-ID';
  u.rate = rate;
  const voice = synth.getVoices().find((v) => v.lang.startsWith('id'));
  if (voice) u.voice = voice;
  synth.speak(u);
}

/** Versi hook agar render server & klien pertama tetap sama. */
export function useCanSpeak(): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => setOk(canSpeak()), []);
  return ok;
}
