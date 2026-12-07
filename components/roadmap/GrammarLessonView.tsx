'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { GrammarLesson, GrammarQuestion, VocabWord } from '@/lib/types';
import { grammarLessons, lookupWord } from '@/lib/curriculum';
import { useLearning } from '@/lib/store';
import { useI18n, translateGrammarGroup, localizeGrammarFormula } from '@/lib/i18n';
import { TapSentence, TapToLookupModal } from '@/components/quiz/TapToLookupModal';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  Check,
  CheckCircle2,
  CheckSquare,
  Lightbulb,
  Link2,
  ListChecks,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Star,
  Timer,
  TriangleAlert,
  Volume2,
  XCircle,
} from 'lucide-react';

interface GrammarLessonViewProps {
  lesson: GrammarLesson;
  onBack: () => void;
  onSelectLesson: (lesson: GrammarLesson) => void;
  onStartTimedQuiz: (lesson: GrammarLesson, level: 'easy' | 'medium' | 'hard') => void;
}

type DifficultyLevel = 'easy' | 'medium' | 'hard';

interface InlineAnswerState {
  selected: string;
  checked: boolean;
  isCorrect: boolean;
}

function getQuestionsForLevel(lesson: GrammarLesson, level: DifficultyLevel): GrammarQuestion[] {
  let list: GrammarQuestion[] = [];
  if (level === 'hard') {
    if (Array.isArray(lesson.hardQuestions) && lesson.hardQuestions.length > 0) {
      list = lesson.hardQuestions;
    } else if (lesson.questions && !Array.isArray(lesson.questions) && lesson.questions.hard) {
      list = lesson.questions.hard;
    }
  } else if (level === 'medium') {
    if (Array.isArray(lesson.mediumQuestions) && lesson.mediumQuestions.length > 0) {
      list = lesson.mediumQuestions;
    } else if (lesson.questions && !Array.isArray(lesson.questions) && lesson.questions.medium) {
      list = lesson.questions.medium;
    }
  } else {
    if (Array.isArray(lesson.questions) && lesson.questions.length > 0) {
      list = lesson.questions;
    } else if (lesson.questions && !Array.isArray(lesson.questions) && lesson.questions.easy) {
      list = lesson.questions.easy;
    }
  }

  if (!list || list.length === 0) {
    if (Array.isArray(lesson.questions) && lesson.questions.length > 0) {
      list = lesson.questions;
    } else if (Array.isArray(lesson.mediumQuestions) && lesson.mediumQuestions.length > 0) {
      list = lesson.mediumQuestions;
    } else if (Array.isArray(lesson.hardQuestions) && lesson.hardQuestions.length > 0) {
      list = lesson.hardQuestions;
    }
  }

  return (list || []).slice(0, 10);
}

function parseSentenceAndHint(rawSentence?: string): { cleanSentence: string; inlineHint: string } {
  if (!rawSentence) return { cleanSentence: '', inlineHint: '' };
  const match = rawSentence.match(/\s*\((?:Gợi ý|Hint)\s*:\s*([\s\S]+)\)\s*$/i);
  if (!match) return { cleanSentence: rawSentence, inlineHint: '' };
  return {
    cleanSentence: rawSentence.slice(0, match.index).trim(),
    inlineHint: match[1].trim(),
  };
}

function getCefrBadgeClass(level: string): string {
  switch (level) {
    case 'A1':
      return 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800';
    case 'A2':
      return 'bg-teal-100 text-teal-800 border-teal-300 dark:bg-teal-950/70 dark:text-teal-300 dark:border-teal-800';
    case 'B1':
      return 'bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-800';
    case 'B2':
      return 'bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-800';
    case 'C1':
      return 'bg-violet-100 text-violet-800 border-violet-300 dark:bg-violet-950/70 dark:text-violet-300 dark:border-violet-800';
    default:
      return 'bg-fuchsia-100 text-fuchsia-800 border-fuchsia-300 dark:bg-fuchsia-950/70 dark:text-fuchsia-300 dark:border-fuchsia-800';
  }
}

