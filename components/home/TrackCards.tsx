'use client';

import React from 'react';
import { BookOpen, Layers, GraduationCap, ArrowRight, FileText } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

interface TrackCardsProps {
  onSelectTrack: (track: 'grammar' | 'topics' | 'cefr' | 'reading') => void;
}

export function TrackCards({ onSelectTrack }: TrackCardsProps) {
  const { t } = useI18n();

  return (
    <section className="w-full my-12" aria-labelledby="tracks-heading">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <h2 id="tracks-heading" className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            {t('Chọn nội dung học', 'Choose Your Learning Track')}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t(
              'Bắt đầu bài học theo lộ trình khoa học, từ ngữ pháp chuẩn quốc tế, từ vựng học thuật đến đọc hiểu B1–C2.',
              'Follow a structured curriculum spanning international CEFR grammar, academic vocabulary, and B1–C2 reading comprehension.'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Track 1: Grammar CEFR */}
          <div
            onClick={() => onSelectTrack('grammar')}
            className="group relative flex flex-col justify-between p-6 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-800 hover:border-emerald-500/50 hover:shadow-xl dark:hover:shadow-emerald-950/20 transition-all duration-300 cursor-pointer overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform" />

            <div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-5 shadow-sm">
                <BookOpen className="w-6 h-6" />
              </div>
              <div className="inline-flex px-2.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold uppercase mb-2">
                {t('101 Bài học · A1 – C2', '101 Lessons · A1 – C2')}
              </div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                {t('Ngữ pháp theo bậc CEFR', 'CEFR Grammar')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-3 leading-relaxed">
                {t(
                  '101 bài trải đều sáu bậc từ A1 tới C2. Mỗi bài có phần lý thuyết ngắn gọn rồi tới bài kiểm tra ở ba mức Dễ, Vừa và Khó.',
                  '101 structured lessons across all six CEFR levels (A1–C2), pairing concise theory with Easy, Medium, and Hard practice quizzes.'
                )}
              </p>
            </div>

            <div className="pt-6 flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 group-hover:translate-x-1 transition-transform">
              <span>{t('Khám phá lộ trình', 'Explore Roadmap')}</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>

          {/* Track 2: Vocabulary by Topics */}
          <div
            onClick={() => onSelectTrack('topics')}
            className="group relative flex flex-col justify-between p-6 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-800 hover:border-amber-500/50 hover:shadow-xl dark:hover:shadow-amber-950/20 transition-all duration-300 cursor-pointer overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform" />

            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-5 shadow-sm">
                <Layers className="w-6 h-6" />
              </div>
              <div className="inline-flex px-2.5 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-[11px] font-bold uppercase mb-2">
                {t('25 Chủ đề · 5.000 Từ IELTS', '25 Topics · 5,000 IELTS Words')}
              </div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                {t('Từ vựng theo chủ đề', 'Topic Vocabulary')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-3 leading-relaxed">
                {t(
                  'Hơn 5.000 từ học thuật chia theo 25 chủ đề IELTS. Học bằng thẻ từ kèm nghĩa tiếng Việt, ví dụ và cách phát âm.',
                  'Over 5,000 academic words organized into 25 IELTS themes. Study with 3D flashcards, real examples, and native pronunciation.'
                )}
              </p>
            </div>

            <div className="pt-6 flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400 group-hover:translate-x-1 transition-transform">
              <span>{t('Học từ vựng chủ đề', 'Study Topic Decks')}</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>

          {/* Track 3: Vocabulary by CEFR */}
          <div
            onClick={() => onSelectTrack('cefr')}
            className="group relative flex flex-col justify-between p-6 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-800 hover:border-blue-500/50 hover:shadow-xl dark:hover:shadow-blue-950/20 transition-all duration-300 cursor-pointer overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform" />

            <div>
              <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-5 shadow-sm">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div className="inline-flex px-2.5 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-[11px] font-bold uppercase mb-2">
                {t('6 Cấp độ · 4.922 Từ Oxford', '6 Levels · 4,922 Oxford Words')}
              </div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {t('Từ vựng theo bậc CEFR', 'CEFR Vocabulary')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-3 leading-relaxed">
                {t(
                  'Từ vựng nền tảng theo chuẩn CEFR, sắp xếp theo sáu bậc A1 đến C2, hợp cho người mới bắt đầu xây gốc từ vựng.',
                  'Core Oxford vocabulary arranged across six CEFR levels from A1 to C2 — ideal for building a solid English foundation.'
                )}
              </p>
            </div>

            <div className="pt-6 flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400 group-hover:translate-x-1 transition-transform">
              <span>{t('Luyện từ vựng CEFR', 'Practice CEFR Vocab')}</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>

          {/* Track 4: Reading Comprehension B1-C2 */}
          <div
            onClick={() => onSelectTrack('reading')}
            className="group relative flex flex-col justify-between p-6 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-500/50 hover:shadow-xl dark:hover:shadow-indigo-950/20 transition-all duration-300 cursor-pointer overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform" />

            <div>
              <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-5 shadow-sm">
                <FileText className="w-6 h-6" />
              </div>
              <div className="inline-flex px-2.5 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold uppercase mb-2">
                {t('100 Bài đọc · B1 – C2', '100 Passages · B1 – C2')}
              </div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {t('Luyện Đọc hiểu CEFR', 'CEFR Reading')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-3 leading-relaxed">
                {t(
                  '100 bài đọc B1–C2 kèm 7–10 câu hỏi trắc nghiệm mỗi bài, nghe audio giọng US/UK, tra từ 1 chạm, dẫn chứng trực quan và xuất PDF.',
                  '100 B1–C2 reading passages with 7–10 comprehension questions each, US/UK audio narration, tap-to-lookup, evidence highlights, and PDF print.'
                )}
              </p>
            </div>

            <div className="pt-6 flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 group-hover:translate-x-1 transition-transform">
              <span>{t('Luyện đọc hiểu ngay', 'Start Reading Now')}</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
