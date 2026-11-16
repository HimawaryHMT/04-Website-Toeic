'use client';

import React, { useState, useEffect } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { HeroSection } from '@/components/home/HeroSection';
import { LearningTree } from '@/components/tree/LearningTree';
import { TrackCards } from '@/components/home/TrackCards';
import { RoadmapView } from '@/components/roadmap/RoadmapView';
import { ReviewHub } from '@/components/review/ReviewHub';
import { HistoryView } from '@/components/history/HistoryView';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { useLearning } from '@/lib/store';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export default function HomePage() {
  const { isAdmin } = useLearning();
  const [currentView, setCurrentView] = useState<'home' | 'path' | 'review' | 'history' | 'admin'>('home');
  const [initialTrack, setInitialTrack] = useState<'grammar' | 'topics' | 'cefr'>('grammar');

  // Route guard: If user requests admin view without admin privileges, redirect to home
  useEffect(() => {
    if (currentView === 'admin' && !isAdmin) {
      setCurrentView('home');
    }
  }, [currentView, isAdmin]);

  const handleSelectTrackFromHome = (track: 'grammar' | 'topics' | 'cefr') => {
    setInitialTrack(track);
    setCurrentView('path');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (view: 'home' | 'path' | 'review' | 'history' | 'admin') => {
    if (view === 'admin' && !isAdmin) {
      alert('Bạn không có quyền truy cập vào Bảng Quản Trị Hệ Thống.');
      return;
    }
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Global Topbar */}
      <Header currentView={currentView} onNavigate={handleNavigate} />

      {/* Main View Router */}
      <main className="flex-1">
        {currentView === 'home' && (
          <div className="animate-fade-in px-4">
            <HeroSection onExplore={() => handleNavigate('path')} />
            <LearningTree />
            <TrackCards onSelectTrack={handleSelectTrackFromHome} />
          </div>
        )}

        {currentView === 'path' && (
          <RoadmapView initialTrack={initialTrack} />
        )}

        {currentView === 'review' && (
          <ReviewHub />
        )}

        {currentView === 'history' && (
          <HistoryView />
        )}

        {currentView === 'admin' && (
          isAdmin ? (
            <div className="animate-fade-in">
              <AdminDashboard onNavigate={handleNavigate} />
            </div>
          ) : (
            <div className="max-w-md mx-auto my-20 p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl animate-fade-in">
              <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                Không Có Quyền Quản Trị
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                Khu vực này chỉ dành riêng cho Quản trị viên (Admin). Vui lòng đăng nhập bằng tài khoản Quản trị để tiếp tục.
              </p>
              <button
                onClick={() => handleNavigate('home')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Quay lại Trang Chủ</span>
              </button>
            </div>
          )
        )}
      </main>

      {/* Footer */}
      {currentView !== 'admin' && <Footer onNavigate={handleNavigate} />}
    </div>
  );
}