export function GrammarLessonView({
  lesson,
  onBack,
  onSelectLesson,
  onStartTimedQuiz,
}: GrammarLessonViewProps) {
  const { state, recordQuizAttempt } = useLearning();
  const { lang, isEn, t } = useI18n();

  const [difficulty, setDifficulty] = useState<DifficultyLevel>('easy');
  const [answers, setAnswers] = useState<Record<number, InlineAnswerState>>({});
  const [recordedKey, setRecordedKey] = useState<string | null>(null);
  const [checkedChecklist, setCheckedChecklist] = useState<Record<number, boolean>>({});
  const [speakingText, setSpeakingText] = useState<string | null>(null);
  const [lookupTarget, setLookupTarget] = useState<{ word: VocabWord | null; raw: string } | null>(null);

  const practiceRef = useRef<HTMLDivElement>(null);

  const cefrCode = lesson.id.slice(0, 2).toUpperCase();
  const questions = useMemo(() => getQuestionsForLevel(lesson, difficulty), [lesson, difficulty]);

  const completedInfo = state.completedLessons[lesson.id];
  const hasCompleted = Boolean(completedInfo && completedInfo.attempts > 0);

  // Next lesson & related lessons
  const { nextLesson, relatedLessons } = useMemo(() => {
    const currentIdx = grammarLessons.findIndex((l) => l.id === lesson.id);
    const next = currentIdx >= 0 && currentIdx + 1 < grammarLessons.length ? grammarLessons[currentIdx + 1] : null;

    const sameGroup = grammarLessons.filter((l) => l.id !== lesson.id && l.group === lesson.group);
    const sameLevel = grammarLessons.filter(
      (l) => l.id !== lesson.id && l.id.slice(0, 2) === lesson.id.slice(0, 2) && l.group !== lesson.group
    );
    const related = [...sameGroup, ...sameLevel].slice(0, 5);

    return { nextLesson: next, relatedLessons: related };
  }, [lesson.id, lesson.group]);

  // Reset inline states when switching lessons
  useEffect(() => {
    setDifficulty('easy');
    setAnswers({});
    setRecordedKey(null);
    setCheckedChecklist({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [lesson.id]);

  // Reset inline answers when switching difficulty
  const handleSwitchDifficulty = (nextDiff: DifficultyLevel) => {
    setDifficulty(nextDiff);
    setAnswers({});
    setRecordedKey(null);
  };

  const handleSpeak = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) return;
    window.speechSynthesis.cancel();
    const spokenText = text.replace(/[·→↔]/g, ', ');
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = 'en-US';
    utterance.rate = 0.95;
    utterance.onstart = () => setSpeakingText(text);
    utterance.onend = () => setSpeakingText(null);
    utterance.onerror = () => setSpeakingText(null);
    window.speechSynthesis.speak(utterance);
  };

  const handleTapWord = (raw: string) => {
    const found = lookupWord(raw);
    setLookupTarget({ word: found, raw });
  };

  const handleSelectValue = (qIdx: number, value: string) => {
    setAnswers((prev) => {
      if (prev[qIdx]?.checked) return prev;
      return {
        ...prev,
        [qIdx]: { selected: value, checked: false, isCorrect: false },
      };
    });
  };

  const handleCheckOne = (qIdx: number) => {
    const q = questions[qIdx];
    const current = answers[qIdx];
    if (!q || !current || !current.selected.trim() || current.checked) return;

    const isRight = current.selected.trim().toLowerCase() === q.answer.trim().toLowerCase();
    const nextAnswers: Record<number, InlineAnswerState> = {
      ...answers,
      [qIdx]: { selected: current.selected, checked: true, isCorrect: isRight },
    };
    setAnswers(nextAnswers);

    // If all questions are now checked and not yet recorded for this session, save XP + history!
    const checkedEntries = Object.values(nextAnswers).filter((a) => a.checked);
    const sessionKey = `${lesson.id}:${difficulty}`;
    if (checkedEntries.length === questions.length && questions.length > 0 && recordedKey !== sessionKey) {
      const correctCnt = checkedEntries.filter((a) => a.isCorrect).length;
      const pct = Math.round((correctCnt / questions.length) * 100);
      const rating = pct >= 100 ? 3 : pct >= 90 ? 2 : pct >= 80 ? 1 : 0;

      setRecordedKey(sessionKey);
      if (pct >= 80) {
        try {
          confetti({ particleCount: 75, spread: 68, origin: { y: 0.65 } });
        } catch {}
      }
      recordQuizAttempt({
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        trackId: 'grammar',
        level: difficulty,
        correctCount: correctCnt,
        totalQuestions: questions.length,
        scorePercent: pct,
        rating,
      });
    }
  };

  const handleRetryOne = (qIdx: number) => {
    setAnswers((prev) => {
      const copy = { ...prev };
      delete copy[qIdx];
      return copy;
    });
  };

  const handleResetAllPractice = () => {
    setAnswers({});
    setRecordedKey(null);
  };

  const checkedCount = Object.values(answers).filter((a) => a.checked).length;
  const correctCount = Object.values(answers).filter((a) => a.checked && a.isCorrect).length;
  const progressPct = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
  const allChecked = questions.length > 0 && checkedCount === questions.length;

  const scrollToPractice = () => {
    practiceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const forms = lesson.lesson?.forms || [];
  const formation = lesson.lesson?.formation || [];
  const richExamples = lesson.lesson?.examples || [];
  const errors = lesson.lesson?.errors || [];
  const contrast = lesson.lesson?.contrast;
  const checklist = lesson.lesson?.checklist || [];
  const useCases = lesson.lesson?.useCases || [];

  return (
    <>
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-28 lg:pb-16 animate-fade-in">
        {/* Top Back Navigation (Parroto tactile pill) */}
        <div className="mb-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="duo-btn inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-600 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('Tất cả ngữ pháp', 'All Grammar')}</span>
          </button>

          {hasCompleted && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              <span>{t(`Cao nhất: ${completedInfo.bestScore}%`, `Best: ${completedInfo.bestScore}%`)}</span>
              <span className="flex text-amber-400">
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    className={`w-3.5 h-3.5 ${
                      s <= completedInfo.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-700'
                    }`}
                  />
                ))}
              </span>
            </div>
          )}
        </div>

        {/* 2-Column Parroto-Style Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-8 items-start">
          {/* LEFT MAIN ARTICLE & PRACTICE COLUMN */}
          <div className="space-y-8 min-w-0">
            {/* Hero Header */}
            <header className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center px-3 py-0.5 rounded-full border-2 text-xs font-black uppercase ${getCefrBadgeClass(
                    cefrCode
                  )}`}
                >
                  {cefrCode}
                </span>
                <span className="inline-flex items-center px-3 py-0.5 rounded-full border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-extrabold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                  {translateGrammarGroup(lesson.group, lang)}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">
                {lesson.title}
              </h1>

              {!isEn && lesson.titleVi && (
                <p className="text-base font-bold text-emerald-700 dark:text-emerald-400">
                  {lesson.titleVi}
                </p>
              )}

              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
                {lesson.summary}
              </p>
            </header>

            {/* SECTION 1: SPOTLIGHT HERO EXAMPLE (Parroto signature tinted card) */}
            <section>
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2.5">
                {t('Ví dụ nổi bật', 'Spotlight Example')}
              </h2>
              <div className="duo-card-primary rounded-2xl bg-gradient-to-br from-emerald-50/90 via-teal-50/50 to-white dark:from-emerald-950/40 dark:via-teal-950/20 dark:to-slate-900 p-5 sm:p-6">
                <div className="flex items-start gap-4">
                  <button
                    type="button"
                    onClick={() => handleSpeak(lesson.example)}
                    className={`duo-btn w-11 h-11 rounded-full shrink-0 flex items-center justify-center cursor-pointer ${
                      speakingText === lesson.example
                        ? 'bg-emerald-600 border-emerald-700 text-white'
                        : 'bg-white dark:bg-slate-900 border-emerald-400 dark:border-emerald-600 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/60'
                    }`}
                    title={t('Nghe phát âm', 'Listen')}
                  >
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </button>

                  <div className="min-w-0 flex-1">
                    <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
                      <TapSentence text={lesson.example} onTapWord={handleTapWord} />
                    </p>
                    <div className="mt-3 pt-3 border-t-2 border-emerald-200/70 dark:border-emerald-800/60 flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                        {t('Công thức:', 'Formula:')}
                      </span>
                      <code className="px-2.5 py-1 rounded-lg bg-white/90 dark:bg-slate-900/80 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                        {localizeGrammarFormula(lesson.id, lesson.formula, lang)}
                      </code>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 2: EXPLANATION & STRUCTURE (Parroto Explanation + Structure Boxes) */}
            <section>
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2.5">
                {t('Giải thích & Cấu trúc', 'Explanation & Structure')}
              </h2>
              <div className="duo-card rounded-2xl bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-6">
                {/* Core Purpose */}
                {lesson.lesson?.purpose && (
                  <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed">
                    {lesson.lesson.purpose}
                  </p>
                )}

                {/* Formula Callout Cards (forms) */}
                {forms.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
                      <BookMarked className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                      <span>{t('Cấu trúc câu', 'Sentence Structures')}</span>
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {forms.map((f, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border-2 border-sky-200/90 dark:border-sky-800/70 bg-sky-50/50 dark:bg-sky-950/25 p-4 flex flex-col justify-between gap-3"
                        >
                          <div>
                            <span className="inline-block px-2 py-0.5 rounded-md bg-sky-100 dark:bg-sky-900/70 text-sky-800 dark:text-sky-300 text-[10px] font-black uppercase tracking-wider mb-1.5">
                              {f.label}
                            </span>
                            <p className="text-sm font-bold text-sky-900 dark:text-sky-100 leading-snug">
                              {f.pattern}
                            </p>
                          </div>

                          <div className="pt-2.5 border-t-2 border-sky-200/60 dark:border-sky-800/50 flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => handleSpeak(f.example)}
                              className="duo-btn w-7 h-7 rounded-full shrink-0 bg-white dark:bg-slate-900 border-sky-300 dark:border-sky-700 text-sky-600 dark:text-sky-400 flex items-center justify-center cursor-pointer"
                              title={t('Nghe ví dụ', 'Listen to example')}
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                              <TapSentence text={f.example} onTapWord={handleTapWord} />
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Use Cases */}
                {useCases.length > 0 && (
                  <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <h3 className="text-sm font-black text-slate-900 dark:text-white">
                      {t('Cách dùng chính', 'Key Usage Scenarios')}
                    </h3>
                    <div className="space-y-2.5">
                      {useCases.map((uc, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                              <span className="text-emerald-600 dark:text-emerald-400 mr-1.5">
                                {idx + 1}.
                              </span>
                              {uc.title}
                            </p>
                            {uc.example && (
                              <button
                                type="button"
                                onClick={() => handleSpeak(uc.example.replace(/·/g, '. '))}
                                className="p-1 rounded-lg text-emerald-600 hover:bg-emerald-100/70 dark:hover:bg-emerald-950/60 shrink-0 cursor-pointer"
                                title={t('Nghe ví dụ', 'Listen')}
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                            {uc.detail}
                          </p>
                          {uc.example && (
                            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mt-1.5">
                              <TapSentence text={uc.example} onTapWord={handleTapWord} />
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Step-by-Step Formation */}
                {formation.length > 0 && (
                  <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <h3 className="text-sm font-black text-slate-900 dark:text-white">
                      {t('Các bước áp dụng', 'Step-by-Step Formation')}
                    </h3>
                    <div className="space-y-2.5">
                      {formation.map((step, idx) => (
                        <div key={idx} className="flex items-start gap-3">
                          <span className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                              {step.step}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                              {step.detail}
                            </p>
                            {step.example && (
                              <code className="inline-block mt-1.5 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-700 dark:text-slate-200">
                                {step.example}
                              </code>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Contrast Comparison Table */}
                {contrast && contrast.items?.length > 0 && (
                  <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <h3 className="text-sm font-black text-slate-900 dark:text-white">
                      {contrast.title}
                    </h3>
                    <div className="overflow-x-auto rounded-xl border-2 border-slate-200 dark:border-slate-800">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 dark:bg-slate-800/80 border-b-2 border-slate-200 dark:border-slate-800 text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            <th className="py-2.5 px-3.5">{t('Dạng / Mẫu', 'Form')}</th>
                            <th className="py-2.5 px-3.5">{t('Ý nghĩa / Vai trò', 'Usage')}</th>
                            <th className="py-2.5 px-3.5">{t('Ví dụ', 'Example')}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {contrast.items.map((item, idx) => (
                            <tr
                              key={idx}
                              className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                            >
                              <td className="py-2.5 px-3.5 font-black text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                                {item.form}
                              </td>
                              <td className="py-2.5 px-3.5 text-slate-600 dark:text-slate-300">
                                {item.meaning}
                              </td>
                              <td className="py-2.5 px-3.5">
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleSpeak(item.example)}
                                    className="text-slate-400 hover:text-emerald-600 shrink-0 cursor-pointer"
                                    title={t('Nghe', 'Listen')}
                                  >
                                    <Volume2 className="w-3.5 h-3.5" />
                                  </button>
                                  <span className="font-semibold text-slate-800 dark:text-slate-100">
                                    <TapSentence text={item.example} onTapWord={handleTapWord} />
                                  </span>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* SECTION 3: RICH BILINGUAL EXAMPLES WITH AUDIO */}
            {richExamples.length > 0 && (
              <section>
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2.5">
                  {t(`Ví dụ thực tế (${richExamples.length})`, `Real-World Examples (${richExamples.length})`)}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {richExamples.map((ex, idx) => (
                    <div
                      key={idx}
                      className="duo-card rounded-2xl bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-2.5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-black uppercase">
                            {ex.label}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleSpeak(ex.sentence)}
                            className={`duo-btn w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${
                              speakingText === ex.sentence
                                ? 'bg-emerald-600 border-emerald-700 text-white'
                                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-emerald-600 dark:text-emerald-400 hover:border-emerald-400'
                            }`}
                            title={t('Nghe câu ví dụ', 'Listen to sentence')}
                          >
                            <Play className="w-3 h-3 fill-current ml-0.5" />
                          </button>
                        </div>

                        <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                          <TapSentence text={ex.sentence} onTapWord={handleTapWord} />
                        </p>
                        {!isEn && ex.translation && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            {ex.translation}
                          </p>
                        )}
                      </div>

                      {ex.note && (
                        <p className="text-[11px] text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 rounded-xl border border-slate-100 dark:border-slate-800 leading-relaxed">
                          {ex.note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* SECTION 4: COMMON MISTAKES (✗ vs ✓) & SELF-CHECKLIST */}
            {(errors.length > 0 || checklist.length > 0 || lesson.mistake) && (
              <section>
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2.5">
                  {t('Lưu ý & Lỗi thường gặp', 'Notes & Common Mistakes')}
                </h2>
                <div className="duo-card rounded-2xl bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-6">
                  {/* Wrong vs Right Mistake Cards */}
                  {(errors.length > 0 || lesson.mistake) && (
                    <div className="space-y-3">
                      <h3 className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
                        <TriangleAlert className="w-4 h-4 text-rose-500" />
                        <span>{t('Lỗi hay mắc phải', 'Common Mistakes')}</span>
                      </h3>

                      {errors.length > 0 ? (
                        <div className="space-y-2.5">
                          {errors.map((err, idx) => (
                            <div
                              key={idx}
                              className="rounded-xl border-2 border-slate-200/90 dark:border-slate-800 p-3.5 space-y-1.5 bg-slate-50/40 dark:bg-slate-800/30"
                            >
                              <div className="flex items-start gap-2 text-xs sm:text-sm">
                                <span className="font-black text-rose-500 shrink-0">✗</span>
                                <span className="text-rose-600 dark:text-rose-400 line-through decoration-rose-400/70 font-medium">
                                  {err.wrong}
                                </span>
                              </div>
                              <div className="flex items-start gap-2 text-xs sm:text-sm">
                                <span className="font-black text-emerald-600 dark:text-emerald-400 shrink-0">✓</span>
                                <span className="text-emerald-700 dark:text-emerald-300 font-bold">
                                  <TapSentence text={err.correct} onTapWord={handleTapWord} />
                                </span>
                              </div>
                              {err.note && (
                                <p className="text-xs text-slate-500 dark:text-slate-400 pl-5 pt-0.5 leading-relaxed">
                                  {err.note}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="rounded-xl border-2 border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 p-3.5 text-xs text-amber-800 dark:text-amber-200">
                          {lesson.mistake}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Interactive Checklist */}
                  {checklist.length > 0 && (
                    <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <h3 className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
                        <ListChecks className="w-4 h-4 text-amber-500" />
                        <span>{t('Checklist kiểm tra nhanh trước khi làm bài', 'Quick Self-Check Before Practice')}</span>
                      </h3>
                      <div className="space-y-2">
                        {checklist.map((item, idx) => {
                          const isTicked = Boolean(checkedChecklist[idx]);
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() =>
                                setCheckedChecklist((prev) => ({ ...prev, [idx]: !prev[idx] }))
                              }
                              className={`w-full text-left flex items-start gap-2.5 p-3 rounded-xl border transition-all text-xs cursor-pointer ${
                                isTicked
                                  ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                                  : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-700/60 text-slate-700 dark:text-slate-300 hover:border-emerald-300'
                              }`}
                            >
                              {isTicked ? (
                                <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              ) : (
                                <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                              )}
                              <span className={isTicked ? 'line-through opacity-80' : ''}>{item}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* SECTION 5: INLINE INTERACTIVE PRACTICE (Parroto signature exercise stream) */}
            <section id="grammar-practice" ref={practiceRef} className="scroll-mt-24 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {t(`Luyện tập trực tiếp · ${questions.length} câu`, `Interactive Practice · ${questions.length}`)}
                  </h2>
                  {checkedCount > 0 && (
                    <button
                      type="button"
                      onClick={handleResetAllPractice}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-emerald-600 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{t('Làm lại hết', 'Reset all')}</span>
                    </button>
                  )}
                </div>

                {/* Difficulty Tactile Pills */}
                <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700 gap-1">
                  {(
                    [
                      { id: 'easy', label: t('Dễ', 'Easy') },
                      { id: 'medium', label: t('Vừa', 'Medium') },
                      { id: 'hard', label: t('Khó', 'Hard') },
                    ] as const
                  ).map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => handleSwitchDifficulty(d.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                        difficulty === d.id
                          ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                          : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Completion Banner when all questions checked */}
              {allChecked && (
                <div
                  className={`duo-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in ${
                    progressPct >= 80
                      ? 'bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-400 dark:border-emerald-700'
                      : 'bg-white dark:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/70 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-base font-black text-slate-900 dark:text-white">
                        {progressPct >= 80
                          ? t('Xuất sắc! Đã ghi nhận XP vào Cây Tri Thức', 'Awesome! XP added to your Knowledge Tree')
                          : t('Đã hoàn thành lượt luyện tập', 'Practice round completed')}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                        {t(
                          `Kết quả: ${correctCount}/${questions.length} câu đúng (${progressPct}%) · +${
                            progressPct >= 80 ? (progressPct >= 100 ? 150 : 100) : 40
                          } XP`,
                          `Score: ${correctCount}/${questions.length} correct (${progressPct}%) · +${
                            progressPct >= 80 ? (progressPct >= 100 ? 150 : 100) : 40
                          } XP`
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleResetAllPractice}
                      className="duo-btn px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      {t('Làm lại', 'Retry')}
                    </button>
                    {nextLesson && (
                      <button
                        type="button"
                        onClick={() => onSelectLesson(nextLesson)}
                        className="duo-btn px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 border-emerald-700 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <span>{t('Bài tiếp theo', 'Next Lesson')}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Numbered Practice Cards */}
              <div className="space-y-4">
                {questions.map((q, qIdx) => {
                  const ans = answers[qIdx];
                  const selected = ans?.selected || '';
                  const isChecked = Boolean(ans?.checked);
                  const isCorrect = Boolean(ans?.isCorrect);
                  const isFill = q.type === 'fill' || (!q.options && q.sentence?.includes('___'));
                  const { cleanSentence, inlineHint } = parseSentenceAndHint(q.sentence);

                  const hintParts: string[] = [];
                  if (inlineHint) hintParts.push(inlineHint);
                  if (q.hint && !hintParts.includes(q.hint)) hintParts.push(q.hint);
                  if (!isEn && q.hintVi && !hintParts.includes(q.hintVi)) hintParts.push(q.hintVi);
                  const hintText = hintParts.join(' · ');

                  return (
                    <div key={qIdx} className="space-y-1.5">
                      <div className="flex items-center justify-between px-1">
                        <span className="text-[11px] font-extrabold text-slate-400">
                          {qIdx + 1} / {questions.length}
                        </span>
                        {isChecked && (
                          <span
                            className={`text-[11px] font-black ${
                              isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'
                            }`}
                          >
                            {isCorrect ? t('✓ Chính xác', '✓ Correct') : t('✗ Chưa đúng', '✗ Incorrect')}
                          </span>
                        )}
                      </div>

                      <div className="duo-card rounded-2xl bg-white dark:bg-slate-900 p-5 space-y-4">
                        <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                          {q.prompt}
                        </p>

                        {/* Context Sentence + Separate Hint Row */}
                        {cleanSentence && (
                          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70">
                            <p className="text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
                              <TapSentence text={cleanSentence} onTapWord={handleTapWord} />
                            </p>
                            {hintText && (
                              <div className="mt-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-700/60 flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                                <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                                <div>
                                  <span className="font-bold text-amber-600 dark:text-amber-400">
                                    {t('Gợi ý: ', 'Hint: ')}
                                  </span>
                                  <span>{hintText}</span>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Options Grid OR Fill-in-blank Input */}
                        {!isFill && q.options ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {q.options.map((opt, oIdx) => {
                              const letter = String.fromCharCode(65 + oIdx);
                              const isChosen = selected === opt;
                              const isRightOpt =
                                opt.trim().toLowerCase() === q.answer.trim().toLowerCase();

                              let optCls =
                                'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-400 dark:hover:border-sky-500';
                              if (!isChecked && isChosen) {
                                optCls =
                                  'bg-sky-50 dark:bg-sky-950/60 border-sky-500 text-sky-900 dark:text-sky-100 font-bold';
                              } else if (isChecked) {
                                if (isRightOpt) {
                                  optCls =
                                    'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-bold';
                                } else if (isChosen && !isRightOpt) {
                                  optCls =
                                    'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-800 dark:text-rose-200';
                                } else {
                                  optCls =
                                    'bg-slate-50/50 dark:bg-slate-900 border-slate-200/60 dark:border-slate-800 text-slate-400 opacity-60';
                                }
                              }

                              return (
                                <button
                                  key={oIdx}
                                  type="button"
                                  disabled={isChecked}
                                  onClick={() => handleSelectValue(qIdx, opt)}
                                  className={`duo-btn p-3 rounded-xl text-left flex items-center gap-2.5 text-xs sm:text-sm ${
                                    isChecked ? 'cursor-default' : 'cursor-pointer'
                                  } ${optCls}`}
                                >
                                  <span
                                    className={`w-6 h-6 rounded-lg text-[11px] font-black flex items-center justify-center shrink-0 ${
                                      !isChecked && isChosen
                                        ? 'bg-sky-500 text-white'
                                        : isChecked && isRightOpt
                                          ? 'bg-emerald-600 text-white'
                                          : isChecked && isChosen && !isRightOpt
                                            ? 'bg-rose-500 text-white'
                                            : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300'
                                    }`}
                                  >
                                    {letter}
                                  </span>
                                  <span className="flex-1 leading-snug">{opt}</span>
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={selected}
                              disabled={isChecked}
                              onChange={(e) => handleSelectValue(qIdx, e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' && selected.trim() && !isChecked) {
                                  handleCheckOne(qIdx);
                                }
                              }}
                              placeholder={t('Gõ phần còn thiếu rồi nhấn Kiểm tra...', 'Type your answer and press Check...')}
                              className="flex-1 px-4 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 disabled:opacity-75"
                            />
                          </div>
                        )}

                        {/* Inline Feedback Callout + Check / Retry Action */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                          <div className="flex-1">
                            {isChecked && (
                              <div
                                className={`p-3 rounded-xl border-2 text-xs leading-relaxed flex items-start gap-2 ${
                                  isCorrect
                                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                                    : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                                }`}
                              >
                                {isCorrect ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                ) : (
                                  <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                                )}
                                <div>
                                  <p className="font-black uppercase tracking-wide text-[11px]">
                                    {isCorrect
                                      ? t('Chính xác!', 'Correct!')
                                      : t(`Chưa đúng · Đáp án: ${q.answer}`, `Incorrect · Answer: ${q.answer}`)}
                                  </p>
                                  {q.explain && <p className="mt-0.5 opacity-95">{q.explain}</p>}
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="flex justify-end shrink-0">
                            {!isChecked ? (
                              <button
                                type="button"
                                disabled={!selected.trim()}
                                onClick={() => handleCheckOne(qIdx)}
                                className="duo-btn px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 border-emerald-600 text-white text-xs font-black uppercase tracking-wider disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer inline-flex items-center gap-1.5"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>{t('Kiểm tra', 'Check')}</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleRetryOne(qIdx)}
                                className="duo-btn px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>{t('Làm lại', 'Retry')}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* RIGHT STICKY SIDEBAR (Desktop) */}
          <aside className="hidden lg:flex flex-col gap-4 sticky top-20">
            {/* Progress & Action CTA Card */}
            <div className="duo-card rounded-2xl bg-white dark:bg-slate-900 p-5 space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">
                    {t('Học xong bài này?', 'Ready to practice?')}
                  </h3>
                  <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                    {t(`Đúng ${correctCount}/${questions.length}`, `${correctCount}/${questions.length} correct`)}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mt-2">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={scrollToPractice}
                  className="duo-btn w-full py-2.5 px-4 rounded-xl bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 hover:border-emerald-400 text-slate-800 dark:text-slate-100 text-xs font-extrabold cursor-pointer flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>{t('Luyện tập ngay', 'Practice Below')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onStartTimedQuiz(lesson, difficulty)}
                  className="duo-btn w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 border-emerald-600 text-white text-xs font-extrabold cursor-pointer flex items-center justify-center gap-2"
                >
                  <Timer className="w-4 h-4" />
                  <span>
                    {t(
                      `Thi tính giờ (${difficulty === 'easy' ? 'Dễ' : difficulty === 'medium' ? 'Vừa' : 'Khó'})`,
                      `Timed Quiz (${difficulty.toUpperCase()})`
                    )}
                  </span>
                </button>

                {nextLesson && (
                  <button
                    type="button"
                    onClick={() => onSelectLesson(nextLesson)}
                    className="duo-btn w-full py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white border-slate-950 dark:border-slate-300 text-white dark:text-slate-900 text-xs font-extrabold cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>{t('Bài tiếp theo', 'Next Lesson')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Related Grammar Lessons Card */}
            {relatedLessons.length > 0 && (
              <div className="duo-card rounded-2xl bg-white dark:bg-slate-900 p-5 space-y-3">
                <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <Link2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>{t('Ngữ pháp liên quan', 'Related Grammar')}</span>
                </h3>
                <div className="space-y-2">
                  {relatedLessons.map((rel) => {
                    const relCefr = rel.id.slice(0, 2).toUpperCase();
                    const relDone = Boolean(state.completedLessons[rel.id]?.attempts);
                    return (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => onSelectLesson(rel)}
                        className="duo-btn w-full text-left px-3 py-2 rounded-xl bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-emerald-400 transition-all cursor-pointer flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                            {rel.title}
                          </p>
                          {!isEn && (
                            <p className="text-[10px] text-slate-400 truncate">{rel.titleVi}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {relDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                          <span
                            className={`px-1.5 py-0.5 rounded-md border text-[10px] font-black ${getCefrBadgeClass(
                              relCefr
                            )}`}
                          >
                            {relCefr}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* MOBILE STICKY BOTTOM BAR (Parroto narrow-viewport pattern) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t-2 border-slate-200 dark:border-slate-800 px-4 py-2.5 shadow-xl">
        <div className="max-w-xl mx-auto flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase text-slate-400">
              {t('Luyện tập', 'Practice')}
            </p>
            <p className="text-xs font-black text-emerald-600 dark:text-emerald-400">
              {t(`Đúng ${correctCount}/${questions.length}`, `${correctCount}/${questions.length} right`)}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={scrollToPractice}
              className="duo-btn px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {t('Luyện tập', 'Practice')}
            </button>
            <button
              type="button"
              onClick={() => onStartTimedQuiz(lesson, difficulty)}
              className="duo-btn px-3 py-1.5 rounded-xl bg-emerald-500 border-emerald-600 text-white text-xs font-bold cursor-pointer"
            >
              Quiz
            </button>
            {nextLesson && (
              <button
                type="button"
                onClick={() => onSelectLesson(nextLesson)}
                className="duo-btn px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-100 border-slate-950 dark:border-slate-300 text-white dark:text-slate-900 text-xs font-bold cursor-pointer"
              >
                {t('Tiếp →', 'Next →')}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tap-to-Lookup Dictionary Modal */}
      {lookupTarget && (
        <TapToLookupModal
          word={lookupTarget.word}
          rawWordText={lookupTarget.raw}
          onClose={() => setLookupTarget(null)}
        />
      )}
    </>
  );
}
