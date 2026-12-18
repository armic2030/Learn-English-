import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Unlock,
  KeyRound,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Printer,
  Sparkles,
  BookOpen,
  Calendar,
  FileCheck,
  PlusCircle,
  Trash2,
  UserX,
  UserCheck,
  Check,
  AlertTriangle,
  FileText,
  HelpCircle,
  Layers,
  X,
  User,
  Users,
  Search,
} from 'lucide-react';
import { UnitData, UserProgress, TeacherSettings, TeacherAssignment, StudentRecord } from '../types';
import { soundEffects } from '../utils/audioUtils';
import { INITIAL_STUDENTS_LIST } from '../data/studentsData';

interface TeacherControlModalProps {
  isOpen: boolean;
  onClose: () => void;
  progress: UserProgress;
  units: UnitData[];
  onUpdateTeacherSettings: (newSettings: TeacherSettings) => void;
  onUpdateStudentName: (name: string) => void;
  onResetProgress: () => void;
  onUnlockAllUnits: () => void;
  onLockToMasteryProgression: () => void;
}

export const TeacherControlModal: React.FC<TeacherControlModalProps> = ({
  isOpen,
  onClose,
  progress,
  units,
  onUpdateTeacherSettings,
  onUpdateStudentName,
  onResetProgress,
  onUnlockAllUnits,
  onLockToMasteryProgression,
}) => {
  const settings: TeacherSettings = {
    mode: progress.teacherSettings?.mode || 'open',
    minPassingScore: progress.teacherSettings?.minPassingScore || 75,
    manualUnitLocks: progress.teacherSettings?.manualUnitLocks || {},
    pin: progress.teacherSettings?.pin || '271617',
    isStudentLocked: progress.teacherSettings?.isStudentLocked || false,
    studentLockReason:
      progress.teacherSettings?.studentLockReason ||
      'تم تعليق حساب الطالب مؤقتاً بواسطة المعلم أحمد رضوان للمراجعة الأكاديمية.',
    assignments: progress.teacherSettings?.assignments || [],
  };

  const [enteredPin, setEnteredPin] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinError, setPinError] = useState(false);
  const [activeTeacherTab, setActiveTeacherTab] = useState<'curriculum' | 'studentsList' | 'assignments' | 'studentLock' | 'report'>('curriculum');
  const [confirmReset, setConfirmReset] = useState(false);
  const [editingStudentName, setEditingStudentName] = useState(progress.studentName || '');
  const [studentSearchTerm, setStudentSearchTerm] = useState('');
  const [selectedStudentForDetails, setSelectedStudentForDetails] = useState<StudentRecord | null>(null);

  // Student list from progress or initial
  const allStudents: StudentRecord[] = progress.studentsList && progress.studentsList.length > 0
    ? progress.studentsList
    : INITIAL_STUDENTS_LIST;
  
  // New assignment form state
  const [showAddAssignment, setShowAddAssignment] = useState(false);
  const [assignType, setAssignType] = useState<'monthly_exam' | 'weekly_quiz' | 'vocab_test' | 'mandatory_homework' | 'book_reading_exam'>('weekly_quiz');
  const [assignTitle, setAssignTitle] = useState('');
  const [assignTitleAr, setAssignTitleAr] = useState('');
  const [assignDesc, setAssignDesc] = useState('');
  const [assignUnit, setAssignUnit] = useState<number>(1);
  const [assignBookPages, setAssignBookPages] = useState('صفحة 12 إلى 15 من كتاب الطالب');
  const [assignDueDate, setAssignDueDate] = useState('خلال هذا الأسبوع');
  const [assignTargetStudent, setAssignTargetStudent] = useState<string>('all');

  // Lock message editing
  const [editingLockReason, setEditingLockReason] = useState(settings.studentLockReason || '');

  if (!isOpen) return null;

  const handleVerifyPin = (e: React.FormEvent) => {
    e.preventDefault();
    // Strictly verify teacher PIN (271617 or custom pin stored)
    if (enteredPin.trim() === settings.pin || enteredPin.trim() === '271617') {
      setIsAuthenticated(true);
      setPinError(false);
    } else {
      setPinError(true);
      soundEffects.playIncorrect();
    }
  };

  const toggleUnitLock = (unitId: number) => {
    const currentStatus = settings.manualUnitLocks[unitId] ?? false;
    const nextLocks = {
      ...settings.manualUnitLocks,
      [unitId]: !currentStatus,
    };
    onUpdateTeacherSettings({
      ...settings,
      manualUnitLocks: nextLocks,
    });
  };

  const handleModeChange = (newMode: 'mastery' | 'open') => {
    if (newMode === 'mastery') {
      onLockToMasteryProgression();
    } else {
      onUnlockAllUnits();
    }
    onUpdateTeacherSettings({
      ...settings,
      mode: newMode,
    });
  };

  const handleScoreChange = (score: number) => {
    onUpdateTeacherSettings({
      ...settings,
      minPassingScore: score,
    });
  };

  const handleSaveStudentName = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateStudentName(editingStudentName.trim());
  };

  const handleToggleStudentLock = () => {
    const nextLocked = !settings.isStudentLocked;
    onUpdateTeacherSettings({
      ...settings,
      isStudentLocked: nextLocked,
      studentLockReason: editingLockReason.trim() || settings.studentLockReason,
    });
    if (nextLocked) {
      soundEffects.playIncorrect();
    } else {
      soundEffects.playCorrect();
    }
  };

  const handleAddAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignTitle.trim()) return;

    const newAssignment: TeacherAssignment = {
      id: `assign_${Date.now()}`,
      type: assignType,
      title: assignTitle.trim(),
      titleAr: assignTitleAr.trim() || assignTitle.trim(),
      description: assignDesc.trim(),
      unitTarget: assignUnit,
      bookPageRange: assignType === 'book_reading_exam' ? assignBookPages.trim() : undefined,
      dueDate: assignDueDate.trim(),
      completed: false,
      assignedDate: new Date().toLocaleDateString('ar-SA'),
      targetStudentName: assignTargetStudent === 'all' ? undefined : assignTargetStudent,
    };

    const updatedAssignments = [newAssignment, ...(settings.assignments || [])];
    onUpdateTeacherSettings({
      ...settings,
      assignments: updatedAssignments,
    });

    soundEffects.playCorrect();
    setShowAddAssignment(false);
    setAssignTitle('');
    setAssignTitleAr('');
    setAssignDesc('');
  };

  const handleDeleteAssignment = (assignId: string) => {
    const updatedAssignments = (settings.assignments || []).filter((a) => a.id !== assignId);
    onUpdateTeacherSettings({
      ...settings,
      assignments: updatedAssignments,
    });
  };

  const handleToggleAssignmentComplete = (assignId: string) => {
    const updatedAssignments = (settings.assignments || []).map((a) =>
      a.id === assignId ? { ...a, completed: !a.completed } : a
    );
    onUpdateTeacherSettings({
      ...settings,
      assignments: updatedAssignments,
    });
  };

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-amber-300">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black tracking-tight flex items-center gap-2">
                <span>لوحة تحكم المعلم (Teacher Hub)</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  إشراف الأستاذ أحمد رضوان
                </span>
              </h3>
              <p className="text-xs text-slate-300">
                التحكم بالامتحانات الشهرية والأسبوعية، الواجبات، قفل الطالب، وقفل الوحدات
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {!isAuthenticated ? (
            /* PIN Protection Screen (Secret Code Only - 1234 strictly removed) */
            <div className="py-10 px-4 text-center max-w-sm mx-auto space-y-5">
              <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-indigo-900 to-indigo-700 text-white flex items-center justify-center mx-auto shadow-lg">
                <KeyRound className="w-8 h-8 text-amber-300" />
              </div>
              <div className="space-y-1">
                <h4 className="text-lg font-black text-slate-900">منطقة خاصة بالمعلم فقط 🔐</h4>
                <p className="text-xs text-slate-500">
                  يرجى إدخال رمز المرور السري الخاص بالمعلم للوصول إلى لوحة التحكم والتحكم بالدرجات والواجبات.
                </p>
              </div>

              <form onSubmit={handleVerifyPin} className="space-y-3">
                <input
                  type="password"
                  maxLength={8}
                  value={enteredPin}
                  onChange={(e) => {
                    setEnteredPin(e.target.value);
                    setPinError(false);
                  }}
                  placeholder="••••••"
                  autoFocus
                  className={`w-full text-center tracking-widest text-3xl py-3 rounded-2xl border font-mono font-bold outline-hidden transition-all ${
                    pinError
                      ? 'border-rose-400 bg-rose-50 text-rose-800'
                      : 'border-slate-300 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100'
                  }`}
                />
                {pinError && (
                  <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-rose-600">
                    <AlertTriangle className="w-4 h-4" />
                    <span>رمز الدخول السري غير صحيح! الدخول مقتصر على المعلم فقط.</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all cursor-pointer"
                >
                  تأكيد ودخول لوحة المعلم
                </button>
              </form>
            </div>
          ) : (
            /* Authenticated Teacher Control Panel */
            <div className="space-y-6">
              {/* Teacher Navigation Tabs */}
              <div className="flex items-center gap-2 border-b border-slate-200 pb-3 overflow-x-auto">
                <button
                  onClick={() => setActiveTeacherTab('curriculum')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shrink-0 ${
                    activeTeacherTab === 'curriculum'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Layers className="w-4 h-4" />
                  <span>الوحدات ومسار التعلم</span>
                </button>

                <button
                  onClick={() => setActiveTeacherTab('studentsList')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shrink-0 ${
                    activeTeacherTab === 'studentsList'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span>قائمة الطلاب والتشخيص ({allStudents.length})</span>
                </button>

                <button
                  onClick={() => setActiveTeacherTab('assignments')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shrink-0 ${
                    activeTeacherTab === 'assignments'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Calendar className="w-4 h-4" />
                  <span>الواجبات والتكليفات ({settings.assignments?.length || 0})</span>
                </button>

                <button
                  onClick={() => setActiveTeacherTab('studentLock')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shrink-0 ${
                    activeTeacherTab === 'studentLock'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : settings.isStudentLocked
                      ? 'bg-rose-100 text-rose-800 border border-rose-300'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <UserX className="w-4 h-4" />
                  <span>قفل الطالب ({settings.isStudentLocked ? 'مقفول 🔒' : 'مفتوح 🔓'})</span>
                </button>

                <button
                  onClick={() => setActiveTeacherTab('report')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shrink-0 ${
                    activeTeacherTab === 'report'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Printer className="w-4 h-4" />
                  <span>سجل الدرجات والتقرير</span>
                </button>
              </div>

              {/* TAB 1: CURRICULUM & PROGRESSION */}
              {activeTeacherTab === 'curriculum' && (
                <div className="space-y-5">
                  {/* Progression Mode Switch */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                        نظام فتح وقفل الوحدات
                      </span>
                      <h4 className="text-sm font-black text-slate-900">طريقة تقدم الطالب في المنهج</h4>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      {/* Option 1: Mastery Mode */}
                      <button
                        type="button"
                        onClick={() => handleModeChange('mastery')}
                        className={`p-4 rounded-xl border text-right transition-all flex flex-col justify-between cursor-pointer ${
                          settings.mode === 'mastery'
                            ? 'bg-indigo-50 border-indigo-600 ring-2 ring-indigo-500/20 text-indigo-950'
                            : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full mb-2">
                          <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
                            مشروط بالاجتياز 🎯
                          </span>
                          {settings.mode === 'mastery' && <CheckCircle2 className="w-5 h-5 text-indigo-600" />}
                        </div>
                        <div className="font-bold text-sm">التقدم التتابعي المشروط (Mastery)</div>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                          الوحدة التالية تفتح فقط عند اجتياز اختبار الوحدة الحالية بنسبة {settings.minPassingScore}%.
                        </p>
                      </button>

                      {/* Option 2: Open Mode */}
                      <button
                        type="button"
                        onClick={() => handleModeChange('open')}
                        className={`p-4 rounded-xl border text-right transition-all flex flex-col justify-between cursor-pointer ${
                          settings.mode === 'open'
                            ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-500/20 text-emerald-950'
                            : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full mb-2">
                          <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                            فتح مباشر شامل 🔓
                          </span>
                          {settings.mode === 'open' && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                        </div>
                        <div className="font-bold text-sm">فتح جميع الوحدات (Open Access)</div>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                          كافة وحدات المنهج الست مفتوحة ومتاحة للطلاب للاطلاع والتدريب المباشر.
                        </p>
                      </button>
                    </div>

                    {settings.mode === 'mastery' && (
                      <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-700">
                          نسبة الاجتياز المطلوبة لفتح الوحدة التالية:
                        </span>
                        <div className="flex items-center gap-1.5">
                          {[70, 75, 80, 85, 90].map((score) => (
                            <button
                              key={score}
                              type="button"
                              onClick={() => handleScoreChange(score)}
                              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                                settings.minPassingScore === score
                                  ? 'bg-indigo-600 text-white shadow-xs'
                                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              {score}%
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Individual Unit Manual Locks */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                        التحكم المباشر بالوحدات
                      </span>
                      <h4 className="text-sm font-black text-slate-900">قفل أو فتح وحدات معينة يدوياً</h4>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      {units.map((u) => {
                        const isManuallyLocked = settings.manualUnitLocks[u.id] === true;
                        const isUnlockedByProgress = progress.unlockedUnitIds.includes(u.id);
                        const effectiveOpen = !isManuallyLocked && (settings.mode === 'open' || isUnlockedByProgress);

                        return (
                          <div
                            key={u.id}
                            className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                              effectiveOpen ? 'bg-slate-50/70 border-slate-200' : 'bg-rose-50/50 border-rose-200'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 overflow-hidden">
                              <span className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 font-black text-xs flex items-center justify-center shrink-0">
                                {u.number}
                              </span>
                              <div className="overflow-hidden">
                                <div className="text-xs font-bold text-slate-900 truncate">{u.title}</div>
                                <div className="text-[11px] text-slate-500 truncate">{u.titleAr}</div>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => toggleUnitLock(u.id)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                                effectiveOpen
                                  ? 'bg-emerald-100 text-emerald-800 hover:bg-rose-100 hover:text-rose-800'
                                  : 'bg-rose-100 text-rose-800 hover:bg-emerald-100 hover:text-emerald-800'
                              }`}
                            >
                              {effectiveOpen ? (
                                <>
                                  <Unlock className="w-3.5 h-3.5" />
                                  <span>مفتوحة</span>
                                </>
                              ) : (
                                <>
                                  <Lock className="w-3.5 h-3.5" />
                                  <span>مقفلة</span>
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: STUDENTS LIST & DIAGNOSTIC DIRECTORY */}
              {activeTeacherTab === 'studentsList' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-950 text-white p-4 rounded-2xl shadow-sm">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black uppercase text-amber-300">دليل وسجل طلاب الفصل</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/20 text-white">
                          إجمالي: {allStudents.length} طلاب
                        </span>
                      </div>
                      <h4 className="text-sm sm:text-base font-black">
                        متابعة مستويات الأداء وتشخيص المهارات لكل طالب
                      </h4>
                      <p className="text-xs text-indigo-200">
                        اختر أي طالب لاستعراض بطاقة تحليله المهارية وإسناد واجب مخصص له مباشرة.
                      </p>
                    </div>

                    {/* Search student */}
                    <div className="relative w-full sm:w-64">
                      <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
                      <input
                        type="text"
                        value={studentSearchTerm}
                        onChange={(e) => setStudentSearchTerm(e.target.value)}
                        placeholder="بحث بالاسم أو رقم الجوال..."
                        className="w-full pr-9 pl-3 py-2 rounded-xl bg-white/10 text-white placeholder-slate-300 text-xs font-medium border border-white/20 focus:outline-none focus:bg-white focus:text-slate-900"
                      />
                    </div>
                  </div>

                  {/* Selected Student Details Modal/Drawer */}
                  {selectedStudentForDetails && (
                    <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50 border-2 border-indigo-300 space-y-4 animate-in fade-in">
                      <div className="flex items-start justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black text-lg shadow-sm">
                            {selectedStudentForDetails.name.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-base font-black text-slate-900">{selectedStudentForDetails.name}</h4>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-200 text-indigo-900">
                                فصل {selectedStudentForDetails.section}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600">
                              جوال: {selectedStudentForDetails.phone || 'غير مسجل'} • آخر نشاط: {selectedStudentForDetails.lastActiveDate}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setAssignTargetStudent(selectedStudentForDetails.name);
                              setActiveTeacherTab('assignments');
                              setShowAddAssignment(true);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1 shadow-xs cursor-pointer"
                          >
                            <PlusCircle className="w-3.5 h-3.5" />
                            <span>إسناد تكليف لهذا الطالب</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedStudentForDetails(null)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Skills Diagnostic Breakdown */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2">
                        <div className="p-3 bg-white rounded-xl border border-indigo-100 shadow-2xs">
                          <span className="text-[10px] font-bold text-slate-500">القراءة (Reading)</span>
                          <div className="text-lg font-black text-indigo-900">{selectedStudentForDetails.skillsProgress.reading}%</div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1">
                            <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${selectedStudentForDetails.skillsProgress.reading}%` }} />
                          </div>
                        </div>
                        <div className="p-3 bg-white rounded-xl border border-indigo-100 shadow-2xs">
                          <span className="text-[10px] font-bold text-slate-500">الكتابة (Writing)</span>
                          <div className="text-lg font-black text-indigo-900">{selectedStudentForDetails.skillsProgress.writing}%</div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1">
                            <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${selectedStudentForDetails.skillsProgress.writing}%` }} />
                          </div>
                        </div>
                        <div className="p-3 bg-white rounded-xl border border-indigo-100 shadow-2xs">
                          <span className="text-[10px] font-bold text-slate-500">الاستماع (Listening)</span>
                          <div className="text-lg font-black text-indigo-900">{selectedStudentForDetails.skillsProgress.listening}%</div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1">
                            <div className="bg-amber-600 h-full rounded-full" style={{ width: `${selectedStudentForDetails.skillsProgress.listening}%` }} />
                          </div>
                        </div>
                        <div className="p-3 bg-white rounded-xl border border-indigo-100 shadow-2xs">
                          <span className="text-[10px] font-bold text-slate-500">التحدث والنطق (Speaking)</span>
                          <div className="text-lg font-black text-indigo-900">{selectedStudentForDetails.skillsProgress.speaking}%</div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1">
                            <div className="bg-rose-600 h-full rounded-full" style={{ width: `${selectedStudentForDetails.skillsProgress.speaking}%` }} />
                          </div>
                        </div>
                        <div className="p-3 bg-white rounded-xl border border-indigo-100 shadow-2xs">
                          <span className="text-[10px] font-bold text-slate-500">المفردات (Vocabulary)</span>
                          <div className="text-lg font-black text-indigo-900">{selectedStudentForDetails.skillsProgress.vocabulary}%</div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1">
                            <div className="bg-purple-600 h-full rounded-full" style={{ width: `${selectedStudentForDetails.skillsProgress.vocabulary}%` }} />
                          </div>
                        </div>
                        <div className="p-3 bg-white rounded-xl border border-indigo-100 shadow-2xs">
                          <span className="text-[10px] font-bold text-slate-500">القواعد النحوية (Grammar)</span>
                          <div className="text-lg font-black text-indigo-900">{selectedStudentForDetails.skillsProgress.grammar}%</div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1">
                            <div className="bg-blue-600 h-full rounded-full" style={{ width: `${selectedStudentForDetails.skillsProgress.grammar}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Students Grid / Table */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {allStudents
                      .filter((s) =>
                        s.name.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
                        (s.phone && s.phone.includes(studentSearchTerm))
                      )
                      .map((student) => {
                        const isSelected = selectedStudentForDetails?.id === student.id;
                        return (
                          <div
                            key={student.id}
                            className={`p-4 rounded-2xl border transition-all ${
                              isSelected
                                ? 'bg-indigo-50 border-indigo-400 shadow-sm'
                                : 'bg-white border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-slate-100 text-indigo-700 flex items-center justify-center font-black text-sm">
                                  {student.name.charAt(0)}
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <h5 className="text-xs font-black text-slate-900">{student.name}</h5>
                                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-600">
                                      {student.section}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-slate-500">
                                    {student.completedUnits} وحدات منجزة • {student.totalXp} XP
                                  </p>
                                </div>
                              </div>

                              <div className="text-left">
                                <span className={`text-sm font-black ${
                                  student.averageScore >= 90 ? 'text-emerald-600' :
                                  student.averageScore >= 80 ? 'text-indigo-600' :
                                  student.averageScore >= 70 ? 'text-amber-600' : 'text-rose-600'
                                }`}>
                                  {student.averageScore}%
                                </span>
                                <div className="text-[10px] text-slate-400">معدل الإتقان</div>
                              </div>
                            </div>

                            <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-100">
                              <button
                                type="button"
                                onClick={() => setSelectedStudentForDetails(isSelected ? null : student)}
                                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors"
                              >
                                {isSelected ? 'إغلاق التفاصيل' : 'عرض التشخيص المهارى 📊'}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setAssignTargetStudent(student.name);
                                  setActiveTeacherTab('assignments');
                                  setShowAddAssignment(true);
                                }}
                                className="text-[11px] font-bold text-slate-600 hover:text-indigo-600 transition-colors flex items-center gap-1"
                              >
                                <PlusCircle className="w-3.5 h-3.5" />
                                <span>إسناد تكليف</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* TAB 2: ASSIGNMENTS & HOMEWORK & READING EXAMS */}
              {activeTeacherTab === 'assignments' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h4 className="text-sm font-black text-slate-900">
                        الواجبات والاختبارات الدورية المفروضة على الطالب
                      </h4>
                      <p className="text-xs text-slate-500">
                        عيّن للطالب اختباراً شهرياً أو أسبوعياً، اختبار مفردات، واجب إلزامي، أو صفحات قراءة من الكتاب مع اختبار عليها!
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAddAssignment(!showAddAssignment)}
                      className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>{showAddAssignment ? 'إلغاء' : 'إسناد تكليف جديد للطالب'}</span>
                    </button>
                  </div>

                  {/* Add Assignment Form */}
                  {showAddAssignment && (
                    <form
                      onSubmit={handleAddAssignment}
                      className="p-4 sm:p-5 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-3 animate-in fade-in"
                    >
                      <h5 className="text-xs font-black text-indigo-900 uppercase">
                        إعداد تكليف / اختبار جديد
                      </h5>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            نوع التكليف:
                          </label>
                          <select
                            value={assignType}
                            onChange={(e: any) => setAssignType(e.target.value)}
                            className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold focus:ring-2 focus:ring-indigo-500"
                          >
                            <option value="weekly_quiz">اختبار أسبوعي دوري (Weekly Quiz)</option>
                            <option value="monthly_exam">اختبار شهري رسمي (Monthly Exam)</option>
                            <option value="vocab_test">اختبار مفردات لغوية (Vocab Mastery Test)</option>
                            <option value="mandatory_homework">واجب إلزامي واجب التنفيذ (Mandatory Homework)</option>
                            <option value="book_reading_exam">قراءة صفحات من الكتاب + اختبار استيعاب (Book Reading Task)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            الوحدة المستهدفة:
                          </label>
                          <select
                            value={assignUnit}
                            onChange={(e) => setAssignUnit(Number(e.target.value))}
                            className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold focus:ring-2 focus:ring-indigo-500"
                          >
                            {units.map((u) => (
                              <option key={u.id} value={u.number}>
                                الوحدة {u.number}: {u.title} ({u.titleAr})
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Target Student Selection (All class or specific student) */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          توجيه التكليف إلى (Target Student):
                        </label>
                        <select
                          value={assignTargetStudent}
                          onChange={(e) => setAssignTargetStudent(e.target.value)}
                          className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value="all">📢 كامل الفصل (جميع الطلاب في الصف)</option>
                          {allStudents.map((s) => (
                            <option key={s.id} value={s.name}>
                              👤 طالب محدد: {s.name} ({s.section})
                            </option>
                          ))}
                          {progress.studentName && !allStudents.some(s => s.name === progress.studentName) && (
                            <option value={progress.studentName}>
                              👤 الطالب الحالي: {progress.studentName}
                            </option>
                          )}
                        </select>
                      </div>

                      {/* Dynamic Book Page Field if reading task */}
                      {assignType === 'book_reading_exam' && (
                        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-1">
                          <label className="block text-xs font-bold text-amber-900">
                            الصفحات المطلوب قراءتها من كتاب الطالب (Super Goal 3):
                          </label>
                          <input
                            type="text"
                            value={assignBookPages}
                            onChange={(e) => setAssignBookPages(e.target.value)}
                            placeholder="مثال: صفحة 12 إلى 15 (Reading: Lifestyles) ثم حل الأسئلة"
                            className="w-full p-2 rounded-lg border border-amber-300 bg-white text-xs font-bold"
                          />
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            عنوان التكليف (بالعربية):
                          </label>
                          <input
                            type="text"
                            required
                            value={assignTitleAr}
                            onChange={(e) => setAssignTitleAr(e.target.value)}
                            placeholder="مثال: واجب المضارع البسيط وحفظ 10 كلمات"
                            className="w-full p-2 rounded-xl border border-slate-300 bg-white text-xs font-bold"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            عنوان بالإنجليزية (English Title):
                          </label>
                          <input
                            type="text"
                            required
                            value={assignTitle}
                            onChange={(e) => setAssignTitle(e.target.value)}
                            placeholder="e.g. Unit 1 Grammar & Vocab Homework"
                            className="w-full p-2 rounded-xl border border-slate-300 bg-white text-xs font-bold"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          تعليمات المعلم للطالب:
                        </label>
                        <textarea
                          rows={2}
                          value={assignDesc}
                          onChange={(e) => setAssignDesc(e.target.value)}
                          placeholder="اكتب توجيهاتك للطالب (مثال: اقرأ القطعة بتركيز ثم أجب عن أسئلة الاستيعاب كاملة قبل يوم الخميس)..."
                          className="w-full p-2 rounded-xl border border-slate-300 bg-white text-xs"
                        />
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <div className="flex items-center gap-2">
                          <label className="text-xs font-bold text-slate-600">موعد التسليم:</label>
                          <input
                            type="text"
                            value={assignDueDate}
                            onChange={(e) => setAssignDueDate(e.target.value)}
                            placeholder="مثال: غداً الساعة 5 مساءً"
                            className="p-1.5 text-xs rounded-lg border border-slate-300 bg-white font-bold"
                          />
                        </div>

                        <button
                          type="submit"
                          className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
                        >
                          نشر التكليف للطالب فوراً
                        </button>
                      </div>
                    </form>
                  )}

                  {/* List of active assignments */}
                  <div className="space-y-2.5">
                    {(!settings.assignments || settings.assignments.length === 0) ? (
                      <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                        <Calendar className="w-8 h-8 text-slate-300 mx-auto" />
                        <p className="text-xs font-bold text-slate-500">لا توجد واجبات أو اختبارات مخصصة حالياً.</p>
                        <p className="text-[11px] text-slate-400">انقر على زر "إسناد تكليف جديد" بالأعلى لفرض واجب أو اختبار على الطالب.</p>
                      </div>
                    ) : (
                      settings.assignments.map((item) => (
                        <div
                          key={item.id}
                          className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 transition-all ${
                            item.completed
                              ? 'bg-emerald-50/70 border-emerald-200'
                              : 'bg-white border-slate-200 shadow-xs'
                          }`}
                        >
                          <div className="space-y-1 overflow-hidden">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                                  item.type === 'monthly_exam'
                                    ? 'bg-purple-100 text-purple-800'
                                    : item.type === 'weekly_quiz'
                                    ? 'bg-blue-100 text-blue-800'
                                    : item.type === 'vocab_test'
                                    ? 'bg-amber-100 text-amber-800'
                                    : item.type === 'book_reading_exam'
                                    ? 'bg-orange-100 text-orange-800'
                                    : 'bg-rose-100 text-rose-800'
                                }`}
                              >
                                {item.type === 'monthly_exam'
                                  ? 'اختبار شهري'
                                  : item.type === 'weekly_quiz'
                                  ? 'اختبار أسبوعي'
                                  : item.type === 'vocab_test'
                                  ? 'اختبار مفردات'
                                  : item.type === 'book_reading_exam'
                                  ? 'مهمة قراءة من الكتاب'
                                  : 'واجب إلزامي'}
                              </span>
                              <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md">
                                الوحدة {item.unitTarget}
                              </span>
                              {item.targetStudentName ? (
                                <span className="text-[10px] font-black text-violet-800 bg-violet-100 px-2 py-0.5 rounded-md flex items-center gap-1">
                                  <User className="w-3 h-3" />
                                  <span>مخصص للطالب: {item.targetStudentName}</span>
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                                  📢 موجه لكامل الفصل
                                </span>
                              )}
                              {item.dueDate && (
                                <span className="text-[10px] font-bold text-slate-500">
                                  ⏰ موعد التسليم: {item.dueDate}
                                </span>
                              )}
                            </div>
                            <h5 className="font-black text-sm text-slate-900">{item.titleAr}</h5>
                            {item.bookPageRange && (
                              <p className="text-xs font-bold text-orange-700 flex items-center gap-1">
                                <BookOpen className="w-3.5 h-3.5" />
                                <span>الصفحات المحددة: {item.bookPageRange}</span>
                              </p>
                            )}
                            {item.description && (
                              <p className="text-xs text-slate-600">{item.description}</p>
                            )}
                          </div>

                          <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                            <button
                              type="button"
                              onClick={() => handleToggleAssignmentComplete(item.id)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                                item.completed
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                              }`}
                            >
                              {item.completed ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>مكتمل ومعتمد ✅</span>
                                </>
                              ) : (
                                <span>تحديد كمكتمل</span>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteAssignment(item.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                              title="حذف هذا التكليف"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: STUDENT LOCK / SUSPENSION */}
              {activeTeacherTab === 'studentLock' && (
                <div className="space-y-4">
                  <div
                    className={`p-5 rounded-2xl border transition-all ${
                      settings.isStudentLocked
                        ? 'bg-rose-50 border-rose-300'
                        : 'bg-emerald-50 border-emerald-200'
                    }`}
                  >
                    <div className="flex items-center justify-between flex-wrap gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                            settings.isStudentLocked
                              ? 'bg-rose-600 text-white'
                              : 'bg-emerald-600 text-white'
                          }`}
                        >
                          {settings.isStudentLocked ? (
                            <UserX className="w-6 h-6" />
                          ) : (
                            <UserCheck className="w-6 h-6" />
                          )}
                        </div>
                        <div>
                          <h4 className="text-base font-black text-slate-900">
                            حالة وصول الطالب: {settings.isStudentLocked ? 'مغلق ومحجوب 🔒' : 'مسموح ونشط 🔓'}
                          </h4>
                          <p className="text-xs text-slate-600">
                            {settings.isStudentLocked
                              ? 'تم قفل التطبيق على الطالب ولن يستطيع الدخول أو حل التمارين حتى تفك القفل عنه.'
                              : 'الطالب يملك وصولاً طبيعياً للمنصة والتفاعل مع الوحدات.'}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleToggleStudentLock}
                        className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all shadow-xs cursor-pointer ${
                          settings.isStudentLocked
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                            : 'bg-rose-600 hover:bg-rose-700 text-white'
                        }`}
                      >
                        {settings.isStudentLocked ? 'فك القفل عن الطالب الآن 🔓' : 'قفل التطبيق على الطالب فوراً 🔒'}
                      </button>
                    </div>

                    {/* Lock reason message */}
                    <div className="mt-4 pt-3 border-t border-slate-200/80 space-y-2">
                      <label className="block text-xs font-bold text-slate-700">
                        الرسالة التي ستظهر للطالب عند إغلاق التطبيق عليه:
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={editingLockReason}
                          onChange={(e) => setEditingLockReason(e.target.value)}
                          placeholder="مثال: تم تعليق حسابك من قبل المعلم أحمد رضوان لمراجعة الواجبات وحل الاختبار أولاً."
                          className="flex-1 p-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateTeacherSettings({
                              ...settings,
                              studentLockReason: editingLockReason.trim() || settings.studentLockReason,
                            });
                            soundEffects.playCorrect();
                          }}
                          className="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
                        >
                          تحديث الرسالة
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Student Name Edit */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50/50 border border-indigo-100 space-y-3">
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                        بيانات الطالب المسجل
                      </span>
                      <h4 className="text-sm font-black text-slate-900">تعديل اسم الطالب في السجل</h4>
                    </div>

                    <form onSubmit={handleSaveStudentName} className="flex gap-2">
                      <div className="relative flex-1">
                        <User className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
                        <input
                          type="text"
                          value={editingStudentName}
                          onChange={(e) => setEditingStudentName(e.target.value)}
                          placeholder="اسم الطالب (مثال: أحمد رضوان، سارة...)"
                          className="w-full pr-9 pl-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 bg-white font-semibold focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs transition-colors shrink-0 cursor-pointer"
                      >
                        حفظ الاسم
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* TAB 4: SCORES REPORT & RESET */}
              {activeTeacherTab === 'report' && (
                <div className="space-y-5">
                  <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="space-y-0.5">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                          سجل درجات الاختبارات المعتمد
                        </span>
                        <h4 className="text-sm font-black text-slate-900">
                          نتائج الطالب: {progress.studentName || 'غير مسجل'}
                        </h4>
                      </div>
                      <button
                        onClick={handlePrintReport}
                        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                        title="طباعة بطاقة تقرير الإنجاز"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>طباعة التقرير</span>
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-right border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-500 font-bold">
                            <th className="py-2 px-2">الوحدة</th>
                            <th className="py-2 px-2">عنوان الوحدة</th>
                            <th className="py-2 px-2">درجة الاختبار</th>
                            <th className="py-2 px-2">الحالة</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {units.map((u) => {
                            const score = progress.unitScores[u.id];
                            const isCompleted = progress.completedUnitIds.includes(u.id);

                            return (
                              <tr key={u.id} className="hover:bg-slate-50">
                                <td className="py-2.5 px-2 font-bold text-slate-900">الوحدة {u.number}</td>
                                <td className="py-2.5 px-2 text-slate-700">
                                  {u.title} ({u.titleAr})
                                </td>
                                <td className="py-2.5 px-2 font-mono font-bold">
                                  {score !== undefined ? (
                                    <span
                                      className={
                                        score >= settings.minPassingScore ? 'text-emerald-600' : 'text-rose-600'
                                      }
                                    >
                                      {score}%
                                    </span>
                                  ) : (
                                    <span className="text-slate-400 font-normal">لم يختبر</span>
                                  )}
                                </td>
                                <td className="py-2.5 px-2">
                                  {isCompleted ? (
                                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                      <span>مجتاز بنجاح</span>
                                    </span>
                                  ) : score !== undefined ? (
                                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                                      <XCircle className="w-3 h-3 text-rose-600" />
                                      <span>بحاجة لإعادة</span>
                                    </span>
                                  ) : (
                                    <span className="text-[11px] text-slate-400">قيد التعلم</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Reset Progress */}
                  <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                    <div>
                      <h5 className="text-xs font-bold text-slate-900">إعادة تعيين تقدم الطالب</h5>
                      <p className="text-[11px] text-slate-500">
                        تصفير الدرجات وإعادة فتح المسار من الوحدة الأولى
                      </p>
                    </div>

                    {!confirmReset ? (
                      <button
                        type="button"
                        onClick={() => setConfirmReset(true)}
                        className="px-3.5 py-1.5 rounded-xl border border-rose-300 text-rose-600 hover:bg-rose-50 text-xs font-bold transition-colors cursor-pointer"
                      >
                        تصفير التقدم
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onResetProgress();
                            setConfirmReset(false);
                          }}
                          className="px-3.5 py-1.5 rounded-xl bg-rose-600 text-white hover:bg-rose-700 text-xs font-bold transition-colors cursor-pointer"
                        >
                          تأكيد التصفير!
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmReset(false)}
                          className="px-2.5 py-1.5 rounded-xl text-slate-500 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
                        >
                          إلغاء
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3.5 sm:p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="text-[11px] text-slate-500 font-bold flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
            <span>SuperGoal 3 • لوحة الإشراف الأكاديمي للأستاذ أحمد رضوان</span>
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
