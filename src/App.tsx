import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { UnitRoadmap } from './components/UnitRoadmap';
import { SmartTeacher } from './components/SmartTeacher';
import { SentenceBuilderGame } from './components/SentenceBuilderGame';
import { SpeakingPronounceLab } from './components/SpeakingPronounceLab';
import { ListeningLab } from './components/ListeningLab';
import { ReadingSection } from './components/ReadingSection';
import { WritingLab } from './components/WritingLab';
import { UnitMasteryQuiz } from './components/UnitMasteryQuiz';
import { Dashboard } from './components/Dashboard';
import { TeacherControlModal } from './components/TeacherControlModal';
import { StudentLoginModal } from './components/StudentLoginModal';
import { GeminiVoiceModal } from './components/GeminiVoiceModal';
import { VocabularyLab } from './components/VocabularyLab';
import { LanguageFunctionsLab } from './components/LanguageFunctionsLab';
import { ComprehensiveExams } from './components/ComprehensiveExams';
import { GrammarMasterIndex } from './components/GrammarMasterIndex';
import { MobileBottomNav } from './components/MobileBottomNav';
import { RoleSelectionModal } from './components/RoleSelectionModal';
import { SituationalDialoguePractice } from './components/SituationalDialoguePractice';
import { CURRICULUM_UNITS, INITIAL_USER_PROGRESS } from './data/curriculumData';
import { INITIAL_STUDENTS_LIST } from './data/studentsData';
import { UserProgress, UnitData, TeacherSettings, StudentRecord } from './types';
import { soundEffects } from './utils/audioUtils';
import { ArrowRight, Sparkles, BookOpen, ShieldAlert, Lock, KeyRound, MessagesSquare } from 'lucide-react';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';

