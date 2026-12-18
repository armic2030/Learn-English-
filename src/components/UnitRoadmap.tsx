import React, { useState } from 'react';
import {
  BookOpen,
  Puzzle,
  Mic,
  Headphones,
  PenTool,
  Trophy,
  CheckCircle2,
  Lock,
  Unlock,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  ArrowRight,
  GraduationCap,
  FileCheck2,
  AlertCircle,
} from 'lucide-react';
import { UnitData, UserProgress } from '../types';
import { soundEffects } from '../utils/audioUtils';
import { motion, AnimatePresence } from 'framer-motion';
import heroBannerImg from '../assets/images/hero_supergoal_english_hub_1793300335316.jpg';
import smartTeacherAvatarImg from '../assets/images/smart_teacher_avatar_1793300336520.jpg';
import grammarBuilderImg from '../assets/images/grammar_sentence_builder_1793300337185.jpg';
import speakingDialogueImg from '../assets/images/speaking_dialogue_stage_1793300336242.jpg';
import trophyShowcaseImg from '../assets/images/trophy_champion_showcase_1793300336905.jpg';

interface UnitRoadmapProps {
  units: UnitData[];
  selectedUnit: UnitData;
  onSelectUnit: (unit: UnitData) => void;
  progress: UserProgress;
  onOpenActivity: (tab: any) => void;
}

