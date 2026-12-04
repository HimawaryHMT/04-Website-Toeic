'use client';

import React from 'react';
import { useI18n } from '@/lib/i18n';

interface FooterProps {
  onNavigate: (view: 'home' | 'path' | 'reading' | 'review' | 'history' | 'admin') => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { t } = useI18n();

  return (
    <footer className="print:hidden w-full border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mt-20 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-slate-100 dark:border-slate-800">
          {/* Brand */}
          <div className="text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start text-xl font-black text-slate-900 dark:text-white">
              <span>HMT</span>
              <span className="inline-flex items-center justify-center w-5 h-5 mx-1 rounded-full bg-emerald-500 text-white text-xs font-bold">
                ⚡
              </span>
              <span>Flash</span>
              <span className="text-emerald-500 font-extrabold">.</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {t(
                'Trò chơi học từ vựng IELTS, đọc hiểu và ngữ pháp xếp theo sáu bậc CEFR, từ A1 đến C2.',
                'Interactive IELTS vocabulary, reading comprehension, and CEFR grammar across all six levels from A1 to C2.'
              )}
            </p>
          </div>

          {/* Links */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-bold text-slate-600 dark:text-slate-400">
            <button
              onClick={() => onNavigate('home')}
              className="hover:text-emerald-600 transition-colors cursor-pointer"
            >
              {t('Trang chủ', 'Home')}
            </button>
            <button
              onClick={() => onNavigate('path')}
              className="hover:text-emerald-600 transition-colors cursor-pointer"
            >
              {t('Lộ trình', 'Path')}
            </button>
            <button
              onClick={() => onNavigate('reading')}
              className="hover:text-indigo-600 transition-colors cursor-pointer"
            >
              {t('Đọc hiểu', 'Reading')}
            </button>
            <button
              onClick={() => onNavigate('review')}
              className="hover:text-emerald-600 transition-colors cursor-pointer"
            >
              {t('Ôn tập', 'Review')}
            </button>
            <button
              onClick={() => onNavigate('history')}
              className="hover:text-emerald-600 transition-colors cursor-pointer"
            >
              {t('Lịch sử', 'History')}
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-slate-400 text-xs gap-3">
          <p>
            {t(
              '© 2026 HMT Flash. Phát triển từ HMT Center.',
              '© 2026 HMT Flash. Developed by HMT Center.'
            )}
          </p>
          <p className="text-[11px]">
            {t(
              'Hệ thống Gamification Cây tri thức, 101 bài ngữ pháp & 100 bài đọc hiểu chuẩn quốc tế.',
              'Knowledge Tree Gamification, 101 Grammar Lessons & 100 International Reading Passages.'
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
