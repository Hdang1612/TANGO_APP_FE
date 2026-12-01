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

const CANCEL_DELAY_MS = 100;
const START_TIMEOUT_MS = 5000;
const HINT =
  'Kiểm tra âm lượng, công tắc im lặng và giọng đọc tiếng Nhật của máy';

// Giữ tham chiếu, nếu không trình duyệt có thể dọn câu đang đọc giữa chừng
let current: SpeechSynthesisUtterance | null = null;
let delayTimer: number | undefined;
let startTimer: number | undefined;

function reportFailure(code: string) {
  toast.error('Không phát âm được trên máy này', {
    id: 'speak-error',
    description: `${HINT} (mã lỗi: ${code})`,
  });
}

function startSpeaking(text: string, useVoice: boolean) {
  const synth = window.speechSynthesis;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'ja-JP';
  const voice = useVoice ? findJapaneseVoice(synth.getVoices()) : undefined;
  if (voice) utterance.voice = voice;
  utterance.rate = 0.9;

  // Bỏ qua sự kiện của câu cũ đã bị thay bằng câu mới
  const settle = () => {
    if (current !== utterance) return false;
    window.clearTimeout(startTimer);
    return true;
  };
  utterance.onstart = settle;
  utterance.onend = settle;
  utterance.onerror = (event) => {
    if (!settle()) return;
    if (event.error === 'canceled' || event.error === 'interrupted') return;
    // Giọng có trong danh sách nhưng không dùng được: để máy tự chọn
    if (voice) startSpeaking(text, false);
    else reportFailure(event.error);
  };

  current = utterance;
  window.clearTimeout(startTimer);
  startTimer = window.setTimeout(
    () => reportFailure('timeout'),
    START_TIMEOUT_MS,
  );
  // Safari có thể kẹt ở trạng thái tạm dừng sau khi chuyển tab
  synth.resume();
  synth.speak(utterance);
}

function speak(text: string) {
  const synth = window.speechSynthesis;
  window.clearTimeout(delayTimer);
  window.clearTimeout(startTimer);
  current = null;

  // Bình thường đọc ngay trong lúc bấm, iOS yêu cầu như vậy
  if (!synth.speaking && !synth.pending) return startSpeaking(text, true);

  // WebKit có thể nuốt mất speak() gọi ngay sau cancel()
  synth.cancel();
  delayTimer = window.setTimeout(
    () => startSpeaking(text, true),
    CANCEL_DELAY_MS,
  );
}

export function SpeakButton({
  text,
  label,
  className,
}: {
  text: string;
  /** Dùng khi không được để lộ chữ sẽ đọc */
  label?: string;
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
      aria-label={label ?? `Phát âm ${text}`}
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
