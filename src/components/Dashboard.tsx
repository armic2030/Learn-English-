import React, { useState } from 'react';
import {
  Trophy,
  Star,
  Flame,
  Award,
  BookOpen,
  CheckCircle2,
  Lock,
  Unlock,
  TrendingUp,
  Headphones,
  Mic,
  PenTool,
  Calendar,
  Sparkles,
  Layers,
  FileCheck,
  AlertCircle,
  Lightbulb,
  Printer,
  BookMarked,
  Puzzle,
  UserCheck,
} from 'lucide-react';
import { UserProgress, UnitData, BadgeInfo, StudentRecord } from '../types';
import { BADGES } from '../data/curriculumData';
import trophyShowcaseImg from '../assets/images/trophy_champion_showcase_1793300336905.jpg';

interface DashboardProps {
  progress: UserProgress;
  units: UnitData[];
  onSelectUnit: (unitId: number) => void;
  soundEnabled: boolean;
  studentsList?: StudentRecord[];
  onSelectStudent?: (studentName: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  progress,
  units,
  onSelectUnit,
  studentsList = [],
  onSelectStudent,
}) => {
  const [reflectionFilter, setReflectionFilter] = useState<number>(1);
  const [selectedStudentFilter, setSelectedStudentFilter] = useState<string>(progress.studentName || 'all');
  const selectedUnitForReflection = units.find((u) => u.id === reflectionFilter) || units[0];

  // If a specific student is picked from list
  const activeStudentObj = studentsList.find((s) => s.name === selectedStudentFilter);

  // Active progress stats (either from active student record or current user progress)
  const currentSkills = activeStudentObj
    ? activeStudentObj.skillsProgress
    : progress.skillsProgress;
  const currentScores = activeStudentObj
    ? activeStudentObj.unitScores
    : progress.unitScores;
  const currentXp = activeStudentObj ? activeStudentObj.totalXp : progress.xp;
  const currentName = activeStudentObj ? activeStudentObj.name : progress.studentName;

  const getSkillColor = (val: number) => {
    if (val >= 80) return 'bg-emerald-500';
    if (val >= 50) return 'bg-indigo-500';
    return 'bg-amber-500';
  };

  // Diagnostic calculations
  const totalScores: number[] = Object.values(currentScores || {});
  const avgScore =
    totalScores.length > 0
      ? Math.round(totalScores.reduce((a: number, b: number) => a + b, 0) / totalScores.length)
      : (activeStudentObj ? activeStudentObj.averageScore : 0);
  const masteredVocabCount = progress.vocabularyMastered?.length || 0;
  const totalSentences = progress.sentencesBuiltCount || 0;

  // Diagnostic Status
  let diagnosticStatus = {
    title: 'في بداية مسار التميز 🎯',
    description: 'بدأ الطالب التعرف على الأساسيات، وننصح بزيادة تدريبات الاستماع وتركيب الجمل لرفع الثقة والطلاقة.',
    badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
  };
  if (avgScore >= 85 || currentXp >= 600) {
    diagnosticStatus = {
      title: 'مستوى متفوق ومتقن (Mastery Level) 🌟',
      description: 'أداء لغوي استثنائي! يستوعب الطالب القواعد المتقدمة ويظهر دقة عالية في حل الاختبارات والمفردات.',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    };
  } else if (avgScore >= 70 || currentXp >= 300) {
    diagnosticStatus = {
      title: 'مستوى متقدم ومثابر (Proficient) 🚀',
      description: 'يحقق الطالب تقدماً ملحوظاً في القراءة وبناء الجمل. التركيز على التدريب الصوتي سيكمل إتقانه.',
      badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    };
  }

  // Strengths & Improvement Areas
  const strengths: string[] = [];
  const needsFocus: string[] = [];

  if (currentSkills.reading >= 30) strengths.push('استيعاب النصوص القرائية وتحديد الإجابات بدقة.');
  else needsFocus.push('قراءة قطع النصوص وملاحظة الكلمات المفتاحية.');

  if (totalSentences >= 5 || (activeStudentObj && activeStudentObj.completedUnits >= 2)) strengths.push(`تركيب وبناء الجمل الإنجليزية الصحيحة.`);
  else needsFocus.push('التدرب على ترتيب الكلمات في ألعاب Sentence Builder.');

  if (masteredVocabCount >= 8 || (activeStudentObj && activeStudentObj.skillsProgress.vocabulary >= 70)) strengths.push(`حفظ رصيد وافر من الكلمات الجديدة.`);
  else needsFocus.push('استخدام بطاقات Flashcards لتثبيت معاني الكلمات الجديدة.');

  if (currentSkills.listening >= 30) strengths.push('التمييز السمعي للأصوات ومقاطع المحادثة.');
  else needsFocus.push('الاستماع المتكرر للمقاطع الصوتية في Listening Lab.');

  if (currentSkills.speaking >= 30) strengths.push('النطق السليم للأصوات المركبة والحروف الصامتة.');
  else needsFocus.push('تكرار تدريبات النطق الصوتي في Speaking Lab.');

  if (strengths.length === 0) {
    strengths.push('الرغبة العالية في التعلم والمشاركة المستمرة في أنشطة المنهج.');
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
      {/* Student Selector Bar for Teachers/Evaluators */}
      {studentsList && studentsList.length > 0 && (
        <div className="bg-white p-4 rounded-2xl border border-indigo-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-indigo-600" />
            <span className="text-xs font-bold text-slate-700">
              اختر طالباً لعرض تقريره وتحليل أدائه الخاص:
            </span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={selectedStudentFilter}
              onChange={(e) => {
                setSelectedStudentFilter(e.target.value);
                if (onSelectStudent && e.target.value !== 'all') {
                  onSelectStudent(e.target.value);
                }
              }}
              className="w-full sm:w-64 px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              {progress.studentName && (
                <option value={progress.studentName}>
                  حسابي الحالي ({progress.studentName})
                </option>
              )}
              <option disabled>────────── قائمة الطلاب ──────────</option>
              {studentsList.map((st) => (
                <option key={st.id} value={st.name}>
                  {st.name} ({st.section || 'عام'}) - معدل {st.averageScore}%
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Top Banner & Profile Overview */}
      <div className="bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-indigo-900/60">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shrink-0 shadow-lg border-2 border-amber-400/80 bg-slate-900">
              <img
                src={trophyShowcaseImg}
                alt="Champion Trophy"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-white/10 text-amber-300 text-xs font-bold backdrop-blur-xs border border-white/10">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>لوحة تشخيص الأداء وإنجازات الطالب</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                {currentName ? `سجل الطالب: ${currentName}` : 'مرحباً بك في رحلة إتقان الإنجليزية 🚀'}
              </h1>
              <p className="text-slate-300 text-xs sm:text-sm max-w-lg leading-relaxed">
                تحليل دقيق ومفصل لمستوى الطالب في كافة مهارات منهج Super Goal 3، مع التغذية الراجعة التشخيصية الفورية.
              </p>
            </div>
          </div>

          {/* Key Stat Cards in Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/10 text-center">
              <div className="flex items-center justify-center text-amber-400 mb-1">
                <Star className="w-5 h-5 fill-amber-400" />
              </div>
              <div className="text-2xl font-black">{currentXp}</div>
              <div className="text-[11px] text-slate-300 font-medium">مجموع نقاط XP</div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/10 text-center">
              <div className="flex items-center justify-center text-orange-400 mb-1">
                <Flame className="w-5 h-5 fill-orange-400" />
              </div>
              <div className="text-2xl font-black">{activeStudentObj ? 5 : progress.streak}</div>
              <div className="text-[11px] text-slate-300 font-medium">أيام متتالية</div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/10 text-center">
              <div className="flex items-center justify-center text-indigo-400 mb-1">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div className="text-2xl font-black">Lv.{Math.floor(currentXp / 100) + 1}</div>
              <div className="text-[11px] text-slate-300 font-medium">المستوى التعليمي</div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/10 text-center">
              <div className="flex items-center justify-center text-emerald-400 mb-1">
                <Trophy className="w-5 h-5" />
              </div>
              <div className="text-2xl font-black">
                {activeStudentObj ? activeStudentObj.completedUnits : progress.completedUnitIds.length}
              </div>
              <div className="text-[11px] text-slate-300 font-medium">وحدات مكتملة</div>
            </div>
          </div>
        </div>
      </div>

      {/* DIAGNOSTIC FEEDBACK & ANALYTICS REPORT CARD */}
      <div className="bg-white rounded-3xl border-2 border-indigo-100 shadow-md p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <FileCheck className="w-6 h-6 text-indigo-600" />
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                تقرير التغذية الراجعة والتحليل التشخيصي للطالب
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              تقييم تحليلي دقيق يوضح نقاط القوة والمفاهيم المستهدفة للتطوير.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className={`px-3.5 py-1.5 rounded-full text-xs font-bold border ${diagnosticStatus.badgeColor}`}>
              {diagnosticStatus.title}
            </span>
            <button
              onClick={() => window.print()}
              className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer flex items-center gap-1 text-xs font-bold"
              title="طباعة التقرير"
            >
              <Printer className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline">طباعة</span>
            </button>
          </div>
        </div>

        {/* Diagnostic Assessment Banner */}
        <div className="bg-gradient-to-l from-indigo-50 to-blue-50 border border-indigo-100 rounded-2xl p-4 sm:p-5 flex items-start gap-4">
          <div className="p-2.5 bg-indigo-600 text-white rounded-xl shrink-0 mt-0.5">
            <UserCheck className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-indigo-950">الرأي التربوي والتقييم الشامل:</h4>
            <p className="text-xs sm:text-sm text-indigo-900 leading-relaxed">
              {diagnosticStatus.description}
            </p>
          </div>
        </div>

        {/* Strengths & Areas of Focus Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Strengths */}
          <div className="bg-emerald-50/50 rounded-2xl p-5 border border-emerald-200 space-y-3">
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>نقاط القوة اللغوية المتقنة:</span>
            </div>
            <ul className="space-y-2 text-xs text-emerald-950">
              {strengths.map((str, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-emerald-600 font-bold">✓</span>
                  <span>{str}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Needs Focus */}
          <div className="bg-amber-50/50 rounded-2xl p-5 border border-amber-200 space-y-3">
            <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
              <AlertCircle className="w-5 h-5 text-amber-600" />
              <span>جوانب التطوير والتركيز المستهدفة:</span>
            </div>
            <ul className="space-y-2 text-xs text-amber-950">
              {needsFocus.map((nf, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-amber-600 font-bold">●</span>
                  <span>{nf}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Pedagogical Action Plan */}
        <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-3">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
            <Lightbulb className="w-5 h-5 text-indigo-600" />
            <span>خطة التوصيات للمعلم وولي الأمر (Teacher Recommendations):</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-700">
            <div className="bg-white p-3 rounded-xl border border-slate-200">
              <span className="font-bold text-indigo-700 block mb-1">1. تكثيف المفردات</span>
              قضاء 5 دقائق يومياً في مختبر الكلمات واستخدام بطاقات Flashcards لترسيخ معاني المفردات.
            </div>
            <div className="bg-white p-3 rounded-xl border border-slate-200">
              <span className="font-bold text-indigo-700 block mb-1">2. ألعاب تركيب الجمل</span>
              تكرار لعبة تركيب الجمل لتطوير الترتيب الصحيح لقواعد اللغة (Subject + Verb + Object).
            </div>
            <div className="bg-white p-3 rounded-xl border border-slate-200">
              <span className="font-bold text-indigo-700 block mb-1">3. النطق والاستماع</span>
              التشجيع على نطق الجمل بصوت مسموع مع المعلمة الذكية لكسر حاجز التردد وتثبيت النطق.
            </div>
          </div>
        </div>
      </div>

      {/* 4 Skills Proficiency Breakdown */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            <span>مستويات إتقان المهارات الأربع (The 4 Skills Mastery)</span>
          </h2>
          <span className="text-xs text-slate-500 font-medium">محدّث تلقائياً مع كل تمرين</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Reading */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">القراءة</div>
                  <div className="text-[11px] text-slate-400">Reading</div>
                </div>
              </div>
              <span className="font-mono text-lg font-black text-slate-800">
                {currentSkills.reading}%
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${getSkillColor(
                  currentSkills.reading
                )}`}
                style={{ width: `${currentSkills.reading}%` }}
              ></div>
            </div>
          </div>

          {/* Writing */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                  <PenTool className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">الكتابة والتركيب</div>
                  <div className="text-[11px] text-slate-400">Writing & Syntax</div>
                </div>
              </div>
              <span className="font-mono text-lg font-black text-slate-800">
                {currentSkills.writing}%
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${getSkillColor(
                  currentSkills.writing
                )}`}
                style={{ width: `${currentSkills.writing}%` }}
              ></div>
            </div>
          </div>

          {/* Listening */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center font-bold">
                  <Headphones className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">الاستماع</div>
                  <div className="text-[11px] text-slate-400">Listening</div>
                </div>
              </div>
              <span className="font-mono text-lg font-black text-slate-800">
                {currentSkills.listening}%
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${getSkillColor(
                  currentSkills.listening
                )}`}
                style={{ width: `${currentSkills.listening}%` }}
              ></div>
            </div>
          </div>

          {/* Speaking */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
                  <Mic className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">التحدث والنطق</div>
                  <div className="text-[11px] text-slate-400">Speaking & Voice</div>
                </div>
              </div>
              <span className="font-mono text-lg font-black text-slate-800">
                {currentSkills.speaking}%
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${getSkillColor(
                  currentSkills.speaking
                )}`}
                style={{ width: `${currentSkills.speaking}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Curriculum Units Map & Status */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            <span>خريطة تقدم الوحدات الدراسية (Super Goal 3 Units)</span>
          </h2>
          <span className="text-xs text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md font-semibold">
            {progress.completedUnitIds.length} من {units.length} مكتمل
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {units.map((unit) => {
            const isUnlocked = progress.unlockedUnitIds.includes(unit.id);
            const isCompleted = progress.completedUnitIds.includes(unit.id);
            const score = progress.unitScores[unit.id];

            return (
              <div
                key={unit.id}
                onClick={() => {
                  if (isUnlocked) onSelectUnit(unit.id);
                }}
                className={`p-5 rounded-2xl border transition-all ${
                  isUnlocked
                    ? 'bg-white border-slate-200 hover:border-indigo-400 hover:shadow-md cursor-pointer group'
                    : 'bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white text-sm bg-gradient-to-tr ${unit.color}`}
                    >
                      {unit.number}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                        {unit.title}
                      </h3>
                      <p className="text-xs text-slate-500">{unit.titleAr}</p>
                    </div>
                  </div>

                  {isCompleted ? (
                    <div className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>مكتملة</span>
                    </div>
                  ) : isUnlocked ? (
                    <div className="px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold flex items-center gap-1">
                      <Unlock className="w-3.5 h-3.5" />
                      <span>متاحة</span>
                    </div>
                  ) : (
                    <div className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 text-xs font-bold flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5" />
                      <span>مغلقة</span>
                    </div>
                  )}
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 mb-3">
                  {unit.descriptionAr}
                </p>

                {score !== undefined && (
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">درجة الاختبار النهائي:</span>
                    <span className="font-mono font-bold text-emerald-600">{score}%</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Self-Reflection Section (from Textbook Workbook) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-indigo-600" />
              <span>قائمة التقييم الذاتي (Self Reflection Checklist)</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              مأخوذة مباشرة من صفحات التقييم الذاتي في كتاب Super Goal 3 لتأكيد استيعابك لكل جزئية.
            </p>
          </div>

          <select
            value={reflectionFilter}
            onChange={(e) => setReflectionFilter(Number(e.target.value))}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 bg-white"
          >
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                الوحدة {u.number}: {u.title}
              </option>
            ))}
          </select>
        </div>

        <div className="divide-y divide-slate-100">
          {selectedUnitForReflection.reflectionSkills.map((skill, idx) => (
            <div key={idx} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-sm font-medium text-slate-800 dir-ltr text-left">
                {idx + 1}. {skill}
              </span>

              <div className="flex items-center gap-2 shrink-0">
                <span className="px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold cursor-pointer hover:bg-emerald-100 transition-colors">
                  أتقنها جيداً 👍
                </span>
                <span className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-medium cursor-pointer transition-colors">
                  أحتاج مراجعة
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Badges Showcase */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            <span>الأوسمة والمكافآت المكتسبة (Badges & Trophies)</span>
          </h2>
          <span className="text-xs text-slate-500">
            {progress.badges.length} من {BADGES.length} وسام
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {BADGES.map((b) => {
            const isUnlocked = progress.badges.includes(b.id);
            return (
              <div
                key={b.id}
                className={`p-4 rounded-2xl border text-center space-y-2 transition-all ${
                  isUnlocked
                    ? 'bg-gradient-to-b from-amber-50/80 to-white border-amber-300 shadow-sm'
                    : 'bg-slate-50 border-slate-200 opacity-40'
                }`}
              >
                <div
                  className={`w-12 h-12 mx-auto rounded-2xl flex items-center justify-center shadow-xs ${
                    isUnlocked ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-400'
                  }`}
                >
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">{b.titleAr}</div>
                  <div className="text-[10px] text-slate-500 truncate">{b.title}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

