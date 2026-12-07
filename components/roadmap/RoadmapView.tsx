'use client';

import React, { useMemo, useState } from 'react';
import { GrammarLesson, VocabDeck, CEFRLevel } from '@/lib/types';
import { CEFR_LEVELS, getGrammarByLevel, vocabDecks } from '@/lib/curriculum';
import { useLearning } from '@/lib/store';
import { useI18n, translateGrammarGroup, localizeDeckMeta, localizeGrammarFormula } from '@/lib/i18n';
import { GrammarLessonView } from './GrammarLessonView';
import { FlashcardPlayer } from '@/components/flashcard/FlashcardPlayer';
import { QuizPlayer } from '@/components/quiz/QuizPlayer';
import { BookOpen, Layers, GraduationCap, Star, Sparkles, Search, CheckCircle2, ArrowRight } from 'lucide-react';

interface RoadmapViewProps {
  initialTrack?: 'grammar' | 'topics' | 'cefr';
}

export function RoadmapView({ initialTrack = 'grammar' }: RoadmapViewProps) {
  const { state } = useLearning();
  const { lang, isEn, t } = useI18n();
  const [activeTrack, setActiveTrack] = useState<'grammar' | 'topics' | 'cefr'>(initialTrack);
  const [selectedCefr, setSelectedCefr] = useState<CEFRLevel>('A1');
  const [grammarSearch, setGrammarSearch] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('ALL');

  // Selected item view/modal states
  const [selectedGrammar, setSelectedGrammar] = useState<GrammarLesson | null>(null);
  const [selectedDeck, setSelectedDeck] = useState<VocabDeck | null>(null);
  const [quizState, setQuizState] = useState<{
    lesson: GrammarLesson;
    level: 'easy' | 'medium' | 'hard';
  } | null>(null);

  const grammarList = useMemo(() => getGrammarByLevel(selectedCefr), [selectedCefr]);

  const grammarGroups = useMemo(
    () => Array.from(new Set(grammarList.map((l) => l.group))),
    [grammarList]
  );

  const filteredGrammarList = useMemo(() => {
    const q = grammarSearch.trim().toLowerCase();
    return grammarList.filter((l) => {
      if (selectedGroup !== 'ALL' && l.group !== selectedGroup) return false;
      if (q) {
        const hay = `${l.title} ${l.titleVi} ${l.group} ${l.formula} ${l.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [grammarList, grammarSearch, selectedGroup]);

  // Filter vocabulary decks
  const cefrDecks = vocabDecks.filter((d) => d.id.startsWith('oxford-'));
  const topicDecks = vocabDecks.filter((d) => !d.id.startsWith('oxford-'));

  const handleStartQuiz = (lesson: GrammarLesson, level: 'easy' | 'medium' | 'hard') => {
    setQuizState({ lesson, level });
  };

  // Full-page Parroto-inspired Grammar Lesson Studio
  if (selectedGrammar) {
    return (
      <>
        <GrammarLessonView
          lesson={selectedGrammar}
          onBack={() => setSelectedGrammar(null)}
          onSelectLesson={(next) => {
            setSelectedGrammar(next);
            const nextLevel = next.id.slice(0, 2).toUpperCase() as CEFRLevel;
            if (['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(nextLevel)) {
              setSelectedCefr(nextLevel);
            }
          }}
          onStartTimedQuiz={handleStartQuiz}
        />

        {quizState && (
          <QuizPlayer
            lesson={quizState.lesson}
            level={quizState.level}
            onExit={() => setQuizState(null)}
          />
        )}
      </>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8 animate-fade-in">
      {/* Track Selector Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-slate-100 dark:bg-slate-800/80 rounded-2xl max-w-xl mx-auto mb-10 border border-slate-200/60 dark:border-slate-700/60 shadow-inner">
        <button
          onClick={() => setActiveTrack('grammar')}
          className={`flex-1 min-w-[140px] py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTrack === 'grammar'
              ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 shadow-md'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>{t('Ngữ pháp CEFR', 'CEFR Grammar')}</span>
        </button>

        <button
          onClick={() => setActiveTrack('topics')}
          className={`flex-1 min-w-[140px] py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTrack === 'topics'
              ? 'bg-white dark:bg-slate-900 text-amber-700 dark:text-amber-300 shadow-md'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>{t('Từ vựng Chủ đề', 'Topic Vocabulary')}</span>
        </button>

        <button
          onClick={() => setActiveTrack('cefr')}
          className={`flex-1 min-w-[140px] py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTrack === 'cefr'
              ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-md'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>{t('Từ vựng Bậc', 'CEFR Vocabulary')}</span>
        </button>
      </div>

      {/* TRACK 1: GRAMMAR BY CEFR */}
      {activeTrack === 'grammar' && (
        <div>
          {/* CEFR Level Milestones (Tactile 3D Pastel Cards) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 mb-7">
            {CEFR_LEVELS.map((lvl) => {
              const isSelected = selectedCefr === lvl.id;
              const lessonsInLvl = getGrammarByLevel(lvl.id);
              const countInLevel = lessonsInLvl.length;
              const doneInLevel = lessonsInLvl.filter(
                (item) => (state.completedLessons[item.id]?.attempts || 0) > 0
              ).length;
              const pct = countInLevel > 0 ? Math.round((doneInLevel / countInLevel) * 100) : 0;

              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => {
                    setSelectedCefr(lvl.id);
                    setSelectedGroup('ALL');
                    setGrammarSearch('');
                  }}
                  className={`duo-btn p-3.5 rounded-2xl text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-100/80 dark:bg-emerald-950/60 border-emerald-400 dark:border-emerald-500 text-emerald-900 dark:text-emerald-100 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/80 hover:border-emerald-300 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`text-base font-black ${
                        isSelected
                          ? 'text-emerald-800 dark:text-emerald-200'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {t(`Bậc ${lvl.id}`, `Level ${lvl.id}`)}
                    </span>
                    <span
                      className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${
                        isSelected
                          ? 'bg-emerald-200/90 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200'
                          : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300'
                      }`}
                    >
                      {doneInLevel}/{countInLevel}
                    </span>
                  </div>
                  <p
                    className={`text-[10px] mt-1 truncate ${
                      isSelected
                        ? 'text-emerald-700/90 dark:text-emerald-300/90 font-medium'
                        : 'text-slate-400'
                    }`}
                  >
                    {isEn ? lvl.subtitleEn : lvl.subtitle}
                  </p>
                  <div
                    className={`w-full h-1.5 rounded-full overflow-hidden mt-2.5 ${
                      isSelected ? 'bg-emerald-200/80 dark:bg-emerald-900/80' : 'bg-slate-100 dark:bg-slate-700'
                    }`}
                  >
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Level Header Banner + Quick Search & Group Filter */}
          <div className="duo-card p-5 mb-6 rounded-2xl bg-white dark:bg-slate-900 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  {t(`LỘ TRÌNH NGỮ PHÁP · BẬC ${selectedCefr}`, `GRAMMAR ROADMAP · LEVEL ${selectedCefr}`)}
                </span>
                <h3 className="text-xl font-black text-slate-900 dark:text-white">
                  {(() => {
                    const found = CEFR_LEVELS.find((l) => l.id === selectedCefr);
                    return isEn ? found?.titleEn : found?.title;
                  })()}
                </h3>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>
                  {t(
                    'Đầy đủ lý thuyết, bảng cấu trúc, audio & luyện tập trực tiếp',
                    'Full theory, structure boxes, audio & inline practice'
                  )}
                </span>
              </div>
            </div>

            {/* Search + Group Pills */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="relative md:w-72 shrink-0">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={grammarSearch}
                  onChange={(e) => setGrammarSearch(e.target.value)}
                  placeholder={t('Tìm bài ngữ pháp...', 'Search grammar topics...')}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setSelectedGroup('ALL')}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
                    selectedGroup === 'ALL'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {t(`Tất cả (${grammarList.length})`, `All (${grammarList.length})`)}
                </button>
                {grammarGroups.map((grp) => (
                  <button
                    key={grp}
                    type="button"
                    onClick={() => setSelectedGroup(grp)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
                      selectedGroup === grp
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {translateGrammarGroup(grp, lang)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Grammar Lessons Tactile Grid */}
          {filteredGrammarList.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredGrammarList.map((lesson, idx) => {
                const comp = state.completedLessons[lesson.id];
                const isCompleted = Boolean(comp && comp.attempts > 0);
                const stars = comp?.rating || 0;

                return (
                  <div
                    key={lesson.id}
                    onClick={() => setSelectedGrammar(lesson)}
                    className={`duo-card group p-5 rounded-2xl transition-all duration-150 cursor-pointer flex flex-col justify-between hover:-translate-y-0.5 ${
                      isCompleted
                        ? 'bg-emerald-50/35 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800'
                        : 'bg-white dark:bg-slate-900 hover:border-emerald-400 dark:hover:border-emerald-600'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 text-[10px] font-black uppercase">
                            {selectedCefr} · {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="text-[10px] font-bold uppercase text-slate-400 truncate">
                            {translateGrammarGroup(lesson.group, lang)}
                          </span>
                        </div>
                        {isCompleted ? (
                          <div className="flex items-center gap-1 shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                            <div className="flex text-amber-400">
                              {[1, 2, 3].map((s) => (
                                <Star
                                  key={s}
                                  className={`w-3 h-3 ${s <= stars ? 'fill-amber-400' : 'text-slate-300 dark:text-slate-700'}`}
                                />
                              ))}
                            </div>
                          </div>
                        ) : (
                          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                        )}
                      </div>

                      <h4 className="text-base font-black text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors leading-snug mb-1">
                        {lesson.title}
                      </h4>
                      {!isEn && (
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 line-clamp-1">
                          {lesson.titleVi}
                        </p>
                      )}
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                        {lesson.summary}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                      <code className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 truncate max-w-[185px]">
                        {localizeGrammarFormula(lesson.id, lesson.formula, lang)}
                      </code>
                      <span className="inline-flex items-center gap-1 font-extrabold text-emerald-600 dark:text-emerald-400 group-hover:translate-x-0.5 transition-transform shrink-0">
                        <span>{t('Học bài', 'Study')}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="duo-card rounded-2xl bg-white dark:bg-slate-900 p-10 text-center text-xs text-slate-500">
              {t('Không tìm thấy bài ngữ pháp phù hợp.', 'No matching grammar lessons found.')}
            </div>
          )}
        </div>
      )}

      {/* TRACK 2: IELTS VOCABULARY TOPICS */}
      {activeTrack === 'topics' && (
        <div>
          <div className="mb-6">
            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              {t('25 Chủ đề Từ vựng Học thuật IELTS', '25 Academic IELTS Vocabulary Topics')}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t(
                'Hơn 5.000 từ vựng tuyển chọn kỹ lưỡng, kèm phát âm giọng bản ngữ và ví dụ thực tế.',
                'Over 5,000 curated words with native pronunciation and practical examples.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {topicDecks.map((deck) => {
              const meta = localizeDeckMeta(deck, lang);
              const prog = state.deckProgress?.[deck.id];
              const hasStarted = prog && prog.lastIndex > 0;
              const currentCardNum = (prog?.lastIndex ?? 0) + 1;
              const percent = Math.min(100, Math.round((currentCardNum / deck.items.length) * 100));

              return (
                <div
                  key={deck.id}
                  onClick={() => setSelectedDeck(deck)}
                  className="group p-6 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-800 hover:border-amber-500/50 hover:shadow-xl transition-all cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                        {meta.eyebrow || 'IELTS TOPIC'}
                      </span>
                      <span className="text-xs font-bold text-slate-400">
                        {deck.items.length} {t('từ', 'words')}
                      </span>
                    </div>

                    <h4 className="text-lg font-black text-slate-900 dark:text-white group-hover:text-amber-600 transition-colors">
                      {meta.title}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">
                      {meta.description}
                    </p>

                    {hasStarted && (
                      <div className="mt-4">
                        <div className="flex justify-between text-[11px] font-bold text-amber-600 dark:text-amber-400 mb-1">
                          <span>
                            {t(
                              `Đang học: từ ${currentCardNum}/${deck.items.length}`,
                              `In progress: word ${currentCardNum}/${deck.items.length}`
                            )}
                          </span>
                          <span>{percent}%</span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-amber-500 h-full rounded-full transition-all" style={{ width: `${percent}%` }} />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-amber-600">
                    <span>
                      {hasStarted
                        ? t(`Tiếp tục (từ ${currentCardNum})`, `Resume (word ${currentCardNum})`)
                        : t('Học bằng Flashcard', 'Study with Flashcards')}
                    </span>
                    <span>{hasStarted ? t('Tiếp tục →', 'Resume →') : t('Luyện ngay →', 'Practice now →')}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TRACK 3: CEFR VOCABULARY */}
      {activeTrack === 'cefr' && (
        <div>
          <div className="mb-6">
            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              {t('Từ vựng Nền tảng theo 6 Bậc CEFR', 'Core Vocabulary Across 6 CEFR Levels')}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t(
                '4.922 từ vựng thiết yếu xếp từ A1 đến C2 theo chuẩn Oxford 5000.',
                '4,922 essential words leveled from A1 to C2 based on the Oxford 5000.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {cefrDecks.map((deck) => {
              const meta = localizeDeckMeta(deck, lang);
              const prog = state.deckProgress?.[deck.id];
              const hasStarted = prog && prog.lastIndex > 0;
              const currentCardNum = (prog?.lastIndex ?? 0) + 1;
              const percent = Math.min(100, Math.round((currentCardNum / deck.items.length) * 100));

              return (
                <div
                  key={deck.id}
                  onClick={() => setSelectedDeck(deck)}
                  className="group p-6 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-800 hover:border-blue-500/50 hover:shadow-xl transition-all cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                        {meta.eyebrow || 'CEFR DECK'}
                      </span>
                      <span className="text-xs font-bold text-slate-400">
                        {deck.items.length} {t('từ', 'words')}
                      </span>
                    </div>

                    <h4 className="text-lg font-black text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                      {meta.title}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">
                      {meta.description}
                    </p>

                    {hasStarted && (
                      <div className="mt-4">
                        <div className="flex justify-between text-[11px] font-bold text-blue-600 dark:text-blue-400 mb-1">
                          <span>
                            {t(
                              `Đang học: từ ${currentCardNum}/${deck.items.length}`,
                              `In progress: word ${currentCardNum}/${deck.items.length}`
                            )}
                          </span>
                          <span>{percent}%</span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-blue-500 h-full rounded-full transition-all" style={{ width: `${percent}%` }} />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-blue-600">
                    <span>
                      {hasStarted
                        ? t(`Tiếp tục (từ ${currentCardNum})`, `Resume (word ${currentCardNum})`)
                        : t('Lật thẻ từ vựng', 'Flip Vocabulary Cards')}
                    </span>
                    <span>{hasStarted ? t('Tiếp tục →', 'Resume →') : t('Bắt đầu →', 'Start →')}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODALS */}
      {selectedDeck && (
        <FlashcardPlayer
          deck={selectedDeck}
          onExit={() => setSelectedDeck(null)}
        />
      )}

      {quizState && (
        <QuizPlayer
          lesson={quizState.lesson}
          level={quizState.level}
          onExit={() => setQuizState(null)}
        />
      )}
    </div>
  );
}
