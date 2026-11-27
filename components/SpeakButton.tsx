'use client';

import { useSyncExternalStore } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const NO_SUPPORT = 'Trình duyệt này không hỗ trợ phát âm';
const NO_VOICE = 'Máy chưa có giọng đọc tiếng Nhật';

const findJapaneseVoice = (voices: SpeechSynthesisVoice[]) =>
  voices.find((voice) => voice.lang.toLowerCase().startsWith('ja'));

function subscribe(onChange: () => void) {
  window.speechSynthesis?.addEventListener('voiceschanged', onChange);
  return () =>
    window.speechSynthesis?.removeEventListener('voiceschanged', onChange);
}

function getUnavailableReason(): string | null {
  if (!window.speechSynthesis) return NO_SUPPORT;
  const voices = window.speechSynthesis.getVoices();
  // Danh sách rỗng có thể là chưa tải xong, nên vẫn cho bấm thử
  return voices.length > 0 && !findJapaneseVoice(voices) ? NO_VOICE : null;
}

function speak(text: string) {
  const synth = window.speechSynthesis;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'ja-JP';
  const voice = findJapaneseVoice(synth.getVoices());
  if (voice) utterance.voice = voice;
  utterance.rate = 0.9;
  utterance.onerror = (event) => {
    if (event.error === 'canceled' || event.error === 'interrupted') return;
    toast.error('Không phát âm được trên máy này');
  };
  synth.cancel();
  synth.speak(utterance);
}

export function SpeakButton({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const reason = useSyncExternalStore(
    subscribe,
    getUnavailableReason,
    () => null,
  );
  const Icon = reason ? VolumeX : Volume2;

  return (
    <button
      type="button"
      aria-label={`Phát âm ${text}`}
      aria-disabled={!!reason}
      title={reason ?? 'Phát âm'}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full p-1.5 text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:hover:bg-slate-700 dark:hover:text-slate-100 cursor-pointer',
        reason && 'opacity-40 cursor-not-allowed',
        className,
      )}
      // Không giữ focus sau khi click, để phím Space vẫn lật được flashcard
      onMouseDown={(e) => e.preventDefault()}
      // Không cho phím tắt của trang chặn Enter/Space khi đang focus nút
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') e.stopPropagation();
      }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (reason) toast.error(reason);
        else speak(text);
      }}
    >
      <Icon className="w-[1em] h-[1em]" />
    </button>
  );
}
