'use client';

import React, { useMemo, useState } from 'react';
import { ReadingIndexItem, ReadingLevel, ReadingPassage } from '@/lib/types';
import {
  CATEGORY_LABELS_VI,
  READING_LEVELS,
  getLevelMeta,
  getNextReadingIndexItem,
  getReadingLessonKey,
  loadReadingPassage,
  readingCategories,
  readingIndex,
} from '@/lib/reading';
import { useLearning } from '@/lib/store';
import { useI18n } from '@/lib/i18n';
import { ReadingPlayer } from './ReadingPlayer';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  Filter,
  HelpCircle,
  Loader2,
  Search,
  Star,
} from 'lucide-react';

const ITEMS_PER_PAGE = 12;

export function ReadingHub() {
  const { state } = useLearning();
  const { lang: language, isEn } = useI18n();

  const [selectedLevel, setSelectedLevel] = useState<'ALL' | ReadingLevel>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  const [activePassage, setActivePassage] = useState<ReadingPassage | null>(null);
  const [isLoadingPassage, setIsLoadingPassage] = useState(false);

  // Reading stats derived from learning state
  const stats = useMemo(() => {
    let completedCount = 0;
    let totalStars = 0;
    let bestScoreSum = 0;
    const perLevel: Record<ReadingLevel, { total: number; done: number }> = {
      B1: { total: 0, done: 0 },
      B2: { total: 0, done: 0 },
      C1: { total: 0, done: 0 },
      C2: { total: 0, done: 0 },
    };

    for (const item of readingIndex) {
      perLevel[item.level].total += 1;
      const comp = state.completedLessons[getReadingLessonKey(item.id)];
      if (comp && comp.attempts > 0) {
        completedCount += 1;
        totalStars += comp.rating || 0;
        bestScoreSum += comp.bestScore || 0;
        perLevel[item.level].done += 1;
      }
    }

    const avgReadingScore = completedCount > 0 ? Math.round(bestScoreSum / completedCount) : 0;
    return { completedCount, totalStars, avgReadingScore, perLevel };
  }, [state.completedLessons]);

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return readingIndex.filter((item) => {
      if (selectedLevel !== 'ALL' && item.level !== selectedLevel) return false;
      if (selectedCategory !== 'ALL' && item.category !== selectedCategory) return false;

      const comp = state.completedLessons[getReadingLessonKey(item.id)];
      const isDone = Boolean(comp && comp.attempts > 0);
      if (statusFilter === 'completed' && !isDone) return false;
      if (statusFilter === 'unread' && isDone) return false;

      if (q) {
        const hay = `${item.id} ${item.title} ${item.titleVi} ${item.subtitle} ${item.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedLevel, selectedCategory, statusFilter, searchQuery, state.completedLessons]);

  const totalPages = Math.max(1, Math.ceil(filteredList.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginatedItems = filteredList.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const handleOpenPassage = async (item: ReadingIndexItem) => {
    setIsLoadingPassage(true);
    try {
      const full = await loadReadingPassage(item.id, item.level);
      if (full) {
        setActivePassage(full);
      }
    } finally {
      setIsLoadingPassage(false);
    }
  };

  const handleNextPassage = async () => {
    if (!activePassage) return;
    const nextItem = getNextReadingIndexItem(activePassage.id);
    if (!nextItem) return;
    await handleOpenPassage(nextItem);
  };

  if (activePassage) {
    const hasNext = Boolean(getNextReadingIndexItem(activePassage.id));
    return (
      <ReadingPlayer
        passage={activePassage}
        hasNext={hasNext}
        onBack={() => setActivePassage(null)}
        onNextPassage={handleNextPassage}
      />
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8 animate-fade-in">
      {/* Loading overlay when fetching a level chunk */}
      {isLoadingPassage && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center">
          <div className="flex items-center gap-3 px-6 py-4 rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-800 dark:text-white">
            <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
            <span>{language === 'vi' ? 'Đang mở bài đọc...' : 'Loading passage...'}</span>
          </div>
        </div>
      )}

      {/* Hero Header & Reading Progress Stats */}
      <div className="mb-8 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 text-white shadow-lg relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-[11px] font-bold uppercase tracking-wider mb-3">
              <BookOpen className="w-3.5 h-3.5" />
              <span>CEFR B1 – C2 · {readingIndex.length} {language === 'vi' ? 'Bài đọc' : 'Passages'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              {language === 'vi'
                ? 'Thư Viện Luyện Đọc Hiểu (Reading)'
                : 'English Reading Comprehension Library'}
            </h1>
            <p className="text-xs sm:text-sm text-indigo-100 mt-2 leading-relaxed">
              {language === 'vi'
                ? '100 bài đọc chọn lọc theo chuẩn B1–C2 kèm 7–10 câu hỏi trắc nghiệm mỗi bài, audio đọc giọng US/UK, tra từ 1 chạm, dẫn chứng trực quan và xuất PDF.'
                : '100 curated B1–C2 texts with 7–10 comprehension questions each, US/UK audio narration, tap-to-lookup dictionary, evidence highlights, and printable PDF worksheets.'}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="px-4 py-3 rounded-2xl bg-white/15 backdrop-blur-xs text-center">
              <CheckCircle2 className="w-4 h-4 mx-auto mb-1 text-emerald-300" />
              <p className="text-lg sm:text-xl font-black">
                {stats.completedCount}/{readingIndex.length}
              </p>
              <span className="text-[10px] text-indigo-100 font-semibold">
                {language === 'vi' ? 'Hoàn thành' : 'Completed'}
              </span>
            </div>
            <div className="px-4 py-3 rounded-2xl bg-white/15 backdrop-blur-xs text-center">
              <Award className="w-4 h-4 mx-auto mb-1 text-amber-300" />
              <p className="text-lg sm:text-xl font-black">{stats.avgReadingScore}%</p>
              <span className="text-[10px] text-indigo-100 font-semibold">
                {language === 'vi' ? 'Điểm TB' : 'Avg Score'}
              </span>
            </div>
            <div className="px-4 py-3 rounded-2xl bg-white/15 backdrop-blur-xs text-center">
              <Star className="w-4 h-4 mx-auto mb-1 fill-amber-300 text-amber-300" />
              <p className="text-lg sm:text-xl font-black">{stats.totalStars}</p>
              <span className="text-[10px] text-indigo-100 font-semibold">
                {language === 'vi' ? 'Tổng sao' : 'Stars'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 4 CEFR Level Selector Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {READING_LEVELS.map((lvl) => {
          const isSelected = selectedLevel === lvl.id;
          const levelStat = stats.perLevel[lvl.id];
          const pct = levelStat.total > 0 ? Math.round((levelStat.done / levelStat.total) * 100) : 0;

          return (
            <button
              key={lvl.id}
              type="button"
              onClick={() => {
                setSelectedLevel(isSelected ? 'ALL' : lvl.id);
                setPage(1);
              }}
              className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                isSelected
                  ? 'bg-emerald-100/80 dark:bg-emerald-950/60 border-emerald-400 dark:border-emerald-500 text-emerald-900 dark:text-emerald-100 ring-2 ring-emerald-200/80 dark:ring-emerald-800/60 shadow-md'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/80 hover:border-emerald-300 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span
                  className={`text-base font-black ${
                    isSelected
                      ? 'text-emerald-800 dark:text-emerald-200'
                      : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {language === 'vi' ? `Bậc ${lvl.id}` : `Level ${lvl.id}`}
                </span>
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                    isSelected
                      ? 'bg-emerald-200/90 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {levelStat.done}/{levelStat.total}
                </span>
              </div>
              <p
                className={`text-[11px] truncate ${
                  isSelected
                    ? 'text-emerald-700/90 dark:text-emerald-300/90 font-medium'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {language === 'vi' ? lvl.subtitleVi : lvl.subtitleEn}
              </p>
              <div
                className={`w-full h-1.5 rounded-full overflow-hidden mt-2.5 ${
                  isSelected
                    ? 'bg-emerald-200/80 dark:bg-emerald-900/80'
                    : 'bg-slate-200/80 dark:bg-slate-700'
                }`}
              >
                <div
                  className={`h-full rounded-full transition-all ${
                    isSelected ? 'bg-emerald-500' : 'bg-indigo-500'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Search & Multi-filter Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 mb-6 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder={
              language === 'vi'
                ? 'Tìm bài đọc theo tiêu đề, chủ đề hoặc mã bài (vd: b2-01)...'
                : 'Search passages by title, topic, or ID...'
            }
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Level Dropdown / Pill */}
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={selectedLevel}
              onChange={(e) => {
                setSelectedLevel(e.target.value as 'ALL' | ReadingLevel);
                setPage(1);
              }}
              className="bg-transparent font-bold text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
              aria-label="Filter by CEFR level"
            >
              <option value="ALL" className="dark:bg-slate-900">
                {language === 'vi' ? 'Tất cả bậc (B1–C2)' : 'All Levels (B1–C2)'}
              </option>
              {READING_LEVELS.map((lvl) => (
                <option key={lvl.id} value={lvl.id} className="dark:bg-slate-900">
                  {language === 'vi' ? lvl.titleVi : lvl.titleEn}
                </option>
              ))}
            </select>
          </div>

          {/* Category Select */}
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
            aria-label="Filter by category"
          >
            <option value="ALL" className="dark:bg-slate-900">
              {language === 'vi' ? 'Mọi chủ đề' : 'All Categories'}
            </option>
            {readingCategories.map((cat) => (
              <option key={cat} value={cat} className="dark:bg-slate-900">
                {language === 'vi' ? CATEGORY_LABELS_VI[cat] || cat : cat}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5 text-[11px] font-bold">
            {(
              [
                { id: 'all', vi: 'Tất cả', en: 'All' },
                { id: 'unread', vi: 'Chưa đọc', en: 'Unread' },
                { id: 'completed', vi: 'Đã xong', en: 'Done' },
              ] as const
            ).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  setStatusFilter(st.id);
                  setPage(1);
                }}
                className={`px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  statusFilter === st.id
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {language === 'vi' ? st.vi : st.en}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-4 px-1">
        <span>
          {language === 'vi'
            ? `Hiển thị ${paginatedItems.length} / ${filteredList.length} bài đọc`
            : `Showing ${paginatedItems.length} of ${filteredList.length} passages`}
        </span>
        {(selectedLevel !== 'ALL' || selectedCategory !== 'ALL' || statusFilter !== 'all' || searchQuery) && (
          <button
            type="button"
            onClick={() => {
              setSelectedLevel('ALL');
              setSelectedCategory('ALL');
              setStatusFilter('all');
              setSearchQuery('');
              setPage(1);
            }}
            className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline cursor-pointer"
          >
            {language === 'vi' ? 'Xóa bộ lọc' : 'Reset filters'}
          </button>
        )}
      </div>

      {/* Reading Cards Grid */}
      {paginatedItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginatedItems.map((item) => {
            const levelMeta = getLevelMeta(item.level);
            const comp = state.completedLessons[getReadingLessonKey(item.id)];
            const isCompleted = Boolean(comp && comp.attempts > 0);
            const stars = comp?.rating || 0;
            const categoryLabel =
              language === 'vi' ? CATEGORY_LABELS_VI[item.category] || item.category : item.category;

            return (
              <div
                key={item.id}
                onClick={() => handleOpenPassage(item)}
                className={`group p-5 rounded-3xl border transition-all duration-200 cursor-pointer flex flex-col justify-between hover:shadow-xl ${
                  isCompleted
                    ? 'bg-emerald-50/25 dark:bg-emerald-950/15 border-emerald-200 dark:border-emerald-900/60 hover:border-emerald-400'
                    : 'bg-white dark:bg-slate-800/90 border-slate-200/80 dark:border-slate-800 hover:border-indigo-500/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-1.5">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-black ${levelMeta.badgeClass}`}>
                        {item.level}
                      </span>
                      <span className="text-[10px] font-bold uppercase text-slate-400 truncate max-w-[140px]">
                        {categoryLabel}
                      </span>
                    </div>

                    {isCompleted ? (
                      <div className="flex items-center gap-1">
                        <span className="text-[11px] font-black text-emerald-600 dark:text-emerald-400">
                          {comp.bestScore}%
                        </span>
                        <div className="flex text-amber-400">
                          {[1, 2, 3].map((s) => (
                            <Star
                              key={s}
                              className={`w-3 h-3 ${
                                s <= stars ? 'fill-amber-400' : 'text-slate-300 dark:text-slate-700'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    ) : (
                      <span className="text-[10px] font-bold uppercase text-slate-400">
                        {item.id.toUpperCase()}
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-black text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors leading-snug">
                    {item.title}
                  </h3>
                  {!isEn && (
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                      {item.titleVi}
                    </p>
                  )}
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                    {item.subtitle}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-3 font-semibold">
                    <span className="inline-flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-slate-400" />
                      {item.wordCount}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <HelpCircle className="w-3.5 h-3.5 text-indigo-500" />
                      {item.questionCount} {language === 'vi' ? 'câu' : 'Q'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      ~{item.estimatedMinutes}m
                    </span>
                  </div>
                  <span className="font-black text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 transition-transform">
                    {isCompleted
                      ? language === 'vi'
                        ? 'Đọc lại →'
                        : 'Review →'
                      : language === 'vi'
                        ? 'Đọc ngay →'
                        : 'Read →'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
          <BookOpen className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
            {language === 'vi'
              ? 'Không tìm thấy bài đọc phù hợp với bộ lọc hiện tại.'
              : 'No passages match your current filters.'}
          </p>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-1.5 flex-wrap">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => {
              setPage(safePage - 1);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 disabled:opacity-40 hover:border-indigo-500 cursor-pointer disabled:cursor-not-allowed"
          >
            {language === 'vi' ? '← Trước' : '← Prev'}
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
            <button
              key={pNum}
              type="button"
              onClick={() => {
                setPage(pNum);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`w-8 h-8 rounded-xl text-xs font-black transition-all cursor-pointer ${
                pNum === safePage
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
              }`}
            >
              {pNum}
            </button>
          ))}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => {
              setPage(safePage + 1);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 disabled:opacity-40 hover:border-indigo-500 cursor-pointer disabled:cursor-not-allowed"
          >
            {language === 'vi' ? 'Sau →' : 'Next →'}
          </button>
        </div>
      )}
    </div>
  );
}
