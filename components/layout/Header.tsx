'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useLearning } from '@/lib/store';
import { AppView } from '@/lib/types';
import { AuthModal, AuthModalTab } from '@/components/auth/AuthModal';
import { Sun, Moon, Laptop, LogOut, Flame, ChevronDown, RotateCcw, Shield } from 'lucide-react';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
}

export function Header({ currentView, onNavigate }: HeaderProps) {
  const {
    state,
    user,
    userProfile,
    isAdmin,
    isPasswordRecovery,
    clearPasswordRecovery,
    updatePreferences,
    signOut,
    resetAccountProgress,
  } = useLearning();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authDefaultTab, setAuthDefaultTab] = useState<AuthModalTab>('login');
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const { textSize, theme, language } = state.preferences;

  // Auto-open password reset modal when returning from a Supabase recovery link
  useEffect(() => {
    if (isPasswordRecovery) {
      setAuthDefaultTab('reset');
      setAuthModalOpen(true);
    }
  }, [isPasswordRecovery]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const cycleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
    updatePreferences({ theme: nextTheme });
  };

  const toggleLanguage = () => {
    updatePreferences({ language: language === 'vi' ? 'en' : 'vi' });
  };

  return (
    <>
      <header className="print:hidden sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center gap-6">
            <button
              onClick={() => onNavigate('home')}
              className="flex flex-col text-left group cursor-pointer focus:outline-none"
              aria-label={language === 'vi' ? 'Về trang chủ HMT Flash' : 'Go to HMT Flash Home'}
            >
              <div className="flex items-center text-xl font-black tracking-tight text-slate-900 dark:text-white">
                <span>HMT</span>
                <span className="inline-flex items-center justify-center w-5 h-5 mx-1 rounded-full bg-emerald-500 text-white text-xs font-bold shadow-sm">
                  ⚡
                </span>
                <span>Flash</span>
                <span className="text-emerald-500 font-extrabold">.</span>
              </div>
              <span className="text-[9px] font-bold tracking-widest uppercase text-slate-600 dark:text-slate-300 -mt-0.5">
                {language === 'vi' ? 'TỪ HMT CENTER' : 'BY HMT CENTER'}
              </span>
            </button>

            {/* Main Navigation */}
            <nav className="hidden md:flex items-center gap-1 lg:gap-1.5 ml-1 lg:ml-2">
              <button
                onClick={() => onNavigate('home')}
                className={`px-2.5 lg:px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  currentView === 'home'
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                {language === 'vi' ? 'Trang chủ' : 'Home'}
              </button>
              <button
                onClick={() => onNavigate('path')}
                className={`px-2.5 lg:px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  currentView === 'path'
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                {language === 'vi' ? 'Lộ trình' : 'Path'}
              </button>
              <button
                onClick={() => onNavigate('reading')}
                className={`px-2.5 lg:px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  currentView === 'reading'
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                {language === 'vi' ? 'Đọc hiểu' : 'Reading'}
              </button>
              <button
                onClick={() => onNavigate('review')}
                className={`px-2.5 lg:px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  currentView === 'review'
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                {language === 'vi' ? 'Ôn tập' : 'Review'}
              </button>
              <button
                onClick={() => onNavigate('history')}
                className={`px-2.5 lg:px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  currentView === 'history'
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                {language === 'vi' ? 'Lịch sử' : 'History'}
              </button>
              {isAdmin && (
                <button
                  onClick={() => onNavigate('admin')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                    currentView === 'admin'
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 font-bold border border-amber-300 dark:border-amber-700 shadow-sm'
                      : 'text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5 text-amber-500" />
                  <span>Admin</span>
                </button>
              )}
            </nav>
          </div>

          {/* Right Tools */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Streak Badge */}
            <div
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/50 text-amber-700 dark:text-amber-400 text-xs font-bold"
              title={language === 'vi' ? `${state.streak} ngày học liên tiếp` : `${state.streak}-day learning streak`}
            >
              <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span>{state.streak}</span>
            </div>

            {/* Text Size S/M/L */}
            <div className="hidden sm:inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/80 p-0.5 text-xs">
              {(['S', 'M', 'L'] as const).map((size) => (
                <button
                  key={size}
                  onClick={() => updatePreferences({ textSize: size })}
                  className={`w-6 h-6 rounded flex items-center justify-center font-bold transition-colors cursor-pointer ${
                    textSize === size
                      ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                  title={language === 'vi' ? `Cỡ chữ: ${size}` : `Font size: ${size}`}
                >
                  {size}
                </button>
              ))}
            </div>

            {/* Theme Toggle */}
            <button
              onClick={cycleTheme}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title={language === 'vi' ? `Giao diện: ${theme}` : `Theme: ${theme}`}
              aria-label={language === 'vi' ? 'Đổi giao diện' : 'Switch theme'}
            >
              {theme === 'light' ? (
                <Sun className="w-4 h-4 text-amber-500" />
              ) : theme === 'dark' ? (
                <Moon className="w-4 h-4 text-indigo-400" />
              ) : (
                <Laptop className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {/* Language Toggle VI / EN */}
            <button
              onClick={toggleLanguage}
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-bold tracking-wider hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title={language === 'vi' ? 'Đổi ngôn ngữ VI ↔ EN' : 'Switch language VI ↔ EN'}
            >
              <span className={language === 'vi' ? 'text-emerald-600 font-extrabold' : 'text-slate-400'}>
                VI
              </span>
              <span className="text-slate-300 dark:text-slate-600 mx-1">/</span>
              <span className={language === 'en' ? 'text-emerald-600 font-extrabold' : 'text-slate-400'}>
                EN
              </span>
            </button>

            {/* Account Area */}
            {!user ? (
              <button
                onClick={() => {
                  setAuthDefaultTab('login');
                  setAuthModalOpen(true);
                }}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 hover:border-emerald-500 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/30 transition-all text-xs font-semibold cursor-pointer"
              >
                <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold text-[11px]">
                  ↗
                </div>
                <span className="text-slate-700 dark:text-slate-200 font-bold">
                  {language === 'vi' ? 'Đăng nhập' : 'Log in'}
                </span>
              </button>
            ) : (
              <div className="relative" ref={menuRef}>
                {/* User Info Trigger Button */}
                <button
                  onClick={() => setAccountMenuOpen(!accountMenuOpen)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all text-xs font-semibold cursor-pointer ${
                    isAdmin
                      ? 'border-amber-300 dark:border-amber-700/80 bg-amber-50/60 dark:bg-amber-950/40 hover:border-amber-500'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 hover:border-emerald-500'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full text-white flex items-center justify-center font-bold text-[11px] ${
                    isAdmin ? 'bg-amber-600' : 'bg-emerald-600'
                  }`}>
                    {(user.email?.[0] || 'U').toUpperCase()}
                  </div>
                  <span className="max-w-[100px] truncate text-slate-700 dark:text-slate-200">
                    {userProfile?.displayName || user.user_metadata?.display_name || user.email?.split('@')[0]}
                  </span>
                  {isAdmin && (
                    <Shield className="w-3 h-3 text-amber-500 flex-shrink-0" />
                  )}
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {/* Dropdown Menu for Logged In User */}
                {accountMenuOpen && (
                  <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-4 text-xs z-50 animate-fade-in">
                    <div className="flex items-center gap-3 mb-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div className={`w-9 h-9 rounded-full text-white flex items-center justify-center font-bold text-sm ${
                        isAdmin ? 'bg-amber-600' : 'bg-emerald-600'
                      }`}>
                        {(user.email?.[0] || 'U').toUpperCase()}
                      </div>
                      <div className="overflow-hidden">
                        <div className="flex items-center gap-1.5">
                          <p className="font-bold text-slate-900 dark:text-white text-sm truncate">
                            {userProfile?.displayName || user.user_metadata?.display_name || (language === 'vi' ? 'Người học' : 'Learner')}
                          </p>
                          {isAdmin && (
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                              ADMIN
                            </span>
                          )}
                        </div>
                        <p className="text-slate-400 text-[11px] truncate">{user.email}</p>
                      </div>
                    </div>

                    <div className="space-y-1 mb-3">
                      <div className="flex justify-between py-1 text-slate-600 dark:text-slate-300">
                        <span>{language === 'vi' ? 'Tổng XP:' : 'Total XP:'}</span>
                        <span className="font-bold text-emerald-600">{state.totalXp.toLocaleString()} XP</span>
                      </div>
                      <div className="flex justify-between py-1 text-slate-600 dark:text-slate-300">
                        <span>{language === 'vi' ? 'Chuỗi Streak:' : 'Streak:'}</span>
                        <span className="font-bold text-amber-500">
                          {state.streak} {language === 'vi' ? 'ngày' : 'days'}
                        </span>
                      </div>
                    </div>

                    {/* Admin Dashboard Quick Access in Dropdown */}
                    {isAdmin && (
                      <button
                        onClick={() => {
                          onNavigate('admin');
                          setAccountMenuOpen(false);
                        }}
                        className="w-full flex items-center justify-center gap-2 py-2 mb-2 bg-gradient-to-r from-amber-500/10 to-orange-500/10 text-amber-700 dark:text-amber-300 hover:from-amber-500/20 hover:to-orange-500/20 border border-amber-300/60 dark:border-amber-700/60 rounded-xl font-bold transition-all cursor-pointer text-xs shadow-xs"
                      >
                        <Shield className="w-3.5 h-3.5 text-amber-500" />
                        <span>{language === 'vi' ? 'Bảng Quản Trị Admin' : 'Admin Dashboard'}</span>
                      </button>
                    )}

                    <button
                      onClick={() => {
                        const msg =
                          language === 'vi'
                            ? 'Bạn có chắc chắn muốn đặt lại toàn bộ điểm XP, chuỗi Streak và tiến độ bài học của tài khoản này về ban đầu (0 XP, Streak 1 ngày)?'
                            : 'Are you sure you want to reset all XP, streak, and lesson progress for this account back to zero (0 XP, 1-day streak)?';
                        if (confirm(msg)) {
                          resetAccountProgress();
                          setAccountMenuOpen(false);
                        }
                      }}
                      className="w-full flex items-center justify-center gap-2 py-1.5 mb-1.5 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded-xl font-medium transition-colors cursor-pointer text-xs"
                      title={
                        language === 'vi'
                          ? 'Đặt lại tiến độ về 0 cho tài khoản này'
                          : 'Reset learning progress back to 0 for this account'
                      }
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{language === 'vi' ? 'Đặt lại tiến độ tài khoản' : 'Reset Account Progress'}</span>
                    </button>

                    <button
                      onClick={() => {
                        signOut();
                        setAccountMenuOpen(false);
                      }}
                      className="w-full flex items-center justify-center gap-2 py-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl font-semibold transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{language === 'vi' ? 'Đăng xuất' : 'Log out'}</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="flex md:hidden items-center justify-around border-t border-slate-100 dark:border-slate-800/80 px-2 py-1.5 bg-slate-50/50 dark:bg-slate-900/50 text-xs font-semibold">
          <button
            onClick={() => onNavigate('home')}
            className={`px-2.5 py-1 rounded-lg ${currentView === 'home' ? 'text-emerald-600 font-bold' : 'text-slate-500'}`}
          >
            {language === 'vi' ? 'Trang chủ' : 'Home'}
          </button>
          <button
            onClick={() => onNavigate('path')}
            className={`px-2.5 py-1 rounded-lg ${currentView === 'path' ? 'text-emerald-600 font-bold' : 'text-slate-500'}`}
          >
            {language === 'vi' ? 'Lộ trình' : 'Path'}
          </button>
          <button
            onClick={() => onNavigate('reading')}
            className={`px-2.5 py-1 rounded-lg ${currentView === 'reading' ? 'text-indigo-600 font-bold' : 'text-slate-500'}`}
          >
            {language === 'vi' ? 'Đọc hiểu' : 'Reading'}
          </button>
          <button
            onClick={() => onNavigate('review')}
            className={`px-2.5 py-1 rounded-lg ${currentView === 'review' ? 'text-emerald-600 font-bold' : 'text-slate-500'}`}
          >
            {language === 'vi' ? 'Ôn tập' : 'Review'}
          </button>
          <button
            onClick={() => onNavigate('history')}
            className={`px-2.5 py-1 rounded-lg ${currentView === 'history' ? 'text-emerald-600 font-bold' : 'text-slate-500'}`}
          >
            {language === 'vi' ? 'Lịch sử' : 'History'}
          </button>
          {isAdmin && (
            <button
              onClick={() => onNavigate('admin')}
              className={`px-3 py-1 rounded-lg flex items-center gap-1 ${currentView === 'admin' ? 'text-amber-600 font-bold' : 'text-amber-500'}`}
            >
              <Shield className="w-3 h-3" />
              <span>Admin</span>
            </button>
          )}
        </div>
      </header>

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => {
          setAuthModalOpen(false);
          if (isPasswordRecovery) {
            clearPasswordRecovery();
          }
        }}
        defaultTab={authDefaultTab}
      />
    </>
  );
}
