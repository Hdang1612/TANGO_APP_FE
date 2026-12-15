'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useGrammarStore } from '@/store/useGrammarStore';
import { Grammar, GrammarGroup } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  PlusCircle,
  Edit2,
  Trash2,
  ChevronDown,
  ChevronRight,
  FolderPlus,
  Tag,
  ListChecks,
  Shuffle,
  Layers,
} from 'lucide-react';
import { toast } from 'sonner';
import { Pagination } from '@/components/ui/pagination';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { SpeakButton } from '@/components/SpeakButton';
import { GridSkeleton } from '@/components/GridSkeleton';
import { EmptyState } from '@/components/EmptyState';
import { NoResults, SearchBox, useSearchFilter } from '@/components/SearchBox';
import { grammarFields } from '@/lib/searchText';
import { useFocusItem } from '@/lib/useFocusItem';
import { useIsAdmin } from '@/store/useAuthStore';

// ─── Grammar Card ─────────────────────────────────────────────────────────────

function GrammarCard({
  grammar,
  onDelete,
  defaultExpanded = false,
}: {
  grammar: Grammar;
  onDelete: (id: string) => void;
  /** Mở sẵn, dùng khi đến từ kết quả tìm kiếm */
  defaultExpanded?: boolean;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const isAdmin = useIsAdmin();
  const examples =
    (grammar.examples as { japanese: string; vietnamese?: string }[]) || [];

  return (
    <div
      data-focus-id={grammar.id}
      className="rise self-start overflow-hidden rounded-2xl border bg-card transition-shadow hover:shadow-md"
    >
      <div className="flex items-start gap-2 p-4">
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className="min-w-0 flex-1 cursor-pointer text-left"
        >
          <span className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-green-100 px-2.5 py-0.5 font-bold text-green-800 dark:bg-green-950/60 dark:text-green-300">
              {grammar.name}
            </span>
            {grammar.group && (
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                {grammar.group.name}
              </span>
            )}
          </span>
          <span
            className={`mt-1.5 block text-sm text-muted-foreground ${
              expanded ? 'whitespace-pre-wrap' : 'line-clamp-2'
            }`}
          >
            {grammar.usage}
          </span>
        </button>
        {isAdmin && (
          <>
            <Link href={`/grammar/${grammar.id}/edit`}>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Chỉnh sửa ngữ pháp"
                title="Chỉnh sửa ngữ pháp"
                className="text-muted-foreground"
              >
                <Edit2 className="size-3.5" />
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Xóa ngữ pháp"
              title="Xóa ngữ pháp"
              className="text-muted-foreground hover:text-red-600"
              onClick={() => onDelete(grammar.id)}
            >
              <Trash2 className="size-3.5" />
            </Button>
          </>
        )}
        <ChevronDown
          aria-hidden
          className={`mt-1 size-4 shrink-0 text-muted-foreground transition-transform duration-300 ${
            expanded ? 'rotate-180' : ''
          }`}
        />
      </div>

      {/* Hàng lưới 0fr -> 1fr để mở ra mượt mà không cần biết chiều cao */}
      <div
        inert={!expanded}
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${
          expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        <div className="overflow-hidden">
          <div className="space-y-3 border-t px-4 pt-3 pb-4">
            {grammar.structure && (
              <div>
                <p className="mb-1.5 text-xs font-semibold text-muted-foreground uppercase">
                  Cấu trúc / Cách chia
                </p>
                <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 font-mono text-sm whitespace-pre-wrap text-amber-800 dark:border-amber-900 dark:bg-amber-950/20 dark:text-amber-300">
                  {grammar.structure}
                </p>
              </div>
            )}
            {examples.length > 0 && (
              <div>
                <p className="mb-1.5 text-xs font-semibold text-muted-foreground uppercase">
                  Ví dụ ({examples.length})
                </p>
                <ol className="space-y-2">
                  {examples.map((example, i) => (
                    <li
                      key={i}
                      className="flex items-center gap-3 rounded-xl bg-muted p-3"
                    >
                      <span className="text-xs font-bold text-green-700 dark:text-green-400">
                        {i + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{example.japanese}</p>
                        {example.vietnamese && (
                          <p className="mt-0.5 text-sm text-muted-foreground">
                            {example.vietnamese}
                          </p>
                        )}
                      </div>
                      {example.japanese && (
                        <SpeakButton text={example.japanese} />
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Group Form Dialog ────────────────────────────────────────────────────────

function GroupFormDialog({
  open,
  onClose,
  editGroup,
}: {
  open: boolean;
  onClose: () => void;
  editGroup: GrammarGroup | null;
}) {
  const { createGrammarGroup, updateGrammarGroup } = useGrammarStore();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  // Mở hộp thoại hoặc đổi nhóm thì nạp lại ô nhập, ngay trong lúc render
  const [source, setSource] = useState({ editGroup, open });
  if (source.editGroup !== editGroup || source.open !== open) {
    setSource({ editGroup, open });
    setName(editGroup?.name ?? '');
    setDescription(editGroup?.description ?? '');
  }

  const [saving, setSaving] = useState(false);
  const handleSubmit = async () => {
    if (!name.trim()) return toast.error('Vui lòng nhập tên nhóm');
    if (saving) return;
    setSaving(true);
    const data = {
      name: name.trim(),
      description: description.trim() || undefined,
    };
    try {
      if (editGroup) await updateGrammarGroup(editGroup.id, data);
      else await createGrammarGroup(data);
      onClose();
    } catch {
      // store đã báo lỗi
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {editGroup ? 'Chỉnh sửa nhóm ngữ pháp' : 'Tạo nhóm ngữ pháp mới'}
          </DialogTitle>
          <DialogDescription>
            Phân loại các mẫu ngữ pháp có cùng tính chất hoặc chủ đề liên quan.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="groupName">
              Tên nhóm <span className="text-red-500">*</span>
            </Label>
            <Input
              id="groupName"
              placeholder="vd: Mẫu câu giả định, Nguyên nhân - Lý do..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="groupDesc">Mô tả (Tùy chọn)</Label>
            <Input
              id="groupDesc"
              placeholder="vd: Các cấu trúc biểu thị nếu, giả sử trong tiếng Nhật"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={onClose}
            className="cursor-pointer"
          >
            Hủy
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={saving}
            className="bg-green-600 hover:bg-green-700 text-white gap-2 cursor-pointer"
          >
            {editGroup ? 'Lưu thay đổi' : 'Tạo nhóm'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function GrammarTab({ focusId }: { focusId?: string }) {
  const isAdmin = useIsAdmin();
  const {
    grammars,
    grammarGroups,
    isLoading,
    fetchGrammarGroups,
    deleteGrammar,
    deleteGrammarGroup,
  } = useGrammarStore();

  const { query, setQuery, matcher } = useSearchFilter();
  const [view, setView] = useState<'all' | 'grouped'>('grouped');
  const [filterGroup, setFilterGroup] = useState<string>('all');
  const [groupDialogOpen, setGroupDialogOpen] = useState(false);
  const [editGroup, setEditGroup] = useState<GrammarGroup | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'grammar' | 'group';
    id: string;
  } | null>(null);
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(
    new Set(),
  );

  // Pagination states
  const [allPage, setAllPage] = useState(1);
  const allPageSize = 10;
  const [groupPageOverride, setGroupPage] = useState<number | null>(null);
  const groupPageSize = 5;

  useEffect(() => {
    fetchGrammarGroups();
  }, [fetchGrammarGroups]);

  const toggleGroup = (id: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === 'grammar') {
      await deleteGrammar(deleteTarget.id);
    } else {
      await deleteGrammarGroup(deleteTarget.id);
      const nextTotal = grammarGroups.length - 1;
      const maxPage = Math.max(1, Math.ceil(nextTotal / groupPageSize));
      if (groupPage > maxPage) {
        setGroupPage(maxPage);
      }
    }
    setDeleteTarget(null);
  };

  const matches = (grammar: Grammar) =>
    !matcher || matcher(grammarFields(grammar));
  // Gõ trúng tên nhóm thì hiện cả nhóm, không thì chỉ hiện mẫu khớp
  const groupMatches = (group: GrammarGroup) =>
    !!matcher && matcher([group.name, group.description]);
  const grammarsOf = (group: GrammarGroup) =>
    groupMatches(group) ? group.grammars : group.grammars.filter(matches);
  const visibleGroups = matcher
    ? grammarGroups.filter(
        (group) => groupMatches(group) || group.grammars.some(matches),
      )
    : grammarGroups;
  const searchedGrammars = grammars.filter(matches);
  // Đến từ kết quả tìm kiếm thì mở đúng trang nhóm có mục đó
  const focusGroupIndex = focusId
    ? visibleGroups.findIndex((group) =>
        group.grammars.some((item) => item.id === focusId),
      )
    : -1;
  const groupPage =
    groupPageOverride ??
    (focusGroupIndex >= 0
      ? Math.floor(focusGroupIndex / groupPageSize) + 1
      : 1);
  useFocusItem(!isLoading && grammars.length > 0);
  const changeQuery = (value: string) => {
    setQuery(value);
    setAllPage(1);
    setGroupPage(1);
  };

  // Filtered grammars for "all" view
  const filteredGrammars =
    filterGroup === 'all'
      ? searchedGrammars
      : filterGroup === 'none'
        ? searchedGrammars.filter((g) => !g.groupId)
        : searchedGrammars.filter((g) => g.groupId === filterGroup);

  const totalAllItems = filteredGrammars.length;
  const totalAllPages = Math.max(1, Math.ceil(totalAllItems / allPageSize));
  const paginatedAllGrammars = filteredGrammars.slice(
    (allPage - 1) * allPageSize,
    allPage * allPageSize,
  );

  // Group pagination
  const totalGroupItems = visibleGroups.length;
  const totalGroupPages = Math.max(
    1,
    Math.ceil(totalGroupItems / groupPageSize),
  );
  const paginatedGroups = visibleGroups.slice(
    (groupPage - 1) * groupPageSize,
    groupPage * groupPageSize,
  );

  // Ungrouped grammars
  const ungroupedGrammars = searchedGrammars.filter((g) => !g.groupId);

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight md:text-3xl">
            Ngữ pháp
          </h1>
          <p className="mt-1 text-sm text-muted-foreground md:text-base">
            Các mẫu ngữ pháp tiếng Nhật theo nhóm chủ đề.
          </p>
        </div>
        <div
          className="grid w-full auto-cols-fr grid-flow-col gap-2 sm:flex sm:w-auto max-sm:[&_button]:w-full"
          hidden={!isAdmin}
        >
          <Button
            variant="outline"
            onClick={() => {
              setEditGroup(null);
              setGroupDialogOpen(true);
            }}
            className="gap-2 border-green-200 text-green-700 hover:bg-green-50 hover:border-green-300 dark:border-green-900 dark:text-green-400 cursor-pointer"
          >
            <FolderPlus className="w-4 h-4" />
            Tạo nhóm
          </Button>
          <Link href="/grammar/create">
            <Button className="bg-green-600 hover:bg-green-700 text-white gap-2 shadow-lg hover:shadow-green-600/25 transition-all cursor-pointer">
              <PlusCircle className="w-5 h-5" />
              Thêm ngữ pháp
            </Button>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <GridSkeleton label="Đang tải ngữ pháp..." />
      ) : grammars.length === 0 && grammarGroups.length === 0 ? (
        <EmptyState
          glyph="文"
          glyphClassName="bg-green-50 text-green-600 dark:bg-green-950/50 dark:text-green-400"
          title="Chưa có ngữ pháp nào"
          description={
            isAdmin
              ? 'Tạo nhóm và thêm các mẫu câu để bắt đầu học.'
              : 'Mẫu ngữ pháp sẽ xuất hiện ở đây khi được thêm vào.'
          }
        >
          {isAdmin && (
            <>
              <Button
                size="lg"
                variant="outline"
                onClick={() => {
                  setEditGroup(null);
                  setGroupDialogOpen(true);
                }}
              >
                <FolderPlus className="size-4" />
                Tạo nhóm
              </Button>
              <Link href="/grammar/create">
                <Button
                  size="lg"
                  className="bg-green-600 text-white hover:bg-green-700"
                >
                  <PlusCircle className="size-4" />
                  Thêm ngữ pháp
                </Button>
              </Link>
            </>
          )}
        </EmptyState>
      ) : (
        <>
          <div className="space-y-2">
            <SearchBox
              value={query}
              onChange={changeQuery}
              placeholder="Tìm ngữ pháp: tên, cấu trúc, ví dụ, ý nghĩa..."
            />
            {matcher && searchedGrammars.length > 0 && (
              <p role="status" className="px-1 text-xs text-muted-foreground">
                {searchedGrammars.length}/{grammars.length} ngữ pháp
              </p>
            )}
          </div>

          {/* Controls: view switch and filter */}
          <div className="flex items-center justify-between gap-4 flex-wrap pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
              <button
                onClick={() => setView('grouped')}
                className={`px-3 py-1.5 text-sm rounded-md font-medium transition-all cursor-pointer ${
                  view === 'grouped'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" /> Theo nhóm
                </span>
              </button>
              <button
                onClick={() => {
                  setView('all');
                  setAllPage(1);
                }}
                className={`px-3 py-1.5 text-sm rounded-md font-medium transition-all cursor-pointer ${
                  view === 'all'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" /> Tất cả
                </span>
              </button>
            </div>

            {grammars.length >= 2 && (
              <Link href="/grammar/quiz" className="ml-auto">
                <Button
                  variant="outline"
                  className="gap-2 border-green-200 text-green-700 dark:border-green-900 dark:text-green-400"
                >
                  <ListChecks className="size-4" />
                  Trắc nghiệm
                </Button>
              </Link>
            )}

            {grammars.some((item) => item.examples?.length) && (
              <Link href="/grammar/practice">
                <Button
                  variant="outline"
                  className="gap-2 border-green-200 text-green-700 dark:border-green-900 dark:text-green-400"
                >
                  <Shuffle className="size-4" />
                  Sắp xếp câu
                </Button>
              </Link>
            )}

            {/* Filter by group (all view) */}
            {view === 'all' && grammarGroups.length > 0 && (
              <select
                value={filterGroup}
                onChange={(e) => {
                  setFilterGroup(e.target.value);
                  setAllPage(1);
                }}
                className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer"
              >
                <option value="all">Tất cả nhóm ({grammars.length})</option>
                {grammarGroups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} ({g.grammars.length})
                  </option>
                ))}
                <option value="none">
                  Chưa phân nhóm ({ungroupedGrammars.length})
                </option>
              </select>
            )}

            <span className="text-sm text-slate-400">
              {grammars.length} ngữ pháp · {grammarGroups.length} nhóm
            </span>
          </div>

          {/* ── Grouped View ─────────────────────────────────────────────── */}
          {view === 'grouped' && (
            <div className="space-y-4">
              {paginatedGroups.map((group) => {
                // Đang tìm thì mở hết, để không bỏ sót kết quả trong nhóm đang thu gọn
                const collapsed = collapsedGroups.has(group.id) && !matcher;
                const groupGrammars = grammarsOf(group);
                return (
                  <div
                    key={group.id}
                    className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900"
                  >
                    {/* Group Header */}
                    <div
                      className="flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800 cursor-pointer select-none"
                      onClick={() => toggleGroup(group.id)}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-slate-400">
                          {collapsed ? (
                            <ChevronRight className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </span>
                        <div>
                          <span className="font-semibold text-slate-800 dark:text-slate-200 text-sm sm:text-base">
                            {group.name}
                          </span>
                          {group.description && (
                            <span className="text-xs text-slate-400 ml-2 hidden sm:inline">
                              — {group.description}
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded-full ml-1 font-medium">
                          {groupGrammars.length}
                        </span>
                      </div>

                      <div
                        hidden={!isAdmin}
                        className="flex items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-slate-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-950/40 cursor-pointer"
                          onClick={() => {
                            setEditGroup(group);
                            setGroupDialogOpen(true);
                          }}
                          title="Sửa nhóm"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                          onClick={() =>
                            setDeleteTarget({ type: 'group', id: group.id })
                          }
                          title="Xóa nhóm"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>

                    {/* Grammar cards */}
                    {!collapsed && (
                      <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                        {groupGrammars.length === 0 ? (
                          <div className="md:col-span-2 text-center py-8 text-slate-400 text-sm">
                            Nhóm này chưa có ngữ pháp nào.
                          </div>
                        ) : (
                          groupGrammars.map((g) => (
                            <GrammarCard
                              key={g.id}
                              defaultExpanded={g.id === focusId}
                              grammar={g}
                              onDelete={(id) =>
                                setDeleteTarget({ type: 'grammar', id })
                              }
                            />
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Ungrouped */}
              {ungroupedGrammars.length > 0 && (
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900">
                  <div className="flex items-center gap-3 px-4 py-3 bg-slate-50 dark:bg-slate-800/60">
                    <Tag className="w-4 h-4 text-slate-400" />
                    <span className="font-semibold text-slate-600 dark:text-slate-400">
                      Chưa phân nhóm
                    </span>
                    <span className="text-xs text-slate-400 bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded-full">
                      {ungroupedGrammars.length} mẫu
                    </span>
                  </div>
                  <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                    {ungroupedGrammars.map((g) => (
                      <GrammarCard
                        key={g.id}
                        defaultExpanded={g.id === focusId}
                        grammar={g}
                        onDelete={(id) =>
                          setDeleteTarget({ type: 'grammar', id })
                        }
                      />
                    ))}
                  </div>
                </div>
              )}

              {matcher &&
                visibleGroups.length === 0 &&
                ungroupedGrammars.length === 0 && (
                  <NoResults query={query} onClear={() => changeQuery('')} />
                )}

              {totalGroupPages > 1 && (
                <Pagination
                  currentPage={groupPage}
                  totalPages={totalGroupPages}
                  totalItems={totalGroupItems}
                  pageSize={groupPageSize}
                  itemLabel="nhóm ngữ pháp"
                  theme="green"
                  onPageChange={(p) => {
                    setGroupPage(p);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              )}
            </div>
          )}

          {/* ── All / Flat View ───────────────────────────────────────────── */}
          {view === 'all' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {paginatedAllGrammars.length === 0 ? (
                  <div className="md:col-span-2">
                    {matcher ? (
                      <NoResults
                        query={query}
                        onClear={() => changeQuery('')}
                      />
                    ) : (
                      <p className="py-16 text-center text-slate-400">
                        Không có ngữ pháp nào trong bộ lọc này.
                      </p>
                    )}
                  </div>
                ) : (
                  paginatedAllGrammars.map((g) => (
                    <GrammarCard
                      key={g.id}
                      defaultExpanded={g.id === focusId}
                      grammar={g}
                      onDelete={(id) =>
                        setDeleteTarget({ type: 'grammar', id })
                      }
                    />
                  ))
                )}
              </div>

              {totalAllItems > 0 && (
                <Pagination
                  currentPage={allPage}
                  totalPages={totalAllPages}
                  totalItems={totalAllItems}
                  pageSize={allPageSize}
                  itemLabel="ngữ pháp"
                  theme="green"
                  onPageChange={(p) => {
                    setAllPage(p);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              )}
            </div>
          )}
        </>
      )}

      {/* ── Dialogs ───────────────────────────────────────────────────────── */}
      <GroupFormDialog
        open={groupDialogOpen}
        onClose={() => {
          setGroupDialogOpen(false);
          setEditGroup(null);
        }}
        editGroup={editGroup}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title={
          deleteTarget?.type === 'group' ? 'Xóa nhóm này?' : 'Xóa ngữ pháp này?'
        }
        description={
          deleteTarget?.type === 'group'
            ? 'Các ngữ pháp trong nhóm không bị xóa mà chuyển sang chưa phân nhóm.'
            : 'Hành động này không thể hoàn tác.'
        }
        confirmLabel="Xóa"
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
export { GrammarTab };
