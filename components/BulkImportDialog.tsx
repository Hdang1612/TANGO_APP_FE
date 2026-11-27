'use client';

import { useState } from 'react';
import { ClipboardPaste } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { parseVocabulary, ParsedVocabulary } from '@/lib/parseVocabulary';

export function BulkImportDialog({
  onImport,
}: {
  onImport: (items: ParsedVocabulary[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const { items, errors } = parseVocabulary(text);

  const handleImport = () => {
    onImport(items);
    setText('');
    setOpen(false);
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        className="gap-2 cursor-pointer"
      >
        <ClipboardPaste className="w-4 h-4" />
        Dán danh sách
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Dán danh sách từ vựng</DialogTitle>
            <DialogDescription>
              Mỗi dòng một từ: tiếng Nhật, nghĩa, Hán Việt (không bắt buộc).
              Cách nhau bằng Tab (copy từ Excel, Google Sheets) hoặc dấu |
            </DialogDescription>
          </DialogHeader>

          <textarea
            aria-label="Danh sách từ vựng"
            rows={10}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={
              'せわ　世話 | Sự chăm sóc | THẾ THOẠI\nかてい　家庭 | Gia đình'
            }
            className="w-full min-w-0 max-h-64 rounded-lg border border-slate-300 bg-white p-3 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
          />

          {text.trim() && (
            <div aria-live="polite" className="space-y-1 text-sm">
              <p className="font-medium">
                Đọc được {items.length} từ
                {errors.length > 0 && `, ${errors.length} dòng lỗi (sẽ bỏ qua)`}
              </p>
              {errors.length > 0 && (
                <ul className="max-h-28 overflow-y-auto text-red-600">
                  {errors.map((error) => (
                    <li key={error.line} className="truncate">
                      Dòng {error.line}: {error.reason} ({error.content})
                    </li>
                  ))}
                </ul>
              )}
              {items.length > 0 && (
                <ul className="max-h-28 overflow-y-auto text-slate-500">
                  {items.map((item, index) => (
                    <li key={index} className="truncate">
                      {item.japanese} → {item.vietnamese}
                      {item.hanViet && ` (${item.hanViet})`}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Hủy
            </Button>
            <Button
              type="button"
              onClick={handleImport}
              disabled={items.length === 0}
            >
              Thêm {items.length} từ vào bài
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
