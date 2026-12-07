'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Loader2,
  KeyRound,
  Info,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { useLearning } from '@/lib/store';
import { useI18n } from '@/lib/i18n';

export type AuthModalTab = 'login' | 'register' | 'forgot' | 'reset';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: AuthModalTab;
}

export function AuthModal({ isOpen, onClose, defaultTab = 'login' }: AuthModalProps) {
  const [tab, setTab] = useState<AuthModalTab>(defaultTab);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const { refreshUser, clearPasswordRecovery } = useLearning();
  const { t } = useI18n();

  // Sync tab with defaultTab whenever the modal opens or defaultTab changes
  useEffect(() => {
    if (isOpen) {
      setTab(defaultTab);
      setErrorMsg('');
      setSuccessMsg('');
      setPassword('');
      setConfirmPassword('');
    }
  }, [isOpen, defaultTab]);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  if (!isOpen) return null;

  const switchTab = (next: AuthModalTab) => {
    setTab(next);
    setErrorMsg('');
    setSuccessMsg('');
    setPassword('');
    setConfirmPassword('');
  };

  const handleClose = () => {
    if (tab === 'reset') {
      clearPasswordRecovery();
    }
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!isSupabaseConfigured || !supabase) {
      setErrorMsg(
        t(
          'Supabase chưa được cấu hình. Hãy kiểm tra URL và ANON_KEY trong tệp .env.local!',
          'Supabase is not configured. Please check URL and ANON_KEY in .env.local!'
        )
      );
      return;
    }

    setLoading(true);
    try {
      if (tab === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) {
          if (error.message.toLowerCase().includes('invalid login credentials')) {
            throw new Error(
              t(
                'Email hoặc mật khẩu không chính xác! Vui lòng kiểm tra lại.',
                'Invalid email or password! Please check and try again.'
              )
            );
          }
          throw error;
        }
        setSuccessMsg(
          t('Đăng nhập thành công! Đang chuyển hướng...', 'Logged in successfully! Redirecting...')
        );
        await refreshUser();
        setTimeout(onClose, 600);
      } else if (tab === 'register') {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { display_name: displayName.trim() || email.trim().split('@')[0] },
          },
        });
        if (error) throw error;
        setSuccessMsg(
          t('Đăng ký thành công! Đang chuyển hướng...', 'Account created! Redirecting...')
        );
        await refreshUser();
        setTimeout(onClose, 800);
      } else if (tab === 'forgot') {
        if (resendCooldown > 0) return;
        const cleanEmail = email.trim();
        const redirectTo =
          typeof window !== 'undefined' ? window.location.origin : undefined;

        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo,
        });
        if (error) throw error;

        setResendCooldown(60);
        setSuccessMsg(
          t(
            'Nếu email này đã được đăng ký, chúng tôi đã gửi liên kết đặt lại mật khẩu tới hộp thư của bạn. Vui lòng kiểm tra cả mục Thư rác (Spam).',
            'If this email is registered, we have sent a password reset link to your inbox. Please also check your Spam folder.'
          )
        );
      } else if (tab === 'reset') {
        if (password.length < 6) {
          throw new Error(
            t('Mật khẩu mới phải có tối thiểu 6 ký tự.', 'New password must be at least 6 characters.')
          );
        }
        if (password !== confirmPassword) {
          throw new Error(
            t('Mật khẩu xác nhận không khớp!', 'Confirm password does not match!')
          );
        }

        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;

        setSuccessMsg(
          t(
            'Đặt lại mật khẩu thành công! Bạn đã có thể tiếp tục sử dụng tài khoản.',
            'Password updated successfully! You can now continue using your account.'
          )
        );
        clearPasswordRecovery();
        await refreshUser();
        setTimeout(onClose, 1000);
      }
    } catch (err: any) {
      setErrorMsg(
        err.message || t('Đã có lỗi xảy ra. Vui lòng thử lại!', 'An error occurred. Please try again!')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-md animate-fade-in">
      {/* Outer Card with Ambient Glow */}
      <div className="relative w-full max-w-md bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-8 overflow-hidden transition-all">
        {/* Ambient Top Glow Orbs */}
        <div className="absolute -top-16 -left-16 w-44 h-44 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -right-16 w-44 h-44 bg-teal-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          aria-label={t('Đóng', 'Close')}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Badge & Title */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-800/80 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold tracking-wide uppercase mb-3">
            {tab === 'forgot' || tab === 'reset' ? (
              <KeyRound className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
            )}
            <span>
              {tab === 'forgot' || tab === 'reset'
                ? t('HMT Flash · Khôi phục tài khoản', 'HMT Flash · Account Recovery')
                : 'HMT Flash · Learning Journey'}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {tab === 'login' && t('Chào mừng trở lại! 👋', 'Welcome back! 👋')}
            {tab === 'register' && t('Khởi đầu hành trình! 🚀', 'Start your journey! 🚀')}
            {tab === 'forgot' && t('Quên mật khẩu?', 'Forgot Password?')}
            {tab === 'reset' && t('Đặt mật khẩu mới', 'Set New Password')}
          </h2>

          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-xs mx-auto leading-relaxed">
            {tab === 'login' &&
              t(
                'Đăng nhập để duy trì chuỗi Streak và tiếp tục nuôi lớn Cây tri thức.',
                'Log in to keep your streak alive and keep growing your Knowledge Tree.'
              )}
            {tab === 'register' &&
              t(
                'Tạo tài khoản để đồng bộ toàn bộ điểm XP và tiến độ học lên đám mây.',
                'Create an account to sync all your XP and learning progress to the cloud.'
              )}
            {tab === 'forgot' &&
              t(
                'Nhập địa chỉ email đã đăng ký để nhận liên kết đặt lại mật khẩu qua hộp thư.',
                'Enter your registered email address to receive a password reset link.'
              )}
            {tab === 'reset' &&
              t(
                'Nhập mật khẩu mới cho tài khoản của bạn (tối thiểu 6 ký tự).',
                'Enter a new password for your account (at least 6 characters).'
              )}
          </p>
        </div>

        {/* Segmented Control (only shown on login/register) */}
        {(tab === 'login' || tab === 'register') && (
          <div className="flex p-1.5 bg-slate-100 dark:bg-slate-800/90 rounded-2xl mb-6 border border-slate-200/60 dark:border-slate-700/60 shadow-inner">
            <button
              type="button"
              onClick={() => switchTab('login')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                tab === 'login'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {t('Đăng nhập', 'Log In')}
            </button>
            <button
              type="button"
              onClick={() => switchTab('register')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                tab === 'register'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {t('Đăng ký tài khoản', 'Sign Up')}
            </button>
          </div>
        )}

        {/* Error / Success Feedback */}
        {errorMsg && (
          <div className="mb-4 p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-700 dark:text-rose-300 rounded-2xl flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
            <span className="font-medium">{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-xs text-emerald-700 dark:text-emerald-300 rounded-2xl flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
            <span className="font-semibold">{successMsg}</span>
          </div>
        )}

        {/* Form Fields */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {tab === 'register' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('Tên hiển thị của bạn', 'Display Name')}
              </label>
              <div className="relative group">
                <div className="absolute left-3.5 top-3.5 text-slate-400 group-focus-within:text-emerald-500 transition-colors">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={t('Ví dụ: Alex Nguyễn', 'e.g. Alex Nguyen')}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500 transition-all font-medium"
                />
              </div>
            </div>
          )}

          {tab !== 'reset' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('Địa chỉ Email', 'Email Address')}
              </label>
              <div className="relative group">
                <div className="absolute left-3.5 top-3.5 text-slate-400 group-focus-within:text-emerald-500 transition-colors">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500 transition-all font-medium"
                />
              </div>
            </div>
          )}

          {tab !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {tab === 'reset' ? t('Mật khẩu mới', 'New Password') : t('Mật khẩu', 'Password')}
                </label>
                {tab === 'login' && (
                  <button
                    type="button"
                    onClick={() => switchTab('forgot')}
                    className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    {t('Quên mật khẩu?', 'Forgot password?')}
                  </button>
                )}
              </div>
              <div className="relative group">
                <div className="absolute left-3.5 top-3.5 text-slate-400 group-focus-within:text-emerald-500 transition-colors">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('Tối thiểu 6 ký tự', 'At least 6 characters')}
                  className="w-full pl-10 pr-11 py-3 bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500 transition-all font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 rounded-lg transition-colors cursor-pointer"
                  title={showPassword ? t('Ẩn mật khẩu', 'Hide password') : t('Hiện mật khẩu', 'Show password')}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {tab === 'reset' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('Xác nhận mật khẩu mới', 'Confirm New Password')}
              </label>
              <div className="relative group">
                <div className="absolute left-3.5 top-3.5 text-slate-400 group-focus-within:text-emerald-500 transition-colors">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={t('Nhập lại mật khẩu mới', 'Re-enter new password')}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500 transition-all font-medium"
                />
              </div>
            </div>
          )}

          {/* Demo / Internal Email Info Notice on Forgot Password */}
          {tab === 'forgot' && (
            <div className="p-3.5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 text-[11px] text-amber-800 dark:text-amber-200 flex items-start gap-2.5 leading-relaxed">
              <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold mb-0.5">
                  {t('Dùng tài khoản nội bộ / email ảo?', 'Using a demo or internal email?')}
                </p>
                <p className="opacity-90">
                  {t(
                    'Nếu tài khoản của bạn không truy cập được hộp thư Gmail thật, vui lòng liên hệ Quản trị viên (Admin) để được cấp lại mật khẩu mới trực tiếp trong Bảng Quản Trị.',
                    'If your account cannot access a real Gmail inbox, please contact an Administrator to reset your password directly from the Admin Dashboard.'
                  )}
                </p>
              </div>
            </div>
          )}

          {/* Action Button */}
          <button
            type="submit"
            disabled={loading || (tab === 'forgot' && resendCooldown > 0)}
            className="w-full py-3.5 mt-2 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs sm:text-sm rounded-2xl shadow-lg shadow-emerald-600/25 hover:shadow-emerald-600/35 active:scale-[0.98] disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t('Đang xử lý dữ liệu...', 'Processing...')}</span>
              </>
            ) : tab === 'login' ? (
              <>
                <span>{t('Đăng nhập vào HMT Flash', 'Log In to HMT Flash')}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            ) : tab === 'register' ? (
              <>
                <span>{t('Tạo tài khoản & Lưu tiến độ', 'Sign Up & Save Progress')}</span>
                <Sparkles className="w-4 h-4" />
              </>
            ) : tab === 'forgot' ? (
              <>
                <Mail className="w-4 h-4" />
                <span>
                  {resendCooldown > 0
                    ? t(`Gửi lại sau ${resendCooldown}s`, `Resend in ${resendCooldown}s`)
                    : t('Gửi liên kết đặt lại mật khẩu', 'Send Password Reset Link')}
                </span>
              </>
            ) : (
              <>
                <KeyRound className="w-4 h-4" />
                <span>{t('Lưu mật khẩu mới', 'Save New Password')}</span>
              </>
            )}
          </button>
        </form>

        {/* Bottom Switcher Link */}
        <div className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">
          {tab === 'login' && (
            <p>
              {t('Chưa có tài khoản?', "Don't have an account?")}{' '}
              <button
                type="button"
                onClick={() => switchTab('register')}
                className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                {t('Đăng ký ngay', 'Sign up now')}
              </button>
            </p>
          )}
          {tab === 'register' && (
            <p>
              {t('Đã có tài khoản?', 'Already have an account?')}{' '}
              <button
                type="button"
                onClick={() => switchTab('login')}
                className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                {t('Đăng nhập tại đây', 'Log in here')}
              </button>
            </p>
          )}
          {tab === 'forgot' && (
            <button
              type="button"
              onClick={() => switchTab('login')}
              className="inline-flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t('Quay lại Đăng nhập', 'Back to Log In')}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