export const UnitRoadmap: React.FC<UnitRoadmapProps> = ({
  units,
  selectedUnit,
  onSelectUnit,
  progress,
  onOpenActivity,
}) => {
  const [showGrammarDetail, setShowGrammarDetail] = useState(false);

  const isCurrentCompleted = progress.completedUnitIds.includes(selectedUnit.id);
  const examScore = progress.unitScores[selectedUnit.id];

  const handleUnitClick = (unit: UnitData) => {
    soundEffects.playTap();
    onSelectUnit(unit);
    // Smooth scroll down to unit contents on mobile or desktop if needed
    const unitHeroElement = document.getElementById('selected-unit-details-section');
    if (unitHeroElement) {
      unitHeroElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
      {/* Unit Selector Strip (Curriculum Navigation) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              اختر الوحدة الدراسية (Super Goal 3 - Units Roadmap)
            </span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
              By Ahmed Radwan
            </span>
          </div>
          {progress.teacherSettings?.mode === 'mastery' ? (
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-indigo-600" />
              مسار الإتقان المشروط: اجتز كل وحدة بنسبة {progress.teacherSettings.minPassingScore}% لفتح التالية
            </span>
          ) : (
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5">
              <Unlock className="w-3.5 h-3.5 text-emerald-600" />
              جميع الوحدات (1 - 6) متاحة ومفتوحة للدراسة
            </span>
          )}
        </div>

        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
          {units.map((unit) => {
            const isManuallyLocked = progress.teacherSettings?.manualUnitLocks?.[unit.id] === true;
            const isUnlockedByProgress = progress.unlockedUnitIds.includes(unit.id);
            const isUnlocked = !isManuallyLocked && (progress.teacherSettings?.mode !== 'mastery' || isUnlockedByProgress);
            const isCompleted = progress.completedUnitIds.includes(unit.id);
            const isSelected = selectedUnit.id === unit.id;

            return (
              <motion.button
                key={unit.id}
                id={`roadmap-unit-btn-${unit.id}`}
                onClick={() => {
                  if (isUnlocked) handleUnitClick(unit);
                }}
                disabled={!isUnlocked}
                whileHover={isUnlocked ? { scale: 1.03, y: -2, transition: { duration: 0.18, ease: "easeOut" } } : undefined}
                whileTap={isUnlocked ? { scale: 0.98 } : undefined}
                title={!isUnlocked ? 'الوحدة مقفلة حالياً - اجتز الوحدة السابقة أو اطلب من المعلم فتحها' : ''}
                className={`flex-shrink-0 p-3.5 rounded-2xl border text-right transition-all flex items-center gap-3 min-w-[200px] cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md scale-102'
                    : isUnlocked
                    ? 'bg-white border-slate-200 text-slate-800 hover:border-indigo-400 shadow-xs hover:shadow-md hover:shadow-indigo-500/10'
                    : 'bg-slate-100 border-slate-200 text-slate-400 opacity-60 cursor-not-allowed'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                    isSelected
                      ? 'bg-white text-indigo-600'
                      : isUnlocked
                      ? 'bg-indigo-50 text-indigo-600'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {unit.number}
                </div>

                <div className="overflow-hidden">
                  <div className="font-bold text-xs truncate">{unit.title}</div>
                  <div
                    className={`text-[11px] truncate ${
                      isSelected ? 'text-indigo-100' : 'text-slate-500'
                    }`}
                  >
                    {unit.titleAr}
                  </div>
                </div>

                <div className="ms-auto shrink-0">
                  {isCompleted ? (
                    <CheckCircle2
                      className={`w-4 h-4 ${isSelected ? 'text-emerald-300' : 'text-emerald-500'}`}
                    />
                  ) : isUnlocked ? (
                    <Unlock className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-blue-500'}`} />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Hero Unit Card with Framer Motion AnimatePresence on unit switch */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedUnit.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          id="selected-unit-details-section"
          className="bg-white rounded-3xl border border-slate-200/90 shadow-md overflow-hidden scroll-mt-20"
        >
        {/* Banner with Rich Educational Illustration Backdrop */}
        <div className="relative p-6 sm:p-10 text-white overflow-hidden bg-slate-950">
          <img
            src={heroBannerImg}
            alt="Super Goal English Campus"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-30 scale-105"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/80 to-transparent" />
          <div className="absolute inset-0 bg-indigo-950/40 mix-blend-multiply" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-3.5 py-1 rounded-full bg-amber-400 text-indigo-950 text-xs font-black shadow-sm">
                  الوحدة {selectedUnit.number}
                </span>
                <span className="text-xs font-bold text-slate-300">منهج الصف الثالث متوسط (Super Goal 3)</span>
                <span className="text-[11px] font-bold text-indigo-300 bg-white/10 px-2.5 py-0.5 rounded-full backdrop-blur-xs border border-white/10">
                  إشراف الأستاذ: أحمد رضوان
                </span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white drop-shadow-sm text-balance">
                {selectedUnit.title}
              </h1>
              <p className="text-xl sm:text-2xl font-bold text-amber-300/95">
                {selectedUnit.titleAr}
              </p>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
                {selectedUnit.descriptionAr}
              </p>
            </div>

            {/* Status & Achievement Card */}
            <div className="bg-white/10 backdrop-blur-md border border-white/20 p-5 rounded-2xl shrink-0 space-y-2 text-center min-w-[170px] shadow-lg">
              <div className="text-xs text-indigo-200 font-bold">حالة الوحدة</div>
              <div className="text-base font-black flex items-center justify-center gap-1.5">
                {isCurrentCompleted ? (
                  <span className="text-emerald-300">متقنة ومجتازة 🌟</span>
                ) : (
                  <span className="text-amber-300">قيد التدريب 🚀</span>
                )}
              </div>
              {examScore !== undefined ? (
                <div className="text-xs font-mono font-bold text-white bg-white/15 px-2.5 py-1 rounded-lg">
                  درجة الاختبار: {examScore}%
                </div>
              ) : (
                <div className="text-[11px] text-slate-300">لم يُختبر بعد</div>
              )}
            </div>
          </div>
        </div>

        {/* Grammar & Core Rules Spotlight */}
        <div className="p-6 border-b border-slate-200 bg-slate-50/60 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>
                القواعد اللغوية المستهدفة في هذه الوحدة: {selectedUnit.grammarRules[0]?.title}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {selectedUnit.id === 1 && (
                <button
                  onClick={() => onOpenActivity('teacher')}
                  className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-indigo-950 font-black text-xs transition-colors cursor-pointer shadow-2xs flex items-center gap-1.5"
                >
                  <span>شرح المضارع البسيط المتعمق 👨‍🏫</span>
                </button>
              )}

              <button
                onClick={() => setShowGrammarDetail(!showGrammarDetail)}
                className="text-xs text-indigo-600 hover:text-indigo-700 font-bold transition-colors cursor-pointer px-2 py-1"
              >
                {showGrammarDetail ? 'إخفاء التفاصيل' : 'عرض شرح القواعد والأمثلة'}
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            {selectedUnit.grammarRules[0]?.explanationAr}
          </p>

          {showGrammarDetail && (
            <div className="space-y-3 pt-2 animate-in fade-in duration-150">
              {selectedUnit.grammarRules.map((rule, rIdx) => (
                <div key={rIdx} className="p-4 rounded-xl bg-white border border-slate-200 space-y-2">
                  <div className="font-bold text-xs text-indigo-900 flex items-center justify-between">
                    <span>{rule.title} ({rule.titleAr})</span>
                  </div>
                  <p className="text-xs text-slate-600">{rule.explanationAr}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {rule.examples.map((ex, idx) => (
                      <div key={idx} className="p-2.5 rounded-lg bg-slate-50 text-xs space-y-0.5">
                        <div className="font-mono text-indigo-950 font-semibold dir-ltr text-left">
                          • {ex.en}
                        </div>
                        <div className="text-[11px] text-slate-500">{ex.ar}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Unit Activities & 4 Skills Grid */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Featured: Smart Teacher Lesson & Drills */}
          <motion.div
            id="open-smart-teacher-hero"
            onClick={() => onOpenActivity('teacher')}
            whileHover={{ scale: 1.015, y: -3, transition: { duration: 0.2, ease: "easeOut" } }}
            whileTap={{ scale: 0.99 }}
            className="rounded-3xl bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 text-white p-6 sm:p-7 shadow-xl hover:shadow-2xl hover:shadow-indigo-950/40 hover:border-amber-400/50 transition-all cursor-pointer group relative overflow-hidden border border-indigo-700/60"
          >
            <div className="absolute top-0 right-1/3 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
              <div className="flex items-center gap-5">
                <div className="relative shrink-0">
                  <img
                    src={smartTeacherAvatarImg}
                    alt="المعلم الذكي - Smart Teacher"
                    className="w-20 h-20 rounded-2xl object-cover object-top border-2 border-amber-400/80 shadow-md group-hover:scale-105 transition-transform"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 border-2 border-slate-900 flex items-center justify-center text-[10px] text-white font-bold" title="جاهز للشرح">
                    ✓
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/40 text-[11px] font-black text-amber-300">
                      معلمك التفاعلي الصوتي 🎙️
                    </span>
                    <span className="text-xs text-indigo-200">Coach Goal AI</span>
                  </div>
                  <h4 className="text-xl sm:text-2xl font-black text-white group-hover:text-amber-300 transition-colors">
                    المعلم الذكي: شرح الوحدة {selectedUnit.number} ثم التدريب الفوري 🎯
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
                    استمع لشرح الأستاذ صوتياً باللغة العربية والإنجليزية، وتعرف على أهم التركات والقواعد الشائعة، ثم أجب على تدريبات المعلم السريعة لكسب XP!
                  </p>
                </div>
              </div>

              <button className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-indigo-950 font-black text-xs sm:text-sm shadow-lg group-hover:shadow-amber-400/25 transition-all shrink-0 cursor-pointer">
                <span>ابدأ الشرح الآن</span>
                <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1.5 transition-transform" />
              </button>
            </div>
          </motion.div>

          <div>
            <h3 className="text-lg font-bold text-slate-900">
              أنشطة وألعاب الوحدة التعليمية (Activities & Skills)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              اختر مهارة أو لعبة للبدء في التدريب وكسب نقاط XP والانتقال للاختبار النهائي:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* 0. Smart Teacher Card in Grid */}
            <motion.div
              id="open-smart-teacher-card"
              onClick={() => onOpenActivity('teacher')}
              whileHover={{ scale: 1.025, y: -5, transition: { duration: 0.2, ease: "easeOut" } }}
              whileTap={{ scale: 0.98 }}
              className="p-5 rounded-2xl border border-indigo-200 bg-indigo-50/40 hover:bg-indigo-50/80 hover:border-indigo-400 shadow-xs hover:shadow-xl hover:shadow-indigo-500/10 transition-all cursor-pointer group space-y-3 sm:col-span-2 lg:col-span-1"
            >
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform text-2xl">
                  👨‍🏫
                </div>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800">
                  شرح + تدريب فوري
                </span>
              </div>
              <div>
                <h4 className="font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
                  المعلم الذكي (Smart Teacher)
                </h4>
                <p className="text-xs text-slate-600 mt-1">
                  يشرح فكرة الدرس وقواعده خطوة بخطوة بالصوت، ثم يختبرك بتمارين تطبيقية مباشرة.
                </p>
              </div>
              <div className="flex items-center gap-1 text-xs font-bold text-indigo-700 pt-1">
                <span>افتح الدرس والشرح</span>
                <ChevronLeft className="w-4 h-4" />
              </div>
            </motion.div>

            {/* 1. Sentence Builder Game */}
            <motion.div
              id="open-sentence-game"
              onClick={() => onOpenActivity('sentence-game')}
              whileHover={{ scale: 1.025, y: -5, transition: { duration: 0.2, ease: "easeOut" } }}
              whileTap={{ scale: 0.98 }}
              className="p-5 rounded-2xl border border-amber-200/80 bg-white hover:border-amber-400 shadow-xs hover:shadow-xl hover:shadow-amber-500/10 transition-all duration-200 cursor-pointer group space-y-3 relative overflow-hidden flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="relative h-28 rounded-xl overflow-hidden bg-amber-50">
                  <img
                    src={grammarBuilderImg}
                    alt="Sentence Builder"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-amber-400 text-indigo-950 font-black text-[10px] shadow-xs">
                    90+ تحدي تركيب
                  </div>
                </div>

                <div>
                  <h4 className="font-extrabold text-base text-slate-900 group-hover:text-amber-600 transition-colors">
                    تركيب وبناء الجمل (Sentence Builder)
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    رتب الكلمات المبعثرة وفق القواعد الصحيحة لتكوين جمل إنجليزية سليمة بالصوت والصورة.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs font-bold text-amber-700 pt-2 border-t border-slate-100">
                <span>ابدأ اللعبة التفاعلية</span>
                <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              </div>
            </motion.div>

            {/* 2. Situational Dialogues (مواقف ومحادثات) */}
            <motion.div
              id="open-dialogues-roadmap-card"
              onClick={() => onOpenActivity('dialogues')}
              whileHover={{ scale: 1.025, y: -5, transition: { duration: 0.2, ease: "easeOut" } }}
              whileTap={{ scale: 0.98 }}
              className="p-5 rounded-2xl border border-indigo-200/80 bg-white hover:border-indigo-400 shadow-xs hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-200 cursor-pointer group space-y-3 relative overflow-hidden flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="relative h-28 rounded-xl overflow-hidden bg-indigo-50">
                  <img
                    src={speakingDialogueImg}
                    alt="Situational Dialogues"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-indigo-600 text-white font-black text-[10px] shadow-xs">
                    مواقف يومية حية 💬
                  </div>
                </div>

                <div>
                  <h4 className="font-extrabold text-base text-slate-900 group-hover:text-indigo-600 transition-colors">
                    ماذا تقول في المواقف؟ (Real Talk)
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    تدرب على الردود المناسبة في المطاعم، المطارات، والسؤال عن الاتجاهات مع تبادل أدوار ناطق.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs font-bold text-indigo-700 pt-2 border-t border-slate-100">
                <span>ادخل معمل المواقف</span>
                <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              </div>
            </motion.div>

            {/* 3. Speaking & Pronunciation Lab */}
            <motion.div
              id="open-speaking-lab"
              onClick={() => onOpenActivity('speaking')}
              whileHover={{ scale: 1.025, y: -5, transition: { duration: 0.2, ease: "easeOut" } }}
              whileTap={{ scale: 0.98 }}
              className="p-5 rounded-2xl border border-teal-200/80 bg-white hover:border-teal-400 shadow-xs hover:shadow-xl hover:shadow-teal-500/10 transition-all duration-200 cursor-pointer group space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                    <Mic className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-teal-100 text-teal-800">
                    ذكاء اصطناعي صوتي
                  </span>
                </div>
                <div>
                  <h4 className="font-extrabold text-base text-slate-900 group-hover:text-teal-700 transition-colors">
                    النطق الصوتي والمحادثة الذكية
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    قيّم مخارج حروفك بالصوت وتحدث مباشرة مع Coach Goal لتطوير الطلاقة وثقة التحدث.
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs font-bold text-teal-700 pt-2 border-t border-slate-100">
                <span>افتح مختبر التحدث</span>
                <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              </div>
            </motion.div>

            {/* 4. Listening Lab */}
            <motion.div
              id="open-listening-lab"
              onClick={() => onOpenActivity('listening')}
              whileHover={{ scale: 1.025, y: -5, transition: { duration: 0.2, ease: "easeOut" } }}
              whileTap={{ scale: 0.98 }}
              className="p-5 rounded-2xl border border-sky-200/80 bg-white hover:border-sky-400 shadow-xs hover:shadow-xl hover:shadow-sky-500/10 transition-all duration-200 cursor-pointer group space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-sky-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                    <Headphones className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-sky-100 text-sky-800">
                    مهارة الاستماع
                  </span>
                </div>
                <div>
                  <h4 className="font-extrabold text-base text-slate-900 group-hover:text-sky-700 transition-colors">
                    تحدي الاستماع والفهم الصوتي
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    استمع للمحادثات الواقعية بنطق أصلي وتحقق من قدرتك على تمييز الكلمات والتفاصيل.
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs font-bold text-sky-700 pt-2 border-t border-slate-100">
                <span>ابدأ تمرين الاستماع</span>
                <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              </div>
            </motion.div>

            {/* 5. Reading Comprehension */}
            <motion.div
              id="open-reading-section"
              onClick={() => onOpenActivity('reading')}
              whileHover={{ scale: 1.025, y: -5, transition: { duration: 0.2, ease: "easeOut" } }}
              whileTap={{ scale: 0.98 }}
              className="p-5 rounded-2xl border border-emerald-200/80 bg-white hover:border-emerald-400 shadow-xs hover:shadow-xl hover:shadow-emerald-500/10 transition-all duration-200 cursor-pointer group space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                    مهارة القراءة
                  </span>
                </div>
                <div>
                  <h4 className="font-extrabold text-base text-slate-900 group-hover:text-emerald-700 transition-colors">
                    نص القراءة وبنك المفردات
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    اقرأ نصوص Super Goal 3 الأصلية واستمع للنطق واكتشف معاني الكلمات مع أسئلة الفهم.
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs font-bold text-emerald-700 pt-2 border-t border-slate-100">
                <span>تصفح درس القراءة</span>
                <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              </div>
            </motion.div>

            {/* 6. Writing Lab */}
            <motion.div
              id="open-writing-lab"
              onClick={() => onOpenActivity('writing')}
              whileHover={{ scale: 1.025, y: -5, transition: { duration: 0.2, ease: "easeOut" } }}
              whileTap={{ scale: 0.98 }}
              className="p-5 rounded-2xl border border-purple-200/80 bg-white hover:border-purple-400 shadow-xs hover:shadow-xl hover:shadow-purple-500/10 transition-all duration-200 cursor-pointer group space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                    <PenTool className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-purple-100 text-purple-800">
                    مهارة الكتابة
                  </span>
                </div>
                <div>
                  <h4 className="font-extrabold text-base text-slate-900 group-hover:text-purple-700 transition-colors">
                    مختبر الكتابة الذكي
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    اكتب مقاطع قصيرة ودع الذكاء الاصطناعي يصحح قواعدك ويقترح صياغات أفضل.
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs font-bold text-purple-700 pt-2 border-t border-slate-100">
                <span>اكتب الآن وقيم نفسك</span>
                <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              </div>
            </motion.div>

            {/* 7. Unit Mastery Quiz */}
            <motion.div
              id="open-unit-quiz"
              onClick={() => onOpenActivity('quiz')}
              whileHover={{ scale: 1.025, y: -5, transition: { duration: 0.2, ease: "easeOut" } }}
              whileTap={{ scale: 0.98 }}
              className="p-5 rounded-2xl border-2 border-indigo-500/80 bg-gradient-to-br from-indigo-50/70 via-white to-amber-50/40 shadow-xs hover:shadow-xl hover:shadow-indigo-500/15 hover:border-indigo-600 transition-all duration-200 cursor-pointer group space-y-3 relative overflow-hidden flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="relative w-14 h-14 rounded-2xl overflow-hidden shadow-xs border border-amber-300">
                    <img
                      src={trophyShowcaseImg}
                      alt="Mastery Quiz Trophy"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <span className="text-[11px] font-black px-2.5 py-1 rounded-full bg-amber-400 text-indigo-950 shadow-2xs">
                    فتح الوحدة التالية ⭐
                  </span>
                </div>
                <div>
                  <h4 className="font-extrabold text-base text-slate-900 group-hover:text-indigo-700 transition-colors">
                    اختبار إتقان الوحدة (Mastery Exam)
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    15 سؤالاً تغطي كافة المهارات. حقق 70% أو أعلى لفتح الوحدة التالية ونيل 100 XP!
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs font-black text-indigo-700 pt-2 border-t border-indigo-100">
                <span>ابدأ الاختبار الدوري</span>
                <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              </div>
            </motion.div>


            {/* 8. Language Functions & Styles Lab */}
            <motion.div
              id="open-functions-lab"
              onClick={() => onOpenActivity('functions-lab')}
              whileHover={{ scale: 1.025, y: -5, transition: { duration: 0.2, ease: "easeOut" } }}
              whileTap={{ scale: 0.98 }}
              className="p-5 rounded-2xl border border-emerald-300 bg-emerald-50/40 hover:bg-emerald-50/80 hover:border-emerald-500 shadow-xs hover:shadow-xl hover:shadow-emerald-500/10 transition-all cursor-pointer group space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                    المقارنة • الطلب • الاندهاش
                  </span>
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                    معمل الأساليب وتكوين السؤال
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    تدرب على May I للطلب، وصيغ التعجب What a / How، وأساليب المقارنة، وتكوين الأسئلة.
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs font-bold text-emerald-700 pt-2 border-t border-slate-100">
                <span>ادخل معمل الأساليب</span>
                <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              </div>
            </motion.div>

            {/* 9. Full Mock Exams Paper */}
            <motion.div
              id="open-comprehensive-exams"
              onClick={() => onOpenActivity('exams')}
              whileHover={{ scale: 1.025, y: -5, transition: { duration: 0.2, ease: "easeOut" } }}
              whileTap={{ scale: 0.98 }}
              className="p-5 rounded-2xl border-2 border-amber-400 bg-gradient-to-br from-amber-50 to-orange-50/40 hover:border-amber-500 shadow-xs hover:shadow-xl hover:shadow-amber-500/15 transition-all cursor-pointer group space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                    <FileCheck2 className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-amber-200 text-amber-950">
                    بالدرجات ونموذج الإجابة
                  </span>
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
                    مركز الامتحانات الشاملة (Full Exams)
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    نماذج امتحانات كاملة لكل وحدة وامتحانات عامة تشمل الكتاب كاملاً مع تصحيح فوري وتقرير درجات.
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs font-bold text-amber-800 pt-2 border-t border-amber-100">
                <span>ابدأ الامتحانات الكاملة</span>
                <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  </div>
  );
};
