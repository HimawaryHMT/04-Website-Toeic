'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ReadingPassage, VocabWord } from '@/lib/types';
import {
  CATEGORY_LABELS_VI,
  QUESTION_TYPE_LABELS,
  getLevelMeta,
  getReadingLessonKey,
} from '@/lib/reading';
import { lookupWord } from '@/lib/curriculum';
import { useLearning } from '@/lib/store';
import { useI18n } from '@/lib/i18n';
import { TapSentence, TapToLookupModal } from '@/components/quiz/TapToLookupModal';
import { ReadingAudioBar } from './ReadingAudioBar';
import { ReadingPrintSheet } from './ReadingPrintSheet';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  HelpCircle,
  Highlighter,
  Printer,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';

interface ReadingPlayerProps {
  passage: ReadingPassage;
  hasNext: boolean;
  onBack: () => void;
  onNextPassage?: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function ReadingPlayer({
  passage,
  hasNext,
  onBack,
  onNextPassage,
}: ReadingPlayerProps) {
  const { recordQuizAttempt, toggleBookmark, isBookmarked } = useLearning();
  const { lang: language, isEn, t } = useI18n();
  const levelMeta = getLevelMeta(passage.level);

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [scoreSummary, setScoreSummary] = useState<{
    correct: number;
    total: number;
    percent: number;
    rating: number;
    xpGained: number;
  } | null>(null);

  // Interactive UI controls
  const [mobileTab, setMobileTab] = useState<'passage' | 'questions'>('passage');
  const [tapLookupEnabled, setTapLookupEnabled] = useState(true);
  const [showKeyVocab, setShowKeyVocab] = useState(false);
  const [activeAudioPara, setActiveAudioPara] = useState<number | null>(null);
  const [highlightedEvidence, setHighlightedEvidence] = useState<{
    paragraphIndex: number;
    quote: string;
    questionNum: number;
  } | null>(null);
  const [lookupTarget, setLookupTarget] = useState<{ word: VocabWord | null; raw: string } | null>(null);
  const [printMenuOpen, setPrintMenuOpen] = useState(false);
  const [printIncludeAnswers, setPrintIncludeAnswers] = useState(false);

  // Stopwatch timer
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const paragraphRefs = useRef<(HTMLDivElement | null)[]>([]);
  const questionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const printMenuRef = useRef<HTMLDivElement>(null);

  // Reset state whenever passage changes
  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setScoreSummary(null);
    setHighlightedEvidence(null);
    setActiveAudioPara(null);
    setElapsedSeconds(0);
    setMobileTab('passage');
    setShowKeyVocab(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [passage.id]);

  // Stopwatch
  useEffect(() => {
    if (submitted) return;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [submitted, passage.id]);

  // Close print menu on outside click
  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (printMenuRef.current && !printMenuRef.current.contains(e.target as Node)) {
        setPrintMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const answeredCount = Object.keys(answers).length;
  const totalQuestions = passage.questions.length;

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmit = () => {
    if (submitted) return;

    if (answeredCount < totalQuestions) {
      const msg =
        language === 'vi'
          ? `Bạn mới trả lời ${answeredCount}/${totalQuestions} câu hỏi. Bạn vẫn muốn nộp bài ngay bây giờ chứ?`
          : `You have answered ${answeredCount}/${totalQuestions} questions. Submit anyway?`;
      if (!confirm(msg)) return;
    }

    let correct = 0;
    for (const q of passage.questions) {
      if (answers[q.id] === q.answerIndex) {
        correct += 1;
      }
    }

    const percent = Math.round((correct / totalQuestions) * 100);
    const rating = percent >= 90 ? 3 : percent >= 80 ? 2 : percent >= 60 ? 1 : 0;
    const xpGained = percent >= 80 ? (rating === 3 ? 150 : 100) : 40;

    setScoreSummary({ correct, total: totalQuestions, percent, rating, xpGained });
    setSubmitted(true);

    if (percent >= 80) {
      try {
        confetti({
          particleCount: 85,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {
        // Ignore confetti errors in headless/non-canvas environments
      }
    }

    recordQuizAttempt({
      lessonId: getReadingLessonKey(passage.id),
      lessonTitle: `[${passage.level}] ${passage.title}`,
      trackId: 'reading',
      level: passage.level,
      correctCount: correct,
      totalQuestions,
      scorePercent: percent,
      rating,
    });
  };

  const handleRetry = () => {
    setAnswers({});
    setSubmitted(false);
    setScoreSummary(null);
    setHighlightedEvidence(null);
    setElapsedSeconds(0);
  };

  const handleShowEvidence = (paragraphIndex: number, quote: string, questionNum: number) => {
    setHighlightedEvidence({ paragraphIndex, quote, questionNum });
    setMobileTab('passage');
    setTimeout(() => {
      const targetEl = paragraphRefs.current[paragraphIndex];
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
  };

  const handleTapWord = (raw: string) => {
    if (!tapLookupEnabled) return;
    let found = lookupWord(raw);

    // Fallback to passage's own curated keyVocab so C1/C2 academic terms always resolve
    if (!found && passage.keyVocab?.length) {
      const clean = raw
        .toLowerCase()
        .replace(/[.,/#!$%^&*;:{}=\-_`~()?"'“”‘’]/g, '')
        .trim();
      const matched = passage.keyVocab.find((kv) => {
        const kvLower = kv.term.toLowerCase();
        return kvLower === clean || kvLower.includes(clean) || clean.startsWith(kvLower.slice(0, 5));
      });
      if (matched) {
        found = {
          term: matched.term,
          pos: matched.pos,
          meaningVi: matched.meaningVi,
          examples: matched.example ? [matched.example] : [],
        };
      }
    }

    setLookupTarget({ word: found, raw });
  };

  const handleSpeakVocab = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    window.speechSynthesis.speak(u);
  };

  const handlePrint = (withAnswers: boolean) => {
    setPrintIncludeAnswers(withAnswers);
    setPrintMenuOpen(false);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  const renderParagraphContent = (para: string, paraIdx: number) => {
    const isEvidenceHere =
      highlightedEvidence &&
      highlightedEvidence.paragraphIndex === paraIdx &&
      highlightedEvidence.quote &&
      para.includes(highlightedEvidence.quote);

    if (isEvidenceHere && highlightedEvidence) {
      const start = para.indexOf(highlightedEvidence.quote);
      const before = para.slice(0, start);
      const match = para.slice(start, start + highlightedEvidence.quote.length);
      const after = para.slice(start + highlightedEvidence.quote.length);

      return (
        <>
          {tapLookupEnabled ? <TapSentence text={before} onTapWord={handleTapWord} /> : before}
          <mark className="reading-evidence-mark bg-amber-200/90 dark:bg-amber-500/35 text-slate-900 dark:text-amber-100 rounded px-1 py-0.5 ring-2 ring-amber-400/80 dark:ring-amber-400/50">
            {tapLookupEnabled ? <TapSentence text={match} onTapWord={handleTapWord} /> : match}
          </mark>
          {tapLookupEnabled ? <TapSentence text={after} onTapWord={handleTapWord} /> : after}
        </>
      );
    }

    return tapLookupEnabled ? <TapSentence text={para} onTapWord={handleTapWord} /> : para;
  };

  const categoryDisplay =
    language === 'vi' ? CATEGORY_LABELS_VI[passage.category] || passage.category : passage.category;

  return (
    <>
      {/* Print-only PDF Worksheet */}
      <ReadingPrintSheet passage={passage} includeAnswers={printIncludeAnswers} />

      <div className="print:hidden w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 animate-fade-in">
        {/* Top Action Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-500 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{language === 'vi' ? 'Thư viện' : 'Library'}</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-2.5 py-1 rounded-lg text-xs font-black ${levelMeta.badgeClass}`}>
                CEFR {passage.level}
              </span>
              <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {categoryDisplay}
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-xs text-slate-400 font-semibold">
                <FileText className="w-3.5 h-3.5" />
                {passage.wordCount} {language === 'vi' ? 'từ' : 'words'}
              </span>
            </div>
          </div>

          {/* Right Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Stopwatch */}
            <div
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300"
              title={language === 'vi' ? 'Thời gian làm bài' : 'Elapsed time'}
            >
              <Clock className="w-3.5 h-3.5 text-indigo-500" />
              <span>{formatTime(elapsedSeconds)}</span>
            </div>

            {/* Tap-to-Lookup Toggle */}
            <button
              type="button"
              onClick={() => setTapLookupEnabled((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                tapLookupEnabled
                  ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-500'
              }`}
              title={
                language === 'vi'
                  ? 'Bật/Tắt chế độ chạm vào từ để tra nghĩa nhanh'
                  : 'Toggle tap-to-lookup dictionary'
              }
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {language === 'vi' ? 'Tra từ nhanh' : 'Tap Lookup'}
              </span>
            </button>

            {/* Key Vocab Button */}
            <button
              type="button"
              onClick={() => setShowKeyVocab((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                showKeyVocab
                  ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-amber-400'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>
                {language === 'vi' ? 'Từ vựng' : 'Vocab'} ({passage.keyVocab.length})
              </span>
            </button>

            {/* Print / Save PDF Menu */}
            <div className="relative" ref={printMenuRef}>
              <button
                type="button"
                onClick={() => setPrintMenuOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-500 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-indigo-500" />
                <span className="hidden sm:inline">PDF</span>
              </button>

              {printMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl p-2 z-30 text-xs animate-fade-in">
                  <button
                    type="button"
                    onClick={() => handlePrint(false)}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    {language === 'vi' ? 'In / Lưu PDF (Chỉ đề bài)' : 'Print / PDF (Worksheet Only)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePrint(true)}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-indigo-600 dark:text-indigo-400 cursor-pointer"
                  >
                    {language === 'vi'
                      ? 'In / Lưu PDF (Kèm đáp án & giải thích)'
                      : 'Print / PDF (With Answer Key)'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Collapsible Key Vocabulary Panel */}
        {showKeyVocab && (
          <div className="mb-6 p-5 rounded-3xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/60 animate-fade-in">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  {language === 'vi'
                    ? 'Từ vựng trọng tâm của bài đọc'
                    : 'Key Vocabulary in This Passage'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowKeyVocab(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {passage.keyVocab.map((kv, idx) => {
                const saved = isBookmarked(kv.term);
                const vocabObj: VocabWord = {
                  term: kv.term,
                  pos: kv.pos,
                  meaningVi: kv.meaningVi,
                  examples: kv.example ? [kv.example] : [],
                };
                return (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-amber-200/60 dark:border-slate-800 flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-black text-sm text-slate-900 dark:text-white">
                            {kv.term}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-500">
                            {kv.pos}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleSpeakVocab(kv.term)}
                            className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 cursor-pointer"
                            title={language === 'vi' ? 'Nghe phát âm' : 'Pronounce'}
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleBookmark(vocabObj, `reading-${passage.level}`)}
                            className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                              saved
                                ? 'text-amber-600 bg-amber-100 dark:bg-amber-950/80'
                                : 'text-slate-400 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                            title={saved ? t('Đã lưu sổ tay', 'Saved to notebook') : t('Lưu vào sổ tay', 'Save to notebook')}
                          >
                            {saved ? (
                              <BookmarkCheck className="w-3.5 h-3.5" />
                            ) : (
                              <Bookmark className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                      <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mt-1">
                        {kv.meaningVi}
                      </p>
                    </div>
                    {kv.example && (
                      <p className="text-[11px] italic text-slate-500 dark:text-slate-400 border-l-2 border-amber-300 pl-2">
                        “{kv.example}”
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Mobile Tab Switcher */}
        <div className="flex lg:hidden gap-2 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 mb-4 sticky top-[104px] z-20">
          <button
            type="button"
            onClick={() => setMobileTab('passage')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              mobileTab === 'passage'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {language === 'vi' ? 'Bài đọc' : 'Passage'}
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('questions')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              mobileTab === 'questions'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {language === 'vi'
              ? `Câu hỏi (${answeredCount}/${totalQuestions})`
              : `Questions (${answeredCount}/${totalQuestions})`}
          </button>
        </div>

        {/* Main Split-Pane Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT PANE: READING PASSAGE */}
          <article
            className={`lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-8 shadow-xs lg:sticky lg:top-20 lg:max-h-[calc(100vh-6.5rem)] lg:overflow-y-auto ${
              mobileTab === 'passage' ? 'block' : 'hidden lg:block'
            }`}
          >
            <header className="mb-5">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-tight">
                {passage.title}
              </h1>
              {!isEn && (
                <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 mt-1">
                  {passage.titleVi}
                </p>
              )}
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">{passage.subtitle}</p>
            </header>

            {/* Built-in Audio Narration Bar */}
            <div className="mb-5">
              <ReadingAudioBar
                paragraphs={passage.paragraphs}
                language={language}
                onActiveParagraphChange={setActiveAudioPara}
              />
            </div>

            {/* Active Evidence Banner */}
            {highlightedEvidence && (
              <div className="mb-4 flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700/70 text-xs text-amber-800 dark:text-amber-200">
                <div className="flex items-center gap-2 font-semibold">
                  <Highlighter className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>
                    {language === 'vi'
                      ? `Đang tô sáng dẫn chứng cho Câu ${highlightedEvidence.questionNum} (Đoạn ${highlightedEvidence.paragraphIndex + 1})`
                      : `Highlighting evidence for Question ${highlightedEvidence.questionNum} (Paragraph ${highlightedEvidence.paragraphIndex + 1})`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setHighlightedEvidence(null)}
                  className="p-1 rounded hover:bg-amber-200/60 dark:hover:bg-amber-800/50 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Tap-to-lookup tip */}
            {tapLookupEnabled && (
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mb-4 flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {language === 'vi'
                    ? 'Mẹo: Chạm vào bất kỳ từ tiếng Anh nào trong bài để tra nghĩa và lưu vào Sổ tay.'
                    : 'Tip: Click any English word in the passage to look it up and bookmark it.'}
                </span>
              </p>
            )}

            {/* Passage Paragraphs */}
            <div className="space-y-4">
              {passage.paragraphs.map((para, idx) => {
                const isReadingNow = activeAudioPara === idx;
                const isEvidencePara = highlightedEvidence?.paragraphIndex === idx;
                return (
                  <div
                    key={idx}
                    ref={(el) => {
                      paragraphRefs.current[idx] = el;
                    }}
                    className={`relative pl-8 pr-3 py-2.5 rounded-2xl transition-all duration-200 leading-relaxed text-[1rem] text-slate-800 dark:text-slate-200 ${
                      isEvidencePara
                        ? 'bg-amber-50/60 dark:bg-amber-950/20 border border-amber-300/80 dark:border-amber-800/60'
                        : isReadingNow
                          ? 'bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-300/70 dark:border-indigo-700/60'
                          : 'border border-transparent'
                    }`}
                  >
                    <span className="absolute left-2 top-3 w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-black text-slate-500 dark:text-slate-400 flex items-center justify-center select-none">
                      {idx + 1}
                    </span>
                    <p>{renderParagraphContent(para, idx)}</p>
                  </div>
                );
              })}
            </div>
          </article>

          {/* RIGHT PANE: COMPREHENSION QUESTIONS */}
          <section
            className={`lg:col-span-5 space-y-4 ${
              mobileTab === 'questions' ? 'block' : 'hidden lg:block'
            }`}
          >
            {/* Score Summary Card (after submit) */}
            {submitted && scoreSummary && (
              <div
                className={`p-5 rounded-3xl border shadow-sm animate-fade-in ${
                  scoreSummary.percent >= 80
                    ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      {language === 'vi' ? 'KẾT QUẢ ĐỌC HIỂU' : 'READING SCORE'}
                    </span>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-3xl font-black text-slate-900 dark:text-white">
                        {scoreSummary.percent}%
                      </span>
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                        ({scoreSummary.correct}/{scoreSummary.total}{' '}
                        {language === 'vi' ? 'câu đúng' : 'correct'})
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex text-amber-400">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`w-4 h-4 ${
                              s <= scoreSummary.rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-300 dark:text-slate-700'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-black">
                        +{scoreSummary.xpGained} XP
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={handleRetry}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-indigo-500 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{language === 'vi' ? 'Làm lại' : 'Retry'}</span>
                    </button>
                    {hasNext && onNextPassage && (
                      <button
                        type="button"
                        onClick={onNextPassage}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                      >
                        <span>{language === 'vi' ? 'Bài tiếp' : 'Next'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Question Progress Header + Quick Navigator */}
            <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs font-bold mb-2">
                <span className="text-slate-800 dark:text-slate-100">
                  {language === 'vi'
                    ? `Câu hỏi đọc hiểu (${totalQuestions} câu)`
                    : `Comprehension Quiz (${totalQuestions} Questions)`}
                </span>
                <span className="text-indigo-600 dark:text-indigo-400">
                  {answeredCount}/{totalQuestions}
                </span>
              </div>

              <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-3">
                <div
                  className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                  style={{ width: `${Math.round((answeredCount / totalQuestions) * 100)}%` }}
                />
              </div>

              {/* Jump Pills */}
              <div className="flex flex-wrap gap-1.5">
                {passage.questions.map((q, idx) => {
                  const chosen = answers[q.id];
                  const isAnswered = chosen !== undefined;
                  const isCorrect = submitted && chosen === q.answerIndex;
                  const isWrong = submitted && chosen !== q.answerIndex;

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() =>
                        questionRefs.current[idx]?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'center',
                        })
                      }
                      className={`w-7 h-7 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                        isCorrect
                          ? 'bg-emerald-500 text-white'
                          : isWrong
                            ? 'bg-rose-500 text-white'
                            : isAnswered
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Question List */}
            {passage.questions.map((q, qIdx) => {
              const selectedIdx = answers[q.id];
              const isCorrect = submitted && selectedIdx === q.answerIndex;
              const typeMeta = QUESTION_TYPE_LABELS[q.type];

              return (
                <div
                  key={q.id}
                  ref={(el) => {
                    questionRefs.current[qIdx] = el;
                  }}
                  className={`p-5 rounded-3xl border transition-all ${
                    submitted
                      ? isCorrect
                        ? 'bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-200 dark:border-emerald-900/70'
                        : 'bg-rose-50/40 dark:bg-rose-950/15 border-rose-200 dark:border-rose-900/70'
                      : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-black text-indigo-600 dark:text-indigo-400">
                      <span>
                        {language === 'vi' ? `Câu ${qIdx + 1}` : `Question ${qIdx + 1}`}
                      </span>
                      {submitted &&
                        (isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-500" />
                        ))}
                    </span>

                    <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-500 dark:text-slate-400">
                      {language === 'vi' ? typeMeta.vi : typeMeta.en}
                    </span>
                  </div>

                  <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug mb-3.5">
                    {tapLookupEnabled ? (
                      <TapSentence text={q.prompt} onTapWord={handleTapWord} />
                    ) : (
                      q.prompt
                    )}
                  </p>

                  {/* Options */}
                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = selectedIdx === optIdx;
                      const isRightOpt = optIdx === q.answerIndex;

                      let optionClasses =
                        'border-slate-200 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-800/50 hover:border-indigo-400 text-slate-700 dark:text-slate-200';
                      let badgeClasses =
                        'bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600';

                      if (!submitted && isSelected) {
                        optionClasses =
                          'border-indigo-500 bg-indigo-50/90 dark:bg-indigo-950/60 text-indigo-900 dark:text-indigo-100 ring-1 ring-indigo-500/40';
                        badgeClasses = 'bg-indigo-600 text-white border-indigo-600';
                      } else if (submitted) {
                        if (isRightOpt) {
                          optionClasses =
                            'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-100 font-semibold';
                          badgeClasses = 'bg-emerald-600 text-white border-emerald-600';
                        } else if (isSelected && !isRightOpt) {
                          optionClasses =
                            'border-rose-400 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-100';
                          badgeClasses = 'bg-rose-500 text-white border-rose-500';
                        } else {
                          optionClasses =
                            'border-slate-200/60 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/40 text-slate-400 dark:text-slate-500';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={submitted}
                          onClick={() => handleSelectOption(q.id, optIdx)}
                          className={`w-full text-left flex items-start gap-2.5 p-3 rounded-2xl border text-xs sm:text-[13px] transition-all ${
                            submitted ? 'cursor-default' : 'cursor-pointer'
                          } ${optionClasses}`}
                        >
                          <span
                            className={`w-6 h-6 rounded-lg text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5 ${badgeClasses}`}
                          >
                            {OPTION_LETTERS[optIdx]}
                          </span>
                          <span className="leading-snug flex-1">{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation & Evidence Highlight Button after submission */}
                  {submitted && (
                    <div className="mt-3.5 pt-3 border-t border-slate-200/70 dark:border-slate-700/70 space-y-2 text-xs">
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        <span className="font-black text-emerald-700 dark:text-emerald-400">
                          {language === 'vi' ? 'Giải thích: ' : 'Explanation: '}
                        </span>
                        {q.explanationVi}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          handleShowEvidence(q.evidenceParagraph, q.evidenceQuote, qIdx + 1)
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100/90 dark:bg-amber-950/70 hover:bg-amber-200/80 dark:hover:bg-amber-900/60 text-amber-800 dark:text-amber-200 text-[11px] font-bold transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>
                          {language === 'vi'
                            ? `Xem dẫn chứng (Đoạn ${q.evidenceParagraph + 1})`
                            : `Show evidence (Paragraph ${q.evidenceParagraph + 1})`}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Bottom Submit CTA */}
            {!submitted && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="w-full py-3.5 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm shadow-lg shadow-indigo-500/25 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {language === 'vi'
                      ? `Nộp bài & Chấm điểm (${answeredCount}/${totalQuestions})`
                      : `Submit & Check Answers (${answeredCount}/${totalQuestions})`}
                  </span>
                </button>
              </div>
            )}
          </section>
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
