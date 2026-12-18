import React, { useState } from 'react';
import {
  Flame,
  Star,
  Award,
  Volume2,
  VolumeX,
  Menu,
  X,
  BookOpen,
  Puzzle,
  Mic,
  BarChart3,
  Sparkles,
  User,
  ShieldCheck,
  BookMarked,
  GraduationCap,
  FileCheck2,
  MessagesSquare,
  LogOut,
} from 'lucide-react';
import { UserProgress } from '../types';

interface NavbarProps {
  progress: UserProgress;
  activeTab: string;
  setActiveTab: (tab: any) => void;
  toggleSound: () => void;
  currentUnitTitle: string;
  onOpenTeacherModal: () => void;
  onOpenStudentNameModal: () => void;
  onOpenVoiceModal?: () => void;
  onSwitchRole?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  progress,
  activeTab,
  setActiveTab,
  toggleSound,
  currentUnitTitle,
  onOpenTeacherModal,
  onOpenStudentNameModal,
  onOpenVoiceModal,
  onSwitchRole,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getLevelTitle = (lvl: number) => {
    if (lvl >= 5) return 'Super Goal Master 🏆';
    if (lvl >= 4) return 'Advanced Scholar 🌟';
    if (lvl >= 3) return 'Skilled Explorer 🚀';
    if (lvl >= 2) return 'Active Learner 📚';
    return 'Junior Rookie 🌱';
  };

  const navItems = [
    { id: 'units', label: 'الوحدات الدراسية', labelEn: 'Units Roadmap', icon: BookOpen },
    { id: 'vocabulary', label: 'معمل المفردات (180)', labelEn: 'Vocab Lab', icon: BookMarked },
    { id: 'dialogues', label: 'مواقف ومحادثات 💬', labelEn: 'Dialogues Lab', icon: MessagesSquare },
    { id: 'functions-lab', label: 'أساليب المنهج والقواعد', labelEn: 'Functions & Styles', icon: GraduationCap },
    { id: 'exams', label: 'الامتحانات والدرجات 🎯', labelEn: 'Full Mock Exams', icon: FileCheck2, featured: true },
    { id: 'teacher', label: 'المعلم الذكي 👨‍🏫', labelEn: 'Smart Teacher', icon: Sparkles },
    { id: 'sentence-game', label: 'تركيب الجمل (90+)', labelEn: 'Sentence Builder', icon: Puzzle },
    { id: 'dashboard', label: 'لوحة التقدم والتحليل', labelEn: 'Dashboard', icon: BarChart3 },
  ] as const;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div
            id="brand-logo"
            onClick={() => setActiveTab('units')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white font-black text-xl shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              SG
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg text-slate-900 tracking-tight">SuperGoal 3</span>
                <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-100 text-indigo-700">Hub</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-200/80 px-1.5 py-0.2 rounded">
                  By Ahmed Radwan
                </span>
                <p className="text-[11px] text-slate-500 hidden sm:block truncate max-w-[170px]">
                  • {currentUnitTitle}
                </p>
              </div>
            </div>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const isTeacher = item.id === 'teacher';

              let btnClass = 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80';
              if (isActive) {
                btnClass = isTeacher
                  ? 'bg-amber-400 text-indigo-950 shadow-xs font-bold'
                  : 'bg-indigo-50 text-indigo-700 shadow-xs font-semibold';
              } else if (isTeacher) {
                btnClass = 'text-indigo-700 bg-indigo-50/80 hover:bg-indigo-100 font-semibold border border-indigo-200/70';
              }

              return (
                <button
                  key={item.id}
                  id={`nav-tab-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${btnClass}`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? (isTeacher ? 'text-indigo-950' : 'text-indigo-600') : (isTeacher ? 'text-amber-500' : 'text-slate-400')}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Gamification Stats & Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Current Role Switcher / Logout Button */}
            {onSwitchRole && (
              <button
                id="switch-role-btn"
                onClick={onSwitchRole}
                title="تبديل الحساب أو تسجيل الخروج (إظهار بوابة الدخول)"
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-700 border border-slate-300 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 text-slate-500" />
                <span className="hidden sm:inline">
                  {progress.role === 'teacher' ? 'خروج المعلم' : 'تبديل الحساب'}
                </span>
                <span className="sm:hidden">
                  خروج
                </span>
              </button>
            )}

            {/* Student Name Pill */}
            <button
              id="student-name-pill"
              onClick={onOpenStudentNameModal}
              title="انقر لتعديل اسم الطالب ونطقه بالصوت"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/80 text-indigo-900 font-bold text-xs transition-colors cursor-pointer"
            >
              <User className="w-3.5 h-3.5 text-indigo-600" />
              <span className="max-w-[85px] sm:max-w-[120px] truncate">
                {progress.studentName || 'اسم الطالب'}
              </span>
            </button>

            {/* Teacher Dashboard Hub Button */}
            <button
              id="teacher-hub-btn"
              onClick={onOpenTeacherModal}
              title="لوحة تحكم المعلم (فتح/قفل الوحدات ومتابعة النتائج)"
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors shadow-xs cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">لوحة المعلم</span>
            </button>

            {/* Streak Counter */}
            <div
              id="streak-badge"
              title="أيام الدراسة المتتالية"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-50 border border-orange-200 text-orange-700 font-bold text-xs"
            >
              <Flame className="w-4 h-4 text-orange-500 fill-orange-500 animate-pulse" />
              <span>{progress.streak}</span>
              <span className="hidden sm:inline text-[10px] text-orange-600/80">أيام</span>
            </div>

            {/* XP Counter */}
            <div
              id="xp-badge"
              title="إجمالي نقاط الخبرة والمكافآت"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 font-bold text-xs"
            >
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>{progress.xp}</span>
              <span className="text-[10px] text-amber-700">XP</span>
            </div>

            {/* Level Badge */}
            <div
              id="level-badge"
              onClick={() => setActiveTab('dashboard')}
              title={`المستوى ${progress.level}: ${getLevelTitle(progress.level)}`}
              className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-800 font-semibold text-xs cursor-pointer hover:bg-indigo-100 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Lv.{progress.level}</span>
            </div>

            {/* Gemini AI Natural Voice Selector Button */}
            {onOpenVoiceModal && (
              <button
                id="gemini-voice-modal-btn"
                onClick={onOpenVoiceModal}
                title="أصوات الذكاء الاصطناعي الطبيعية (Gemini 3.1 TTS)"
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gradient-to-r from-indigo-50 to-violet-50 hover:from-indigo-100 hover:to-violet-100 border border-indigo-200/80 text-indigo-900 font-bold text-xs transition-all shadow-2xs cursor-pointer"
              >
                <Mic className="w-3.5 h-3.5 text-indigo-600" />
                <span className="hidden sm:inline">أصوات الذكاء الاصطناعي</span>
                <span className="text-[9px] px-1 py-0.2 rounded bg-indigo-600 text-white font-black">AI</span>
              </button>
            )}

            {/* Sound Toggle */}
            <button
              id="sound-toggle-btn"
              onClick={toggleSound}
              className={`p-2 rounded-lg border transition-colors ${
                progress.soundEnabled
                  ? 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                  : 'bg-rose-50 border-rose-200 text-rose-500 hover:bg-rose-100'
              }`}
              title={progress.soundEnabled ? 'كتم المؤثرات الصوتية' : 'تشغيل المؤثرات الصوتية'}
            >
              {progress.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Mobile Menu Button */}
            <button
              id="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-4 space-y-1 shadow-lg">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium ${
                  isActive ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                <span className="text-xs text-slate-400">{item.labelEn}</span>
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
