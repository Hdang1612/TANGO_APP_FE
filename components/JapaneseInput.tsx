'use client';

import { useRef, useSyncExternalStore } from 'react';
import { romajiToKana } from '@/lib/kana';
import { cn } from '@/lib/utils';

const STORAGE_KEY = 'tango.romajiToKana';
// Chữ latin có dấu (ư, ơ, đ, á...): thường do đang bật bộ gõ tiếng Việt
const VIETNAMESE = /[\u00c0-\u024f\u0300-\u036f\u1e00-\u1eff]/;
const listeners = new Set<() => void>();
let memoryValue = true; // dùng khi trình duyệt chặn localStorage

function readEnabled(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return memoryValue;
  }
}

function writeEnabled(enabled: boolean) {
  memoryValue = enabled;
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
  } catch {}
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

type JapaneseInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'value' | 'onChange'
> & {
  value: string;
  onValueChange: (value: string) => void;
  inputRef?: React.Ref<HTMLInputElement>;
};

/** Ô nhập tiếng Nhật: gõ romaji tự chuyển sang hiragana */
export function JapaneseInput({
  value,
  onValueChange,
  inputRef,
  className,
  ...props
}: JapaneseInputProps) {
  const enabled = useSyncExternalStore(subscribe, readEnabled, () => true);
  // Đang dùng bộ gõ tiếng Nhật thật thì không can thiệp
  const composing = useRef(false);

  const handleChange = (input: HTMLInputElement) => {
    const raw = input.value;
    if (!enabled || composing.current) return onValueChange(raw);

    const converted = romajiToKana(raw);
    if (converted !== raw) {
      // Giữ con trỏ đúng chỗ khi sửa ở giữa câu
      const fromEnd = raw.length - (input.selectionStart ?? raw.length);
      input.value = converted;
      const caret = Math.max(0, converted.length - fromEnd);
      input.setSelectionRange(caret, caret);
    }
    onValueChange(converted);
  };

  return (
    <div className="flex-1 min-w-0">
      <div className="relative flex">
        <input
          {...props}
          ref={inputRef}
          type="text"
          value={value}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          onChange={(e) => handleChange(e.currentTarget)}
          onCompositionStart={() => (composing.current = true)}
          onCompositionEnd={(e) => {
            composing.current = false;
            // Soạn xong mới chuyển (Unikey, ibus...)
            handleChange(e.currentTarget);
          }}
          // pr-14 đặt sau để chữ không chui dưới nút あ
          className={cn('w-full', className, 'pr-14')}
        />
        <button
          type="button"
          aria-pressed={enabled}
          aria-label="Tự chuyển romaji sang hiragana"
          title={
            enabled
              ? 'Đang chuyển romaji sang hiragana. Bấm để tắt'
              : 'Bấm để bật chuyển romaji sang hiragana'
          }
          // Giữ focus ở ô nhập
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => writeEnabled(!enabled)}
          className={cn(
            'absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-sm font-bold cursor-pointer',
            enabled
              ? 'bg-blue-600 text-white'
              : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
          )}
        >
          {enabled ? 'あ' : 'A'}
        </button>
      </div>
      {enabled && VIETNAMESE.test(value) && (
        <p role="alert" className="mt-1.5 text-xs text-amber-600">
          Đang bật bộ gõ tiếng Việt? Hãy chuyển sang bàn phím US.
        </p>
      )}
    </div>
  );
}
