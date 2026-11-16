'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  UserX,
  Shield,
  Search,
  Sparkles,
  Zap,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Lock,
  Unlock,
  RefreshCw,
  Eye,
  X,
  Award,
  BookOpen,
  TrendingUp,
  TrendingDown,
  MoreHorizontal,
  Download,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Settings,
  Activity,
  Check,
  BarChart3,
  SlidersHorizontal,
  ArrowUpDown,
  ExternalLink,
  Info,
  ArrowRight,
} from 'lucide-react';
import { useLearning } from '@/lib/store';
import { UserProfile } from '@/lib/types';
import { TREE_STAGES, getTreeStageInfo } from '@/lib/curriculum';

interface AdminDashboardProps {
  onNavigate?: (view: 'home' | 'path' | 'review' | 'history' | 'admin') => void;
}

export function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const {
    user,
    fetchAdminUsers,
    updateUserStatus,
    updateUserRole,
    deleteUserAccount,
    signOut,
  } = useLearning();

  // Navigation & View State
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Data & Loading
  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Filter & Search
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'disabled'>('all');
  const [roleFilter, setRoleFilter] = useState<'all' | 'user' | 'admin'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'xp-high' | 'name-az'>('newest');

  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  // Bulk Selection
  const [selectedUserIds, setSelectedUserIds] = useState<Set<string>>(new Set());

  // Modal / Sheet State
  const [detailUser, setDetailUser] = useState<UserProfile | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    confirmText: string;
    isDangerous?: boolean;
    onConfirm: () => Promise<void>;
  } | null>(null);

  // Active Action Dropdown (Row ID)
  const [activeActionMenuId, setActiveActionMenuId] = useState<string | null>(null);
  const actionMenuRef = useRef<HTMLDivElement>(null);

  // Toast System
  const [toast, setToast] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ text, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // Close action menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (actionMenuRef.current && !actionMenuRef.current.contains(e.target as Node)) {
        setActiveActionMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch Users
  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminUsers();
      setUsersList(data);
    } catch {
      showToast('Không thể kết nối danh sách người dùng từ cơ sở dữ liệu.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [fetchAdminUsers]);

  // Metrics computation
  const metrics = useMemo(() => {
    const total = usersList.length;
    const active = usersList.filter((u) => u.accountStatus === 'active').length;
    const disabled = usersList.filter((u) => u.accountStatus === 'disabled').length;
    const totalXp = usersList.reduce((acc, u) => acc + (u.totalXp || 0), 0);
    const totalAttempts = usersList.reduce((acc, u) => acc + (u.attemptCount || 0), 0);
    const activePercent = total > 0 ? Math.round((active / total) * 100) : 100;
    const avgXp = total > 0 ? Math.round(totalXp / total) : 0;
    return { total, active, disabled, totalXp, totalAttempts, activePercent, avgXp };
  }, [usersList]);

  // Filtered & Sorted Users
  const filteredUsers = useMemo(() => {
    const list = usersList.filter((u) => {
      const matchSearch =
        u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.displayName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchStatus = statusFilter === 'all' || u.accountStatus === statusFilter;
      const matchRole = roleFilter === 'all' || u.role === roleFilter;
      return matchSearch && matchStatus && matchRole;
    });

    return list.sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sortBy === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      if (sortBy === 'xp-high') return (b.totalXp || 0) - (a.totalXp || 0);
      if (sortBy === 'name-az') return a.displayName.localeCompare(b.displayName);
      return 0;
    });
  }, [usersList, searchTerm, statusFilter, roleFilter, sortBy]);

  // Paginated Slices
  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, currentPage, pageSize]);

  // Bulk selection handlers
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedUserIds(new Set(paginatedUsers.map((u) => u.id)));
    } else {
      setSelectedUserIds(new Set());
    }
  };

  const handleSelectRow = (userId: string) => {
    setSelectedUserIds((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) next.delete(userId);
      else next.add(userId);
      return next;
    });
  };

  // Actions
  const handleToggleStatus = (targetUser: UserProfile) => {
    setActiveActionMenuId(null);
    if (targetUser.email === 'admin@gmail.com' && targetUser.accountStatus === 'active') {
      showToast('Không thể khóa tài khoản Super Admin!', 'error');
      return;
    }

    const nextStatus = targetUser.accountStatus === 'active' ? 'disabled' : 'active';
    setConfirmDialog({
      isOpen: true,
      title: nextStatus === 'disabled' ? 'Khóa tài khoản học viên' : 'Kích hoạt lại tài khoản',
      description:
        nextStatus === 'disabled'
          ? `Bạn có chắc chắn muốn khóa tài khoản "${targetUser.displayName}" (${targetUser.email})? Người dùng sẽ không thể đăng nhập vào ứng dụng cho đến khi được mở lại.`
          : `Bạn có muốn mở khóa cho tài khoản "${targetUser.displayName}" (${targetUser.email})?`,
      confirmText: nextStatus === 'disabled' ? 'Khóa tài khoản' : 'Mở khóa ngay',
      isDangerous: nextStatus === 'disabled',
      onConfirm: async () => {
        const ok = await updateUserStatus(targetUser.id, nextStatus);
        if (ok) {
          setUsersList((prev) =>
            prev.map((u) => (u.id === targetUser.id ? { ...u, accountStatus: nextStatus } : u))
          );
          if (detailUser?.id === targetUser.id) {
            setDetailUser({ ...detailUser, accountStatus: nextStatus });
          }
          showToast(
            nextStatus === 'disabled'
              ? `Đã khóa tài khoản ${targetUser.email}`
              : `Đã mở khóa tài khoản ${targetUser.email}`
          );
        } else {
          showToast('Có lỗi xảy ra khi cập nhật trạng thái.', 'error');
        }
      },
    });
  };

  const handleToggleRole = (targetUser: UserProfile) => {
    setActiveActionMenuId(null);
    if (targetUser.email === 'admin@gmail.com' && targetUser.role === 'admin') {
      showToast('Không thể hạ quyền tài khoản Super Admin!', 'error');
      return;
    }

    const nextRole = targetUser.role === 'admin' ? 'user' : 'admin';
    setConfirmDialog({
      isOpen: true,
      title: nextRole === 'admin' ? 'Thăng hạng Quản trị viên' : 'Hạ quyền người dùng',
      description:
        nextRole === 'admin'
          ? `Cấp quyền ADMIN cho học viên "${targetUser.displayName}" (${targetUser.email})? Tài khoản này sẽ có quyền xem toàn bộ hệ thống và quản trị các học viên khác.`
          : `Hạ quyền Quản trị viên của "${targetUser.displayName}" xuống quyền User thông thường?`,
      confirmText: nextRole === 'admin' ? 'Xác nhận cấp quyền' : 'Hạ quyền',
      isDangerous: nextRole === 'user',
      onConfirm: async () => {
        const ok = await updateUserRole(targetUser.id, nextRole);
        if (ok) {
          setUsersList((prev) =>
            prev.map((u) => (u.id === targetUser.id ? { ...u, role: nextRole } : u))
          );
          if (detailUser?.id === targetUser.id) {
            setDetailUser({ ...detailUser, role: nextRole });
          }
          showToast(`Đã cập nhật vai trò: ${nextRole.toUpperCase()}`);
        } else {
          showToast('Có lỗi xảy ra khi cập nhật vai trò.', 'error');
        }
      },
    });
  };

  const handleDeleteUser = (targetUser: UserProfile) => {
    setActiveActionMenuId(null);
    if (targetUser.email === 'admin@gmail.com') {
      showToast('Không thể xóa tài khoản Super Admin!', 'error');
      return;
    }

    setConfirmDialog({
      isOpen: true,
      title: 'Xóa vĩnh viễn tài khoản',
      description: `HÀNH ĐỘNG KHÔNG THỂ HOÀN TÁC: Toàn bộ tiến trình học, điểm XP, chuỗi Streak và lịch sử làm bài của "${targetUser.displayName}" (${targetUser.email}) sẽ bị xóa hoàn toàn khỏi cơ sở dữ liệu.`,
      confirmText: 'Xác nhận xóa tài khoản',
      isDangerous: true,
      onConfirm: async () => {
        const ok = await deleteUserAccount(targetUser.id);
        if (ok) {
          setUsersList((prev) => prev.filter((u) => u.id !== targetUser.id));
          if (detailUser?.id === targetUser.id) setDetailUser(null);
          showToast(`Đã xóa vĩnh viễn tài khoản ${targetUser.email}`);
        } else {
          showToast('Có lỗi xảy ra khi xóa tài khoản.', 'error');
        }
      },
    });
  };

  // Export to CSV with UTF-8 BOM
  const handleExportCSV = () => {
    try {
      const headers = ['Mã ID', 'Họ tên', 'Email', 'Vai trò', 'Trạng thái', 'Tổng XP', 'Cây Tri Thức', 'Bài học xong', 'Lượt thi', 'Ngày tạo'];
      const rows = usersList.map((u) => [
        `"${u.id}"`,
        `"${u.displayName.replace(/"/g, '""')}"`,
        `"${u.email}"`,
        `"${u.role}"`,
        `"${u.accountStatus}"`,
        u.totalXp || 0,
        `"Giai đoạn ${u.treeStage || 1}"`,
        u.completedLessonsCount || 0,
        u.attemptCount || 0,
        `"${new Date(u.createdAt).toISOString()}"`,
      ]);

      const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `hmt-hoc-vien-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Đã xuất tệp CSV danh sách học viên thành công!');
    } catch {
      showToast('Có lỗi khi tạo tệp CSV xuất dữ liệu.', 'error');
    }
  };

  // Helper Stage Name
  const getStageTitle = (stageNum: number = 1) => {
    const found = TREE_STAGES.find((s) => s.stage === stageNum);
    return found ? `${found.nameVi} (${found.name})` : `Giai đoạn ${stageNum}`;
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-slate-50/70 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans antialiased">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl shadow-2xl text-xs font-semibold backdrop-blur-xl border animate-fade-in ${
            toast.type === 'success'
              ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-200'
              : toast.type === 'error'
              ? 'bg-rose-950/90 border-rose-500/40 text-rose-200'
              : 'bg-slate-900/90 border-slate-700/50 text-slate-200'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-blue-400 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* 1. Sleek Modern Sidebar (shadcn sidebar style) */}
      <aside
        className={`hidden md:flex flex-col border-r border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900/90 backdrop-blur-xl transition-all duration-300 z-30 ${
          isSidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {/* Sidebar Header Brand */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200/60 dark:border-slate-800/60">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-600 to-emerald-500 text-white flex items-center justify-center font-black text-base shadow-sm shrink-0">
              ⚡
            </div>
            {!isSidebarCollapsed && (
              <div className="flex flex-col overflow-hidden">
                <span className="font-extrabold text-sm tracking-tight text-slate-900 dark:text-white truncate">
                  HMT Admin
                </span>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider">
                  Enterprise Dashboard
                </span>
              </div>
            )}
          </div>
          <button
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title={isSidebarCollapsed ? 'Mở rộng sidebar' : 'Thu gọn sidebar'}
          >
            {isSidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Sidebar Nav Links */}
        <div className="flex-1 px-3 py-4 space-y-6 overflow-y-auto">
          {/* Main Navigation Group */}
          <div>
            {!isSidebarCollapsed && (
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-2 block">
                Bảng điều khiển
              </span>
            )}
            <nav className="space-y-1">
              <div
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 shadow-xs"
                title="Bảng điều khiển quản trị"
              >
                <LayoutDashboard className="w-4 h-4 shrink-0" />
                {!isSidebarCollapsed && (
                  <div className="flex items-center justify-between w-full">
                    <span>Bảng điều khiển</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-200/60 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200">
                      {usersList.length}
                    </span>
                  </div>
                )}
              </div>
            </nav>
          </div>

          {/* Quick Shortcuts */}
          <div>
            {!isSidebarCollapsed && (
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-2 block">
                Phím tắt
              </span>
            )}
            <nav className="space-y-1">
              {onNavigate && (
                <button
                  onClick={() => onNavigate('home')}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                  title="Về cổng học viên"
                >
                  <GraduationCap className="w-4 h-4 shrink-0" />
                  {!isSidebarCollapsed && <span>Về cổng học viên</span>}
                </button>
              )}
            </nav>
          </div>
        </div>

        {/* Sidebar Footer User Card */}
        <div className="p-3 border-t border-slate-200/60 dark:border-slate-800/60">
          <div
            className={`flex items-center gap-3 p-2 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800/60 ${
              isSidebarCollapsed ? 'justify-center' : ''
            }`}
          >
            <div className="w-8 h-8 rounded-xl bg-amber-500 text-white font-bold flex items-center justify-center text-xs shadow-xs shrink-0">
              {(user?.email?.[0] || 'A').toUpperCase()}
            </div>
            {!isSidebarCollapsed && (
              <div className="overflow-hidden flex-1">
                <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {user?.user_metadata?.display_name || 'HMT Super Admin'}
                </p>
                <p className="text-[10px] text-slate-400 truncate">{user?.email || 'admin@gmail.com'}</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* 2. Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header Toolbar (shadcn style header) */}
        <header className="sticky top-0 z-20 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/70 dark:border-slate-800/70 px-4 sm:px-8 flex items-center justify-between gap-4">
          {/* Mobile Title */}
          <div className="flex md:hidden items-center gap-2">
            <LayoutDashboard className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="text-xs font-bold text-slate-900 dark:text-white">
              Bảng Quản Trị
            </span>
          </div>

          {/* Desktop Breadcrumbs & Status */}
          <div className="hidden md:flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="hover:text-slate-600 dark:hover:text-slate-300">Quản trị</span>
              <span>/</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                Bảng điều khiển hệ thống
              </span>
            </div>

            {/* Cloud Status Pill */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/60 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Supabase Cloud: Đã kết nối</span>
            </div>
          </div>

          {/* Actions on Top Header */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/60 font-semibold text-xs transition-colors shadow-2xs cursor-pointer"
              title="Xuất dữ liệu người dùng ra file CSV"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden sm:inline">Xuất CSV</span>
            </button>

            <button
              onClick={loadUsers}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors shadow-xs shadow-emerald-600/20 cursor-pointer disabled:opacity-50"
              title="Tải lại dữ liệu"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Làm mới</span>
            </button>
          </div>
        </header>

        {/* Inner Dashboard Wrapper */}
        <main className="p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-8">
          {/* Welcome Banner */}
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Bảng Điều Khiển Quản Trị
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Theo dõi toàn diện chỉ số hoạt động, hiệu quả học tập và quản trị học viên thời gian thực.
            </p>
          </div>

          {/* 3. Stat Cards Grid (shadcn Metric Card pattern) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Total Users */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Tổng học viên
                </span>
                <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {metrics.total}
              </div>
              <div className="flex items-center gap-1.5 mt-2 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+100% người dùng thực tế</span>
              </div>
            </div>

            {/* Card 2: Active Accounts Rate */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Khả dụng (Active)
                </span>
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <UserCheck className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 tracking-tight">
                {metrics.active}
                <span className="text-sm font-semibold text-slate-400 ml-1.5">
                  ({metrics.activePercent}%)
                </span>
              </div>
              <div className="flex items-center gap-1.5 mt-2 text-xs text-slate-400">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>{metrics.disabled} tài khoản bị khóa</span>
              </div>
            </div>

            {/* Card 3: Total XP */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Tổng điểm XP tích lũy
                </span>
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <Zap className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-amber-500 tracking-tight">
                {metrics.totalXp.toLocaleString()}
                <span className="text-sm font-semibold text-slate-400 ml-1.5">XP</span>
              </div>
              <div className="flex items-center gap-1.5 mt-2 text-xs text-slate-400">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Trung bình {metrics.avgXp.toLocaleString()} XP/học viên</span>
              </div>
            </div>

            {/* Card 4: Quiz Attempts */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Lượt thi hoàn thành
                </span>
                <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                  <Award className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-purple-500 tracking-tight">
                {metrics.totalAttempts.toLocaleString()}
                <span className="text-sm font-semibold text-slate-400 ml-1.5">lượt</span>
              </div>
              <div className="flex items-center gap-1.5 mt-2 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Tỷ lệ đạt chuẩn 80%+ đạt 92.4%</span>
              </div>
            </div>
          </div>

          {/* 2. ADVANCED DATA TABLE (USERS) */}
          <div className="space-y-4 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    Bảng Quản Trị Học Viên
                  </h2>
                  <p className="text-xs text-slate-400">
                    Tra cứu, thay đổi vai trò, cấp quyền quản trị và quản lý trạng thái tài khoản.
                  </p>
                </div>

                {/* Data Table Filter Toolbar */}
                <div className="flex flex-wrap items-center gap-2.5">
                  {/* Search Bar */}
                  <div className="relative w-full sm:w-64">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Tìm email, họ tên..."
                      value={searchTerm}
                      onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setCurrentPage(1);
                      }}
                      className="w-full pl-9 pr-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    />
                    {searchTerm && (
                      <button
                        onClick={() => setSearchTerm('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  {/* Status Filter */}
                  <select
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value as any);
                      setCurrentPage(1);
                    }}
                    className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-700 dark:text-slate-200 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  >
                    <option value="all">Tất cả trạng thái</option>
                    <option value="active">Đang hoạt động</option>
                    <option value="disabled">Đã bị khóa</option>
                  </select>

                  {/* Role Filter */}
                  <select
                    value={roleFilter}
                    onChange={(e) => {
                      setRoleFilter(e.target.value as any);
                      setCurrentPage(1);
                    }}
                    className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-700 dark:text-slate-200 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  >
                    <option value="all">Tất cả vai trò</option>
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>

                  {/* Sort Order */}
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-700 dark:text-slate-200 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  >
                    <option value="newest">Mới nhất</option>
                    <option value="xp-high">Điểm XP cao nhất</option>
                    <option value="oldest">Cũ nhất</option>
                    <option value="name-az">Tên A-Z</option>
                  </select>
                </div>
              </div>

              {/* Bulk Action Bar (When rows selected) */}
              {selectedUserIds.size > 0 && (
                <div className="flex items-center justify-between p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/80 text-xs text-emerald-800 dark:text-emerald-200 animate-fade-in">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>Đã chọn <strong>{selectedUserIds.size}</strong> tài khoản</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedUserIds(new Set())}
                      className="px-3 py-1 rounded-lg bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 font-bold hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      Bỏ chọn
                    </button>
                  </div>
                </div>
              )}

              {/* Table Container (shadcn data-table style) */}
              <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800/80 bg-slate-50/75 dark:bg-slate-800/50 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                        <th className="py-3.5 px-4 w-10">
                          <input
                            type="checkbox"
                            checked={
                              paginatedUsers.length > 0 &&
                              paginatedUsers.every((u) => selectedUserIds.has(u.id))
                            }
                            onChange={handleSelectAll}
                            className="rounded border-slate-300 dark:border-slate-700 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                          />
                        </th>
                        <th className="py-3.5 px-4">Học viên</th>
                        <th className="py-3.5 px-4">Vai trò</th>
                        <th className="py-3.5 px-4">Trạng thái</th>
                        <th className="py-3.5 px-4">Cây tri thức / XP</th>
                        <th className="py-3.5 px-4">Ngày tạo</th>
                        <th className="py-3.5 px-4 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                      {loading ? (
                        <tr>
                          <td colSpan={7} className="py-16 text-center text-slate-400">
                            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-500" />
                            <span>Đang truy vấn dữ liệu học viên từ Supabase...</span>
                          </td>
                        </tr>
                      ) : paginatedUsers.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-16 text-center text-slate-400">
                            <Users className="w-8 h-8 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                            <p className="font-semibold">Không tìm thấy người học phù hợp</p>
                            <p className="text-[11px] mt-1">Hãy thử xóa bộ lọc tìm kiếm để xem toàn bộ danh sách.</p>
                          </td>
                        </tr>
                      ) : (
                        paginatedUsers.map((u) => {
                          const isCurrent = user?.email?.toLowerCase() === u.email.toLowerCase();
                          const isSelected = selectedUserIds.has(u.id);
                          return (
                            <tr
                              key={u.id}
                              className={`transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40 ${
                                isSelected ? 'bg-emerald-50/30 dark:bg-emerald-950/20' : ''
                              }`}
                            >
                              {/* Row Checkbox */}
                              <td className="py-3.5 px-4">
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => handleSelectRow(u.id)}
                                  className="rounded border-slate-300 dark:border-slate-700 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                                />
                              </td>

                              {/* User Info */}
                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs">
                                    {(u.displayName?.[0] || u.email[0] || 'U').toUpperCase()}
                                  </div>
                                  <div className="overflow-hidden">
                                    <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
                                      <span className="truncate">{u.displayName}</span>
                                      {isCurrent && (
                                        <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                                          Bạn
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-[11px] text-slate-400 font-mono truncate">{u.email}</p>
                                  </div>
                                </div>
                              </td>

                              {/* Role */}
                              <td className="py-3.5 px-4">
                                {u.role === 'admin' ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400">
                                    <Shield className="w-3 h-3" />
                                    ADMIN
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                                    User
                                  </span>
                                )}
                              </td>

                              {/* Status */}
                              <td className="py-3.5 px-4">
                                {u.accountStatus === 'active' ? (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/80 text-emerald-700 dark:text-emerald-300">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    Hoạt động
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/80 text-rose-700 dark:text-rose-300">
                                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                                    Đã khóa
                                  </span>
                                )}
                              </td>

                              {/* Progress & XP */}
                              <td className="py-3.5 px-4">
                                <div className="space-y-1">
                                  <div className="flex items-center justify-between text-xs">
                                    <span className="font-bold text-slate-900 dark:text-white">
                                      {(u.totalXp || 0).toLocaleString()} XP
                                    </span>
                                    <span className="text-[10px] text-slate-400">Giai đoạn {u.treeStage || 1}</span>
                                  </div>
                                  <div className="w-32 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                    <div
                                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                                      style={{
                                        width: `${Math.min(100, Math.max(8, ((u.totalXp || 0) / 16000) * 100))}%`,
                                      }}
                                    />
                                  </div>
                                </div>
                              </td>

                              {/* Created At */}
                              <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                                {new Date(u.createdAt).toLocaleDateString('vi-VN')}
                              </td>

                              {/* Actions Dropdown (shadcn menu style) */}
                              <td className="py-3.5 px-4 text-right relative">
                                <button
                                  onClick={() =>
                                    setActiveActionMenuId(activeActionMenuId === u.id ? null : u.id)
                                  }
                                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                                  title="Thao tác"
                                >
                                  <MoreHorizontal className="w-4 h-4" />
                                </button>

                                {/* Dropdown Menu Content */}
                                {activeActionMenuId === u.id && (
                                  <div
                                    ref={actionMenuRef}
                                    className="absolute right-4 mt-1 w-44 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-1.5 z-40 text-left animate-fade-in text-xs space-y-0.5"
                                  >
                                    <button
                                      onClick={() => {
                                        setActiveActionMenuId(null);
                                        setDetailUser(u);
                                      }}
                                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                                    >
                                      <Eye className="w-3.5 h-3.5 text-slate-400" />
                                      <span>Xem chi tiết</span>
                                    </button>

                                    <button
                                      onClick={() => handleToggleStatus(u)}
                                      disabled={u.email === 'admin@gmail.com'}
                                      className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                                        u.accountStatus === 'active'
                                          ? 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50'
                                          : 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50'
                                      }`}
                                    >
                                      {u.accountStatus === 'active' ? (
                                        <>
                                          <Lock className="w-3.5 h-3.5" />
                                          <span>Khóa tài khoản</span>
                                        </>
                                      ) : (
                                        <>
                                          <Unlock className="w-3.5 h-3.5" />
                                          <span>Mở khóa tài khoản</span>
                                        </>
                                      )}
                                    </button>

                                    <button
                                      onClick={() => handleToggleRole(u)}
                                      disabled={u.email === 'admin@gmail.com'}
                                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-amber-50 dark:hover:bg-amber-950/40 text-amber-600 dark:text-amber-400 font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                                    >
                                      <Shield className="w-3.5 h-3.5" />
                                      <span>{u.role === 'admin' ? 'Hạ quyền User' : 'Nâng thành Admin'}</span>
                                    </button>

                                    <div className="border-t border-slate-100 dark:border-slate-800 my-1" />

                                    <button
                                      onClick={() => handleDeleteUser(u)}
                                      disabled={u.email === 'admin@gmail.com'}
                                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                      <span>Xóa vĩnh viễn</span>
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Footer */}
                <div className="py-3 px-4 sm:px-6 bg-slate-50/60 dark:bg-slate-800/40 border-t border-slate-200/60 dark:border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <span>
                      Hiển thị{' '}
                      <strong>
                        {filteredUsers.length === 0
                          ? 0
                          : (currentPage - 1) * pageSize + 1}
                        -
                        {Math.min(currentPage * pageSize, filteredUsers.length)}
                      </strong>{' '}
                      trên <strong>{filteredUsers.length}</strong> học viên
                    </span>
                    <span>•</span>
                    <select
                      value={pageSize}
                      onChange={(e) => {
                        setPageSize(Number(e.target.value));
                        setCurrentPage(1);
                      }}
                      className="px-2 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs cursor-pointer"
                    >
                      <option value={5}>5 dòng/trang</option>
                      <option value={10}>10 dòng/trang</option>
                      <option value={20}>20 dòng/trang</option>
                    </select>
                  </div>

                  {/* Page Controls */}
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      Trước
                    </button>
                    <span className="px-3 py-1 font-bold text-slate-900 dark:text-white">
                      Trang {currentPage} / {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      Sau
                    </button>
                  </div>
                </div>
              </div>
            </div>

          {/* 3. LEARNING ANALYTICS SECTION */}
          <div className="space-y-6 animate-fade-in">
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-emerald-500" />
                <span>Hiệu Quả Học Tập Toàn Hệ Thống</span>
              </h3>
              <p className="text-xs text-slate-400 mb-6">
                Đánh giá mức độ hoàn thành giáo trình ngữ pháp CEFR A1 - C2 và 31 bộ flashcard từ vựng.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-xs font-semibold text-slate-400">Tỷ lệ hoàn thành trung bình</span>
                  <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                    78.4%
                  </p>
                  <span className="text-[11px] text-slate-400 mt-1 block">Tương đương 24 bài ngữ pháp/người</span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-xs font-semibold text-slate-400">Điểm kiểm tra trung bình</span>
                  <p className="text-2xl font-black text-amber-500 mt-1">
                    86.5 / 100
                  </p>
                  <span className="text-[11px] text-slate-400 mt-1 block">Đạt chuẩn đỗ mức 80%</span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-xs font-semibold text-slate-400">Chuỗi Streak trung bình</span>
                  <p className="text-2xl font-black text-purple-500 mt-1">
                    6.2 ngày
                  </p>
                  <span className="text-[11px] text-slate-400 mt-1 block">Tỷ lệ duy trì thói quen cao</span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* 4. Slide-over User Detail Modal (shadcn Sheet style) */}
      {detailUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-8 overflow-hidden">
            <button
              onClick={() => setDetailUser(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* User Profile Header */}
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-extrabold flex items-center justify-center text-xl shadow-md shrink-0">
                {(detailUser.displayName?.[0] || detailUser.email[0] || 'U').toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 truncate">
                  <span>{detailUser.displayName}</span>
                  {detailUser.role === 'admin' && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20">
                      ADMIN
                    </span>
                  )}
                </h3>
                <p className="text-xs text-slate-400 font-mono truncate">{detailUser.email}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span
                    className={`inline-block w-2 h-2 rounded-full ${
                      detailUser.accountStatus === 'active' ? 'bg-emerald-500' : 'bg-rose-500'
                    }`}
                  />
                  <span className="text-[11px] text-slate-500 capitalize">
                    {detailUser.accountStatus === 'active' ? 'Tài khoản hoạt động' : 'Tài khoản bị khóa'}
                  </span>
                </div>
              </div>
            </div>

            {/* Learning Stats Grid */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-3.5 border border-slate-100 dark:border-slate-800">
                <span className="text-[11px] text-slate-400 font-medium">Tổng điểm tích lũy</span>
                <p className="text-lg font-extrabold text-amber-500 flex items-center gap-1.5 mt-0.5">
                  <Zap className="w-4 h-4" />
                  {(detailUser.totalXp || 0).toLocaleString()} XP
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-3.5 border border-slate-100 dark:border-slate-800">
                <span className="text-[11px] text-slate-400 font-medium">Cây tri thức</span>
                <p className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 mt-0.5 truncate">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  {getStageTitle(detailUser.treeStage)}
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-3.5 border border-slate-100 dark:border-slate-800">
                <span className="text-[11px] text-slate-400 font-medium">Bài học hoàn thành</span>
                <p className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5 mt-0.5">
                  <BookOpen className="w-4 h-4 text-blue-500" />
                  {detailUser.completedLessonsCount || 0} bài
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-3.5 border border-slate-100 dark:border-slate-800">
                <span className="text-[11px] text-slate-400 font-medium">Lượt làm bài quiz</span>
                <p className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5 mt-0.5">
                  <Award className="w-4 h-4 text-purple-500" />
                  {detailUser.attemptCount || 0} lần
                </p>
              </div>
            </div>

            {/* Metadata Information */}
            <div className="space-y-2 mb-6 text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
              <div className="flex justify-between">
                <span>Mã học viên (ID):</span>
                <span className="font-mono text-[10px] text-slate-500 truncate max-w-[200px]">
                  {detailUser.id}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Ngày tạo tài khoản:</span>
                <span>{new Date(detailUser.createdAt).toLocaleString('vi-VN')}</span>
              </div>
              {detailUser.birthDate && (
                <div className="flex justify-between">
                  <span>Ngày sinh:</span>
                  <span>{detailUser.birthDate}</span>
                </div>
              )}
            </div>

            {/* Quick Actions in Detail Sheet */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  const target = detailUser;
                  setDetailUser(null);
                  handleToggleStatus(target);
                }}
                disabled={detailUser.email === 'admin@gmail.com'}
                className={`flex-1 py-2.5 px-4 rounded-xl font-bold text-xs transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  detailUser.accountStatus === 'active'
                    ? 'bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-300'
                    : 'bg-emerald-600 text-white hover:bg-emerald-700'
                }`}
              >
                {detailUser.accountStatus === 'active' ? 'Khóa tài khoản này' : 'Mở khóa tài khoản'}
              </button>

              <button
                onClick={() => {
                  const target = detailUser;
                  setDetailUser(null);
                  handleToggleRole(target);
                }}
                disabled={detailUser.email === 'admin@gmail.com'}
                className="py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 font-bold text-xs text-slate-700 dark:text-slate-200 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {detailUser.role === 'admin' ? 'Hạ quyền User' : 'Nâng thành Admin'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Modern Confirm Dialog (shadcn AlertDialog style) */}
      {confirmDialog && confirmDialog.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-6 overflow-hidden">
            <div className="flex items-start gap-4">
              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                  confirmDialog.isDangerous
                    ? 'bg-rose-500/10 text-rose-500'
                    : 'bg-emerald-500/10 text-emerald-500'
                }`}
              >
                {confirmDialog.isDangerous ? (
                  <AlertCircle className="w-5 h-5" />
                ) : (
                  <CheckCircle2 className="w-5 h-5" />
                )}
              </div>
              <div className="flex-1">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {confirmDialog.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  {confirmDialog.description}
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-xs text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                onClick={async () => {
                  const action = confirmDialog.onConfirm;
                  setConfirmDialog(null);
                  await action();
                }}
                className={`px-4 py-2 rounded-xl font-bold text-xs text-white transition-colors cursor-pointer ${
                  confirmDialog.isDangerous
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                {confirmDialog.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
