import { convertToModelMessages, type UIMessage } from 'ai';

import {
  MAX_MESSAGE_CHARS,
  MAX_MESSAGES,
  chatWorkerHeaders,
  requireGoogleUser,
} from '~/lib/auth/chatGate';

export const maxDuration = 60;

const RAG_DOCS_URL =
  process.env.POSKU_RAG_DOCS_URL || 'https://posku-rag-docs.kubido.workers.dev';

type SimpleMessage = { role: 'user' | 'assistant' | 'system'; content: string };

function uiToSimple(messages: UIMessage[]): SimpleMessage[] {
  return messages.map((m) => {
    const text = (m.parts ?? [])
      .filter((p) => p.type === 'text' && 'text' in p)
      .map((p) => (p as { text: string }).text)
      .join(' ')
      .trim();
    return { role: m.role as 'user' | 'assistant', content: text };
  });
}

export async function POST(req: Request) {
  // Hanya pengguna yang login dengan akun Google (akun apa saja).
  if (!(await requireGoogleUser())) {
    return new Response('Silakan masuk dengan akun Google.', { status: 401 });
  }

  let messages: UIMessage[];
  try {
    const body = (await req.json()) as { messages?: unknown };
    if (!Array.isArray(body.messages)) throw new Error('bad body');
    messages = (body.messages as UIMessage[]).slice(-MAX_MESSAGES);
  } catch {
    return new Response('Bad Request', { status: 400 });
  }

  const modelMessages = await convertToModelMessages(messages);

  // Kirim pesan (format model) ke Worker yg menjalankan retrieval + LLM Cloudflare
  const simple = modelMessages.map((m) => {
    let content = '';
    if (typeof m.content === 'string') content = m.content;
    else if (Array.isArray(m.content)) {
      content = m.content
        .map((p) => (p.type === 'text' ? p.text : ''))
        .join(' ');
    }
    return {
      role: m.role === 'user' ? 'user' : 'assistant',
      content: content.slice(0, MAX_MESSAGE_CHARS),
    };
  });

  let text = '';
  try {
    const res = await fetch(`${RAG_DOCS_URL}/api/chat`, {
      method: 'POST',
      headers: chatWorkerHeaders(),
      body: JSON.stringify({ messages: simple }),
    });
    if (!res.ok) throw new Error(`Worker error: ${res.status}`);
    const body = (await res.json()) as { text?: string };
    text = body.text || '';
  } catch {
    // fallback: gunakan pesan terakhir user utk tidak error di UI
    const lastUser = uiToSimple(messages)
      .reverse()
      .find((m) => m.role === 'user');
    text = `Maaf, layanan tanya informasi sedang tidak dapat diakses. Pertanyaan Anda: "${lastUser?.content ?? ''}"`;
  }

  // TextStreamChatTransport mengharapkan teks polos sebagai respons
  return new Response(text, {
    status: 200,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