const STORAGE_KEY = 'supergoal_user_progress_v1';

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!parsed.teacherSettings || parsed.teacherSettings.pin === '1234') {
          parsed.teacherSettings = {
            ...(parsed.teacherSettings || {}),
            mode: parsed.teacherSettings?.mode || 'open',
            minPassingScore: parsed.teacherSettings?.minPassingScore || 75,
            manualUnitLocks: parsed.teacherSettings?.manualUnitLocks || {},
            pin: '271617', // Teacher secret PIN
            isStudentLocked: parsed.teacherSettings?.isStudentLocked || false,
            studentLockReason: parsed.teacherSettings?.studentLockReason || 'تم تعليق حسابك مؤقتاً بواسطة المعلم للمراجعة.',
            assignments: parsed.teacherSettings?.assignments || INITIAL_USER_PROGRESS.teacherSettings?.assignments || [],
          };
        }
        return parsed;
      }
    } catch (e) {
      console.warn('Could not read from local storage:', e);
    }
    return INITIAL_USER_PROGRESS;
  });

  const [selectedUnitId, setSelectedUnitId] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<string>('units');
  const [isTeacherModalOpen, setIsTeacherModalOpen] = useState(false);
  const [isStudentLoginModalOpen, setIsStudentLoginModalOpen] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  // Gatekeeper portal: Always prompt on app open / refresh so student enters name and gets welcome message
  const [isRoleModalOpen, setIsRoleModalOpen] = useState<boolean>(true);

  // Students list initialization
  const studentsList: StudentRecord[] = progress.studentsList && progress.studentsList.length > 0
    ? progress.studentsList
    : INITIAL_STUDENTS_LIST;

  const handleSelectRole = (
    role: 'student' | 'teacher',
    studentData?: { name: string; phone?: string; section?: string }
  ) => {
    setIsRoleModalOpen(false);
    if (role === 'teacher') {
      setProgress((prev) => ({
        ...prev,
        role: 'teacher',
      }));
      // Open teacher dashboard modal or navigate to dashboard
      setIsTeacherModalOpen(true);
    } else {
      // Student selected
      setProgress((prev) => ({
        ...prev,
        role: 'student',
        studentName: studentData?.name || prev.studentName,
        studentPhone: studentData?.phone || prev.studentPhone || '',
      }));
    }
  };

  // Check URL parameters for direct student login (?name=...&phone=...)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlName = params.get('name');
      const urlPhone = params.get('phone');
      if (urlName) {
        setProgress((prev) => ({
          ...prev,
          role: 'student',
          studentName: urlName,
          studentPhone: urlPhone || prev.studentPhone || '',
        }));
        setIsRoleModalOpen(false);
      }
    } catch (e) {
      console.warn('URL params parsing error', e);
    }
  }, []);

  // Prompt for student name/phone on initial launch if role is student but no name yet
  useEffect(() => {
    if (progress.role === 'student' && !progress.studentName && !isRoleModalOpen) {
      const timer = setTimeout(() => {
        setIsStudentLoginModalOpen(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [progress.role, progress.studentName, isRoleModalOpen]);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (e) {
      console.warn('Could not save progress to local storage:', e);
    }
  }, [progress]);

  const currentUnit: UnitData =
    CURRICULUM_UNITS.find((u) => u.id === selectedUnitId) || CURRICULUM_UNITS[0];

  // Toggle sound effects
  const toggleSound = () => {
    setProgress((prev) => {
      const nextSound = !prev.soundEnabled;
      soundEffects.setEnabled(nextSound);
      return { ...prev, soundEnabled: nextSound };
    });
  };

  // Generic Reward function
  const handleReward = (
    xpToAdd: number,
    skill?: 'reading' | 'writing' | 'listening' | 'speaking'
  ) => {
    setProgress((prev) => {
      const newXp = prev.xp + xpToAdd;
      const newLevel = Math.floor(newXp / 100) + 1;

      // Update skill mastery
      const skills = { ...prev.skillsProgress };
      if (skill) {
        skills[skill] = Math.min(100, skills[skill] + 5);
      }

      // Check badges
      const badges = [...prev.badges];
      if (newXp >= 100 && !badges.includes('xp_100')) badges.push('xp_100');
      if (newXp >= 500 && !badges.includes('xp_500')) badges.push('xp_500');
      if (skill === 'speaking' && !badges.includes('pronunciation_pro'))
        badges.push('pronunciation_pro');
      if (skill === 'listening' && !badges.includes('listening_detective'))
        badges.push('listening_detective');

      return {
        ...prev,
        xp: newXp,
        level: newLevel,
        skillsProgress: skills,
        badges,
      };
    });
  };

  // Sentence complete reward
  const handleSentenceComplete = (xpEarned: number) => {
    setProgress((prev) => {
      const newCount = (prev.sentencesBuiltCount || 0) + 1;
      const badges = [...prev.badges];
      if (newCount >= 10 && !badges.includes('sentence_master')) {
        badges.push('sentence_master');
      }
      return {
        ...prev,
        sentencesBuiltCount: newCount,
      };
    });
    handleReward(xpEarned, 'writing');
  };

  // Pass Unit Exam & Unlock Next Unit
  const handlePassUnit = (unitId: number, scorePercent: number, xpBonus: number) => {
    const minPassing = progress.teacherSettings?.minPassingScore || 75;
    const isPassed = scorePercent >= minPassing;

    setProgress((prev) => {
      const completed = isPassed && !prev.completedUnitIds.includes(unitId)
        ? [...prev.completedUnitIds, unitId]
        : prev.completedUnitIds;

      const nextUnitId = unitId + 1;
      const unlocked =
        isPassed && nextUnitId <= CURRICULUM_UNITS.length && !prev.unlockedUnitIds.includes(nextUnitId)
          ? [...prev.unlockedUnitIds, nextUnitId]
          : prev.unlockedUnitIds;

      const scores = { ...prev.unitScores, [unitId]: Math.max(prev.unitScores[unitId] || 0, scorePercent) };

      const badges = [...prev.badges];
      if (unitId === 1 && !badges.includes('unit1_complete')) {
        badges.push('unit1_complete');
      }

      return {
        ...prev,
        completedUnitIds: completed,
        unlockedUnitIds: unlocked,
        unitScores: scores,
        badges,
      };
    });

    handleReward(xpBonus);
  };

  // Teacher Controls
  const handleUpdateTeacherSettings = (newSettings: TeacherSettings) => {
    setProgress((prev) => ({
      ...prev,
      teacherSettings: newSettings,
    }));
  };

  const handleUpdateStudentName = (name: string) => {
    setProgress((prev) => ({
      ...prev,
      studentName: name,
    }));
  };

  const handleResetProgress = () => {
    const reset: UserProgress = {
      ...INITIAL_USER_PROGRESS,
      studentName: progress.studentName,
      teacherSettings: progress.teacherSettings,
      unlockedUnitIds: progress.teacherSettings?.mode === 'mastery' ? [1] : [1, 2, 3, 4, 5, 6],
      completedUnitIds: [],
      unitScores: {},
      xp: 0,
      level: 1,
      skillsProgress: { reading: 0, writing: 0, listening: 0, speaking: 0 },
      badges: [],
      sentencesBuiltCount: 0,
      history: [
        {
          date: new Date().toISOString().split('T')[0],
          action: 'إعادة ضبط مسار التعلم من لوحة المعلم',
          xpEarned: 0,
        },
      ],
    };
    setProgress(reset);
  };

  const handleUnlockAllUnits = () => {
    setProgress((prev) => ({
      ...prev,
      unlockedUnitIds: [1, 2, 3, 4, 5, 6],
      teacherSettings: {
        ...(prev.teacherSettings || { pin: '271617', minPassingScore: 75, manualUnitLocks: {} }),
        mode: 'open',
      },
    }));
  };

  const handleLockToMasteryProgression = () => {
    setProgress((prev) => {
      const minPass = prev.teacherSettings?.minPassingScore || 75;
      const passedUnits = Object.entries(prev.unitScores)
        .filter(([_, score]) => score >= minPass)
        .map(([id]) => Number(id));
      
      const unlocked = Array.from(new Set([1, ...passedUnits.map((id) => id + 1).filter((id) => id <= CURRICULUM_UNITS.length)]));

      return {
        ...prev,
        unlockedUnitIds: unlocked,
        teacherSettings: {
          ...(prev.teacherSettings || { pin: '271617', minPassingScore: 75, manualUnitLocks: {} }),
          mode: 'mastery',
        },
      };
    });
  };

  const handleGoToNextUnit = () => {
    const nextId = selectedUnitId + 1;
    if (nextId <= CURRICULUM_UNITS.length) {
      setSelectedUnitId(nextId);
      setActiveTab('units');
    }
  };

  const hasNextUnit = selectedUnitId < CURRICULUM_UNITS.length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col selection:bg-indigo-500 selection:text-white">
      {/* Top Navigation */}
      <Navbar
        progress={progress}
        activeTab={activeTab === 'quiz' ? 'units' : activeTab}
        setActiveTab={setActiveTab}
        toggleSound={toggleSound}
        currentUnitTitle={`الوحدة ${currentUnit.number}: ${currentUnit.title}`}
        onOpenTeacherModal={() => setIsTeacherModalOpen(true)}
        onOpenStudentNameModal={() => setIsStudentLoginModalOpen(true)}
        onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
        onSwitchRole={() => setIsRoleModalOpen(true)}
      />

      {/* Sub-Header Navigation Bar when in specific skill activity */}
      {activeTab !== 'units' && activeTab !== 'dashboard' && (
        <div className="bg-white border-b border-slate-200 py-2.5 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <button
              onClick={() => setActiveTab('units')}
              className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-indigo-600 transition-colors cursor-pointer shrink-0"
            >
              <ArrowRight className="w-4 h-4" />
              <span>العودة لخريطة الوحدة ({currentUnit.title})</span>
            </button>

            {/* Quick Activity Switcher Pills */}
            <div className="hidden sm:flex items-center gap-1.5 overflow-x-auto">
              <button
                onClick={() => setActiveTab('teacher')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                  activeTab === 'teacher'
                    ? 'bg-indigo-600 text-white font-bold shadow-xs'
                    : 'bg-indigo-50 text-indigo-800 hover:bg-indigo-100'
                }`}
              >
                المعلم الذكي 👨‍🏫
              </button>
              <button
                onClick={() => setActiveTab('grammar-index')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all shrink-0 flex items-center gap-1.5 ${
                  activeTab === 'grammar-index'
                    ? 'bg-amber-500 text-white font-black shadow-xs'
                    : 'bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 text-amber-700" />
                <span>فهرس قواعد الكتاب 📚</span>
              </button>
              <button
                onClick={() => setActiveTab('vocabulary')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                  activeTab === 'vocabulary'
                    ? 'bg-blue-600 text-white font-bold shadow-xs'
                    : 'bg-blue-50 text-blue-800 hover:bg-blue-100'
                }`}
              >
                معمل المفردات (180) 📚
              </button>
              <button
                onClick={() => setActiveTab('functions-lab')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                  activeTab === 'functions-lab'
                    ? 'bg-emerald-600 text-white font-bold shadow-xs'
                    : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                }`}
              >
                أساليب المنهج والقواعد 🎓
              </button>
              <button
                onClick={() => setActiveTab('dialogues')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all shrink-0 flex items-center gap-1 ${
                  activeTab === 'dialogues'
                    ? 'bg-purple-600 text-white font-bold shadow-xs'
                    : 'bg-purple-50 text-purple-800 hover:bg-purple-100'
                }`}
              >
                <MessagesSquare className="w-3.5 h-3.5" />
                <span>مواقف ومحادثات 💬</span>
              </button>
              <button
                onClick={() => setActiveTab('exams')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                  activeTab === 'exams'
                    ? 'bg-amber-600 text-white font-bold shadow-xs'
                    : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                }`}
              >
                الامتحانات والدرجات 🏆
              </button>
              <button
                onClick={() => setActiveTab('sentence-game')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                  activeTab === 'sentence-game'
                    ? 'bg-amber-100 text-amber-900 font-bold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                تركيب الجمل 🧩
              </button>
              <button
                onClick={() => setActiveTab('speaking')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                  activeTab === 'speaking'
                    ? 'bg-teal-100 text-teal-900 font-bold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                النطق والتحدث 🗣️
              </button>
              <button
                onClick={() => setActiveTab('listening')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                  activeTab === 'listening'
                    ? 'bg-sky-100 text-sky-900 font-bold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                الاستماع 🎧
              </button>
              <button
                onClick={() => setActiveTab('reading')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                  activeTab === 'reading'
                    ? 'bg-emerald-100 text-emerald-900 font-bold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                القراءة 📖
              </button>
              <button
                onClick={() => setActiveTab('writing')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                  activeTab === 'writing'
                    ? 'bg-purple-100 text-purple-900 font-bold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                الكتابة ✍️
              </button>
              <button
                onClick={() => setActiveTab('quiz')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                  activeTab === 'quiz'
                    ? 'bg-rose-100 text-rose-900 font-bold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                الاختبار الدوري 🎯
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 pb-24 sm:pb-16">
        {/* If student is locked out by teacher, display formal locked screen */}
        {progress.teacherSettings?.isStudentLocked ? (
          <div className="max-w-xl mx-auto my-12 p-6 sm:p-8 bg-white rounded-3xl border border-rose-200 shadow-xl text-center space-y-6 animate-in fade-in">
            <div className="w-20 h-20 rounded-3xl bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto text-rose-600 shadow-inner">
              <Lock className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <span className="text-xs font-black px-3 py-1 rounded-full bg-rose-100 text-rose-800 border border-rose-200">
                حساب الطالب معلق مؤقتاً 🔒
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                عذراً يا بطل! التطبيق مغلق حالياً
              </h3>
              <p className="text-sm font-semibold text-rose-700 bg-rose-50/70 p-4 rounded-2xl border border-rose-100 leading-relaxed">
                {progress.teacherSettings.studentLockReason ||
                  'تم إغلاق التطبيق عليك من قبل المعلم أحمد رضوان لمراجعة الواجبات وإكمال المتطلبات الدراسية.'}
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-600 space-y-1">
              <p className="font-bold text-slate-800">
                الطالب: {progress.studentName || 'غير مسجل'}
              </p>
              <p>يرجى مراجعة معلم المادة الأستاذ أحمد رضوان لفك القفل ومتابعة دروسك.</p>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setIsTeacherModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer shadow-sm"
              >
                <KeyRound className="w-4 h-4 text-amber-300" />
                <span>دخول المعلم لفك القفل (رمز سري)</span>
              </button>
            </div>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
            >
              {activeTab === 'units' && (
                <UnitRoadmap
                  units={CURRICULUM_UNITS}
                  selectedUnit={currentUnit}
                  onSelectUnit={(unit) => setSelectedUnitId(unit.id)}
                  progress={progress}
                  onOpenActivity={(tab) => setActiveTab(tab)}
                />
              )}

              {activeTab === 'vocabulary' && (
                <VocabularyLab
                  vocabulary={currentUnit.vocabulary}
                  unitTitle={currentUnit.title}
                  unitNumber={currentUnit.number}
                  onReward={(xp) => handleReward(xp, 'reading')}
                  soundEnabled={progress.soundEnabled}
                  studentName={progress.studentName}
                />
              )}

              {activeTab === 'functions-lab' && (
                <LanguageFunctionsLab
                  onEarnXp={(amount, reason) => handleReward(amount)}
                />
              )}

              {activeTab === 'dialogues' && (
                <SituationalDialoguePractice
                  onEarnXP={(amount) => handleReward(amount, 'speaking')}
                  soundEnabled={progress.soundEnabled}
                />
              )}

              {activeTab === 'exams' && (
                <ComprehensiveExams
                  onEarnXp={(amount, reason) => handleReward(amount)}
                  onBackToRoadmap={() => setActiveTab('units')}
                  teacherAssignments={progress.teacherSettings?.assignments}
                  studentName={progress.studentName}
                />
              )}

              {activeTab === 'grammar-index' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between bg-gradient-to-r from-amber-600 to-indigo-900 text-white p-5 rounded-3xl shadow-sm">
                    <div className="space-y-1">
                      <span className="text-xs font-black uppercase tracking-wider text-amber-200">
                        فهرس وموسوعة القواعد النحوية
                      </span>
                      <h1 className="text-xl sm:text-2xl font-black">
                        دليل قواعد كتاب Super Goal 3 الشامل لجميع الوحدات
                      </h1>
                      <p className="text-xs text-amber-100">
                        اختر أي قاعدة لدراستها بأسلوب مبسط، أمثلة واقعية غزيرة، وشرح متعمق مع النفي والاستفهام.
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab('teacher')}
                      className="px-4 py-2 rounded-xl bg-white text-indigo-950 text-xs font-black hover:bg-amber-100 transition-all cursor-pointer shadow-xs shrink-0"
                    >
                      العودة للمعلم الذكي 👨‍🏫
                    </button>
                  </div>
                  <GrammarMasterIndex
                    onSelectUnit={(unitId) => {
                      setSelectedUnitId(unitId);
                      setActiveTab('teacher');
                    }}
                  />
                </div>
              )}

              {activeTab === 'teacher' && (
                <SmartTeacher
                  units={CURRICULUM_UNITS}
                  selectedUnit={currentUnit}
                  onSelectUnit={(unit) => setSelectedUnitId(unit.id)}
                  onReward={(xp, skill) => handleReward(xp, skill)}
                  soundEnabled={progress.soundEnabled}
                  onGoToGames={() => setActiveTab('sentence-game')}
                />
              )}

              {activeTab === 'sentence-game' && (
                <SentenceBuilderGame
                  games={currentUnit.sentenceGames}
                  unitTitle={currentUnit.title}
                  onSentenceComplete={handleSentenceComplete}
                  soundEnabled={progress.soundEnabled}
                />
              )}

              {activeTab === 'speaking' && (
                <SpeakingPronounceLab
                  challenges={currentUnit.pronunciationDrills}
                  unitTitle={currentUnit.title}
                  grammarFocus={currentUnit.grammarRules[0]?.title || currentUnit.theme}
                  onReward={(xp, skill) => handleReward(xp, skill)}
                  soundEnabled={progress.soundEnabled}
                />
              )}

              {activeTab === 'listening' && (
                <ListeningLab
                  exercises={currentUnit.listeningExercises}
                  unitTitle={currentUnit.title}
                  onReward={(xp, skill) => handleReward(xp, skill)}
                  soundEnabled={progress.soundEnabled}
                />
              )}

              {activeTab === 'reading' && (
                <ReadingSection
                  passage={currentUnit.readingPassage || (currentUnit.readingPassages && currentUnit.readingPassages[0])}
                  passages={currentUnit.readingPassages}
                  vocabulary={currentUnit.vocabulary}
                  unitTitle={currentUnit.title}
                  unitNumber={currentUnit.number}
                  teacherAssignments={progress.teacherSettings?.assignments}
                  onReward={(xp, skill) => handleReward(xp, skill)}
                  soundEnabled={progress.soundEnabled}
                  studentName={progress.studentName}
                />
              )}

              {activeTab === 'writing' && (
                <WritingLab
                  prompts={currentUnit.writingPrompts}
                  unitTitle={currentUnit.title}
                  onReward={(xp, skill) => handleReward(xp, skill)}
                  soundEnabled={progress.soundEnabled}
                />
              )}

              {activeTab === 'quiz' && (
                <UnitMasteryQuiz
                  unitId={currentUnit.id}
                  unitNumber={currentUnit.number}
                  unitTitle={currentUnit.title}
                  questions={currentUnit.unitQuiz}
                  onPassUnit={handlePassUnit}
                  soundEnabled={progress.soundEnabled}
                  onGoToNextUnit={handleGoToNextUnit}
                  hasNextUnit={hasNextUnit}
                  studentName={progress.studentName}
                  minPassingScore={progress.teacherSettings?.minPassingScore || 75}
                  onBackToUnitRoadmap={() => setActiveTab('units')}
                />
              )}

              {activeTab === 'dashboard' && (
                <Dashboard
                  progress={progress}
                  units={CURRICULUM_UNITS}
                  studentsList={studentsList}
                  onSelectUnit={(unitId) => {
                    setSelectedUnitId(unitId);
                    setActiveTab('units');
                  }}
                  soundEnabled={progress.soundEnabled}
                />
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      {/* Role Selection Gatekeeper Modal (Student or Teacher PIN) */}
      <RoleSelectionModal
        isOpen={isRoleModalOpen}
        onSelectRole={handleSelectRole}
        currentName={progress.studentName}
        teacherPin={progress.teacherSettings?.pin || '271617'}
      />

      {/* Teacher Control Modal */}
      <TeacherControlModal
        isOpen={isTeacherModalOpen}
        onClose={() => setIsTeacherModalOpen(false)}
        progress={progress}
        units={CURRICULUM_UNITS}
        onUpdateTeacherSettings={handleUpdateTeacherSettings}
        onUpdateStudentName={handleUpdateStudentName}
        onResetProgress={handleResetProgress}
        onUnlockAllUnits={handleUnlockAllUnits}
        onLockToMasteryProgression={handleLockToMasteryProgression}
      />

      {/* Student Phone & Profile / Share Link Login Modal */}
      <StudentLoginModal
        isOpen={isStudentLoginModalOpen}
        onClose={() => setIsStudentLoginModalOpen(false)}
        currentName={progress.studentName}
        currentPhone={progress.studentPhone}
        onSaveProfile={(name, phone) => {
          setProgress((prev) => ({
            ...prev,
            studentName: name,
            studentPhone: phone,
          }));
        }}
      />

      {/* Gemini AI Natural Voices Settings Modal */}
      <GeminiVoiceModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
      />

      {/* Mobile Fixed Bottom Navigation for Smartphones */}
      <MobileBottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <span className="font-bold text-slate-800 text-sm">
              SuperGoal 3 Interactive English Learning & AI Voice Hub
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
              By Ahmed Radwan
            </span>
          </div>
          <p>
            مصمم خصيصاً لتعلم مهارات اللغة الإنجليزية الأربع (القراءة، الكتابة، الاستماع، التحدث) وفق أحدث المناهج التعليمية.
          </p>
        </div>
      </footer>
    </div>
  );
}
