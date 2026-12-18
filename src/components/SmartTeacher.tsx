import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  BookOpen,
  CheckCircle2,
  XCircle,
  Volume2,
  VolumeX,
  ArrowRight,
  ArrowLeft,
  Lightbulb,
  Award,
  HelpCircle,
  Send,
  RefreshCw,
  MessageSquare,
  Trophy,
  AlertTriangle,
  Play,
  RotateCcw,
  Zap,
  Languages,
  Flame,
} from 'lucide-react';
import { UnitData, GrammarRule } from '../types';
import {
  soundEffects,
  speakEnglish,
  speakArabic,
  speakBilingualSegments,
  stopSpeaking,
  playEncouragingVoice,
  getPreferredVoice,
  setPreferredVoice,
  GeminiVoiceId,
} from '../utils/audioUtils';
import confetti from 'canvas-confetti';
import { PresentSimpleMasteryGuide } from './PresentSimpleMasteryGuide';
import { GrammarMasterIndex } from './GrammarMasterIndex';
import { COMPREHENSIVE_GRAMMAR_INDEX } from '../data/comprehensiveGrammarIndex';
import smartTeacherAvatarImg from '../assets/images/smart_teacher_avatar_1793300336520.jpg';

interface DrillItem {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  audioPrompt?: string;
}

interface SmartTeacherProps {
  units: UnitData[];
  selectedUnit: UnitData;
  onSelectUnit: (unit: UnitData) => void;
  onReward: (xp: number, skill?: 'reading' | 'writing' | 'listening' | 'speaking') => void;
  soundEnabled: boolean;
  onGoToGames?: () => void;
  studentName?: string;
}

const DEFAULT_DRILLS: Record<number, DrillItem[]> = {
  1: [
    {
      id: 'u1_d1',
      question: 'Arthur _____ to work by bus every single morning.',
      options: ['go', 'goes', 'going', 'is go'],
      correctAnswer: 1,
      explanation: 'مع الفاعل المفرد (Arthur = He) في زمن المضارع البسيط، والفعل ينتهي بحرف (o)، نضيف (es) فيصبح (goes).',
      audioPrompt: 'Arthur goes to work by bus every single morning.',
    },
    {
      id: 'u1_d2',
      question: "He _____ go to school on Fridays.",
      options: ["doesn't", "don't", "isn't", "aren't"],
      correctAnswer: 0,
      explanation: "مع الفاعل المفرد (He) نستخدم (doesn't) للنفي، ويعود الفعل لأصله المجرد (go).",
      audioPrompt: "He doesn't go to school on Fridays.",
    },
    {
      id: 'u1_d3',
      question: "I _____ go to school on Saturdays.",
      options: ["don't", "doesn't", "not", "am not"],
      correctAnswer: 0,
      explanation: "مع ضمير المتكلم (I) نستخدم (don't) للنفي في زمن المضارع البسيط.",
      audioPrompt: "I don't go to school on Saturdays.",
    },
    {
      id: 'u1_d4',
      question: 'The sun _____ in the east and sets in the west.',
      options: ['rises', 'rise', 'is rising', 'rose'],
      correctAnswer: 0,
      explanation: 'الحقائق العلمية والكونية الثابتة تأتي دائماً في زمن المضارع البسيط. والفاعل (The sun) مفرد فيأخذ الفعل (rises).',
      audioPrompt: 'The sun rises in the east and sets in the west.',
    },
    {
      id: 'u1_d5',
      question: 'My brother _____ his car every Friday afternoon.',
      options: ['wash', 'washes', 'washs', 'washing'],
      correctAnswer: 1,
      explanation: 'الأفعال المنتهية بـ (sh, ch, ss, x, o) نضيف لها (es) مع الفاعل المفرد: wash -> washes.',
      audioPrompt: 'My brother washes his car every Friday afternoon.',
    },
    {
      id: 'u1_d6',
      question: '_____ you usually study English in the evening?',
      options: ['Do', 'Does', 'Are', 'Is'],
      correctAnswer: 0,
      explanation: 'في صيغة الاستفهام مع الضمير (you) نستخدم الفعل المساعد (Do) في بداية السؤال.',
      audioPrompt: 'Do you usually study English in the evening?',
    },
    {
      id: 'u1_d7',
      question: 'Does he _____ tennis on weekends?',
      options: ['play', 'plays', 'playing', 'played'],
      correctAnswer: 0,
      explanation: 'انتبه! بعد الفعل المساعد (Does) في السؤال، يعود الفعل الرئيسي دائماً لمصدره المجرد بدون s (play).',
      audioPrompt: 'Does he play tennis on weekends?',
    },
    {
      id: 'u1_d8',
      question: 'Noura _____ very hard to get full marks in her exams.',
      options: ['studies', 'studys', 'study', 'is study'],
      correctAnswer: 0,
      explanation: 'الفعل (study) ينتهي بحرف (y) مسبوق بحرف ساكن (d)، فنحذف (y) ونضع (ies) مع الفاعل المفرد (studies).',
      audioPrompt: 'Noura studies very hard to get full marks in her exams.',
    },
  ],
  2: [
    {
      id: 'u2_d1',
      question: 'When I was seven years old, I _____ to ride a small bicycle.',
      options: ['use', 'used', 'using', 'am used'],
      correctAnswer: 1,
      explanation: 'نستخدم (used to) للتعبير عن عادة كانت مستمرة في الماضي وتوقفت الآن.',
      audioPrompt: 'When I was seven years old, I used to ride a small bicycle.',
    },
    {
      id: 'u2_d2',
      question: 'The Custodian of the Two Holy Mosques was _____ in Riyadh.',
      options: ['bear', 'born', 'bearing', 'bore'],
      correctAnswer: 1,
      explanation: 'التعبير الصحيح للميلاد في المبني للمجهول هو (was born / were born).',
      audioPrompt: 'He was born in Riyadh.',
    },
    {
      id: 'u2_d3',
      question: 'Did you _____ to live in Tabuk before coming to Jeddah?',
      options: ['use', 'used', 'uses', 'using'],
      correctAnswer: 0,
      explanation: 'في السؤال بـ (Did) يعود الفعل إلى أصله المجرد (use to) بدون إضافة حرف d.',
      audioPrompt: 'Did you use to live in Tabuk before coming to Jeddah?',
    },
    {
      id: 'u2_d4',
      question: 'Ahmed _____ the national athletics competition last year.',
      options: ['win', 'won', 'is winning', 'wins'],
      correctAnswer: 1,
      explanation: 'وجود كلمة (last year) تدل على زمن الماضي البسيط، والتصريف الثاني للفعل win هو won.',
      audioPrompt: 'Ahmed won the national athletics competition last year.',
    },
  ],
  3: [
    {
      id: 'u3_d1',
      question: 'We are _____ to travel to Abha for summer vacation tomorrow.',
      options: ['go', 'going', 'went', 'gone'],
      correctAnswer: 1,
      explanation: 'صيغة المستقبل للتخطيط المسبق هي (be + going to + base verb).',
      audioPrompt: 'We are going to travel to Abha for summer vacation tomorrow.',
    },
    {
      id: 'u3_d2',
      question: 'What time is the international flight _____ tonight?',
      options: ['departing', 'depart', 'departed', 'departs'],
      correctAnswer: 0,
      explanation: 'يُستخدم المضارع المستمر (is departing) للتعبير عن المواعيد والترتيبات المستقبلية المؤكدة.',
      audioPrompt: 'What time is the international flight departing tonight?',
    },
    {
      id: 'u3_d3',
      question: 'When he _____ at the airport, I will call him immediately.',
      options: ['arrive', 'arrives', 'will arrive', 'arrived'],
      correctAnswer: 1,
      explanation: 'في جمل الوقت (Time Clauses with When)، نستخدم المضارع البسيط (arrives) مع الفاعل المفرد وليس will.',
      audioPrompt: 'When he arrives at the airport, I will call him immediately.',
    },
    {
      id: 'u3_d4',
      question: 'Are they going to visit the National Museum? - Yes, they _____.',
      options: ['are', 'do', 'will', 'visit'],
      correctAnswer: 0,
      explanation: 'في الإجابة القصيرة على سؤال يبدأ بـ (Are they)، تكون الإجابة: Yes, they are.',
      audioPrompt: 'Are they going to visit the National Museum? - Yes, they are.',
    },
  ],
  4: [
    {
      id: 'u4_d1',
      question: 'To bake the cake, we need _____ butter and two eggs.',
      options: ['a few', 'some', 'many', 'a'],
      correctAnswer: 1,
      explanation: 'كلمة (butter) اسم غير معدود، لذا نستخدم معها (some) في الجمل المثبتة.',
      audioPrompt: 'To bake the cake, we need some butter and two eggs.',
    },
    {
      id: 'u4_d2',
      question: 'There isn\'t _____ cheese left in the grocery basket.',
      options: ['some', 'any', 'many', 'few'],
      correctAnswer: 1,
      explanation: 'في الجمل المنفية (isn\'t) نستخدم (any) بدلاً من some.',
      audioPrompt: 'There isn\'t any cheese left in the grocery basket.',
    },
    {
      id: 'u4_d3',
      question: 'Could I please have a _____ of fresh milk?',
      options: ['carton', 'slice', 'loaf', 'bunch'],
      correctAnswer: 0,
      explanation: 'حاويات الحليب تُقاس بـ (a carton of milk) مثل كرتون الحليب.',
      audioPrompt: 'Could I please have a carton of fresh milk?',
    },
    {
      id: 'u4_d4',
      question: 'How _____ oranges do you need for the fruit salad?',
      options: ['much', 'many', 'often', 'long'],
      correctAnswer: 1,
      explanation: 'كلمة (oranges) اسم معدود بصيغة الجمع، فنستخدم معها (How many).',
      audioPrompt: 'How many oranges do you need for the fruit salad?',
    },
  ],
  5: [
    {
      id: 'u5_d1',
      question: 'Fadi has lived in Riyadh _____ 2018.',
      options: ['for', 'since', 'in', 'ago'],
      correctAnswer: 1,
      explanation: 'نستخدم (since) عندما نحدد نقطة بداية زمنية محددة (سنة 2018).',
      audioPrompt: 'Fadi has lived in Riyadh since 2018.',
    },
    {
      id: 'u5_d2',
      question: 'The coach has worked with this team _____ three years.',
      options: ['since', 'for', 'during', 'from'],
      correctAnswer: 1,
      explanation: 'نستخدم (for) مع المدة أو الفترة الزمنية الإجمالية (three years).',
      audioPrompt: 'The coach has worked with this team for three years.',
    },
    {
      id: 'u5_d3',
      question: 'How long _____ you had this laptop computer?',
      options: ['did', 'have', 'are', 'were'],
      correctAnswer: 1,
      explanation: 'زمن المضارع التام يُصاغ باستخدام (have / has + past participle).',
      audioPrompt: 'How long have you had this laptop computer?',
    },
    {
      id: 'u5_d4',
      question: 'Layla has _____ Arabic calligraphy since she was a child.',
      options: ['practice', 'practiced', 'practicing', 'practices'],
      correctAnswer: 1,
      explanation: 'بعد فعل (has) في زمن المضارع التام نستخدم التصريف الثالث (practiced).',
      audioPrompt: 'Layla has practiced Arabic calligraphy since she was a child.',
    },
  ],
  6: [
    {
      id: 'u6_d1',
      question: 'The architect _____ designed this museum is world-famous.',
      options: ['which', 'who', 'where', 'when'],
      correctAnswer: 1,
      explanation: 'ضمير الوصل (who) يُستخدم للإشارة إلى الأشخاص والعاقل (The architect).',
      audioPrompt: 'The architect who designed this museum is world-famous.',
    },
    {
      id: 'u6_d2',
      question: 'This is the vibrant city _____ Prince Sultan was born.',
      options: ['who', 'where', 'which', 'whom'],
      correctAnswer: 1,
      explanation: 'ضمير الوصل (where) يُستخدم للإشارة إلى الأماكن والمدن (city).',
      audioPrompt: 'This is the vibrant city where Prince Sultan was born.',
    },
    {
      id: 'u6_d3',
      question: 'Riyadh is _____ than Abha during the hot summer months.',
      options: ['hot', 'hotter', 'more hot', 'hottest'],
      correctAnswer: 1,
      explanation: 'في المقارنة بين شيئين مع الصفات القصيرة، نضاعف الحرف الأخير ونضيف er فتصبح (hotter than).',
      audioPrompt: 'Riyadh is hotter than Abha during the summer months.',
    },
    {
      id: 'u6_d4',
      question: 'Abha\'s weather is not _____ hot as Riyadh\'s.',
      options: ['as', 'so', 'more', 'than'],
      correctAnswer: 0,
      explanation: 'صيغة التشبيه والمقارنة المتساوية أو المنفية تكون (as + adjective + as).',
      audioPrompt: 'Abha weather is not as hot as Riyadh.',
    },
  ],
};

export const SmartTeacher: React.FC<SmartTeacherProps> = ({
  units,
  selectedUnit,
  onSelectUnit,
  onReward,
  soundEnabled,
  onGoToGames,
  studentName,
}) => {
  // Navigation & Workflow state: 0 = 'explanation', 1 = 'exercises', 2 = 'summary', 3 = 'masterclass', 4 = 'grammar-index'
  const [phase, setPhase] = useState<'explanation' | 'exercises' | 'summary' | 'masterclass' | 'grammar-index'>('explanation');
  const [selectedRuleIdx, setSelectedRuleIdx] = useState<number>(0);
  const [explanationStep, setExplanationStep] = useState<number>(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  // Default to calm, measured, slower pace (0.8x)
  const [speechSpeed, setSpeechSpeed] = useState(0.8);
  const [activeVoiceId, setActiveVoiceId] = useState<GeminiVoiceId>(() => getPreferredVoice());

  useEffect(() => {
    const handleVoiceChange = (e: any) => {
      if (e?.detail) {
        setActiveVoiceId(e.detail);
      }
    };
    window.addEventListener('gemini-voice-changed', handleVoiceChange);
    return () => window.removeEventListener('gemini-voice-changed', handleVoiceChange);
  }, []);

  // Practice state
  const drills = DEFAULT_DRILLS[selectedUnit.id] || DEFAULT_DRILLS[1];
  const [currentDrillIdx, setCurrentDrillIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerChecked, setIsAnswerChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [answeredDrillsCount, setAnsweredDrillsCount] = useState(0);

  // AI Interactive Tutor Q&A State
  const [studentQuestion, setStudentQuestion] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiTeacherResponse, setAiTeacherResponse] = useState<any | null>(null);
  const [showAiChat, setShowAiChat] = useState(false);

  // Reset drill state when unit changes
  useEffect(() => {
    setPhase('explanation');
    setSelectedRuleIdx(0);
    setExplanationStep(0);
    setCurrentDrillIdx(0);
    setSelectedOption(null);
    setIsAnswerChecked(false);
    setScore(0);
    setAnsweredDrillsCount(0);
    setAiTeacherResponse(null);
    stopSpeaking();
    setIsPlayingAudio(false);
  }, [selectedUnit.id]);

  const compTopic =
    COMPREHENSIVE_GRAMMAR_INDEX.find((g) => g.unitId === selectedUnit.id) ||
    COMPREHENSIVE_GRAMMAR_INDEX[0];

  const currentRule: GrammarRule =
    selectedUnit.grammarRules[selectedRuleIdx] ||
    selectedUnit.grammarRules[0] || {
      title: 'Grammar Focus',
      titleAr: 'قاعدة الوحدة',
      explanation: 'Study the rules and key structures.',
      explanationAr: 'ادرس القاعدة والأمثلة بعناية.',
      examples: [{ en: 'I study English every day.', ar: 'أنا أدرس الإنجليزية كل يوم.' }],
      keyPatterns: ['Subject + Verb + Object'],
    };

  const currentDrill = drills[currentDrillIdx] || drills[0];

  // Voice narration handler (Calm, unhurried English)
  const handleSpeakEnglish = (text: string) => {
    if (isPlayingAudio) {
      stopSpeaking();
      setIsPlayingAudio(false);
      return;
    }
    setIsPlayingAudio(true);
    speakEnglish(text, speechSpeed, () => {
      setIsPlayingAudio(false);
    }, activeVoiceId);
  };

  // Voice narration handler (Calm, friendly Arabic)
  const handleSpeakArabic = (text: string) => {
    if (isPlayingAudio) {
      stopSpeaking();
      setIsPlayingAudio(false);
      return;
    }
    setIsPlayingAudio(true);
    speakArabic(text, speechSpeed, () => {
      setIsPlayingAudio(false);
    }, activeVoiceId);
  };

  // Bilingual narration handler (Arabic explanation followed calmly by English rule/example)
  const handleSpeakBilingual = (arabicText: string, englishText: string) => {
    if (isPlayingAudio) {
      stopSpeaking();
      setIsPlayingAudio(false);
      return;
    }
    setIsPlayingAudio(true);
    speakBilingualSegments(
      [
        { text: arabicText, lang: 'ar' },
        { text: englishText, lang: 'en' },
      ],
      speechSpeed,
      () => {
        setIsPlayingAudio(false);
      },
      activeVoiceId
    );
  };

  const handleSpeak = handleSpeakEnglish;

  // Step explanation slides
  const explanationSteps = [
    {
      id: 'concept',
      title: '١. اشرح لي القاعدة بأسلوب مبسط ⭐',
      titleEn: 'Concept & Simplified Explanation',
      icon: Lightbulb,
    },
    {
      id: 'formula',
      title: '٢. تركيبة القاعدة وصياغة الجملة',
      titleEn: 'Grammar Formula',
      icon: BookOpen,
    },
    {
      id: 'examples',
      title: '٣. أمثلة واقعية متنوعة وكثيرة 💬',
      titleEn: 'Realistic & Model Examples',
      icon: Volume2,
    },
    {
      id: 'mistakes',
      title: '٤. احذر هذه الأخطاء الشائعة!',
      titleEn: 'Common Mistakes Alert',
      icon: AlertTriangle,
    },
  ];

  // Ask AI Tutor for custom explanation or answer
  const handleAskTeacher = async (customPrompt?: string) => {
    const query = customPrompt || studentQuestion.trim();
    if (!query) return;

    setIsAiLoading(true);
    setShowAiChat(true);

    try {
      const res = await fetch('/api/gemini/tutor-explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          unitNumber: selectedUnit.number,
          unitTitle: selectedUnit.title,
          targetRule: currentRule.title,
          userPrompt: query,
          type: 'ask_question',
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        throw new Error(`API unavailable (${res.status})`);
      }

      const data = await res.json();
      setAiTeacherResponse(data);
      if (soundEnabled) soundEffects.playSuccess();
    } catch (e) {
      console.error(e);
      setAiTeacherResponse({
        answer: 'أحسنت في طرح السؤال! تذكر دائماً أن القاعدة تعتمد على الممارسة والاستماع للأمثلة بشكل متكرر.',
        encouragement: 'واصل محاولاتك وتدرب على التمارين الآن!',
      });
    } finally {
      setIsAiLoading(false);
      setStudentQuestion('');
    }
  };

  // Check Drill Answer
  const handleCheckAnswer = () => {
    if (selectedOption === null || isAnswerChecked) return;

    setIsAnswerChecked(true);
    const isCorrect = selectedOption === currentDrill.correctAnswer;

    if (isCorrect) {
      if (soundEnabled) {
        soundEffects.playSuccess();
        playEncouragingVoice(studentName, 'bilingual');
      }
      confetti({
        particleCount: 25,
        spread: 45,
        origin: { y: 0.65 },
      });
      setScore((s) => s + 1);
      onReward(25, 'reading');
    } else {
      if (soundEnabled) soundEffects.playError();
    }
    setAnsweredDrillsCount((c) => c + 1);
  };

  // Next Drill
  const handleNextDrill = () => {
    stopSpeaking();
    setIsPlayingAudio(false);

    if (currentDrillIdx < drills.length - 1) {
      setCurrentDrillIdx((i) => i + 1);
      setSelectedOption(null);
      setIsAnswerChecked(false);
    } else {
      // Completed all drills
      setPhase('summary');
      if (soundEnabled) soundEffects.playLevelUp();
      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.5 },
      });
      onReward(50, 'reading');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Top Banner: Teacher Persona */}
      <div className="rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-violet-900 text-white p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute left-10 -top-10 w-40 h-40 bg-indigo-500/20 rounded-full blur-xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            {/* Animated Teacher Avatar */}
            <div className="relative shrink-0">
              <img
                src={smartTeacherAvatarImg}
                alt="المعلم الذكي - Smart Teacher"
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover object-top border-2 border-amber-400 shadow-xl"
                referrerPolicy="no-referrer"
              />
              <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-slate-900 flex items-center justify-center text-[10px] text-white font-bold" title="جاهز ومستعد">
                ✓
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/30 border border-indigo-400/30 text-xs font-semibold text-indigo-100 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-300" />
                  المعلم الذكي التفاعلي (Coach Goal)
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-indigo-200">
                  منهج Super Goal 3
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
                الوحدة {selectedUnit.number}: {selectedUnit.title} ({selectedUnit.titleAr})
              </h1>
              <p className="text-xs sm:text-sm text-indigo-200 mt-1 max-w-xl">
                {phase === 'explanation'
                  ? 'يشرح لك المعلم الذكي فكرة الدرس وقواعده بدقة، ثم يقدم لك تمارين تطبيقية لتثبيت الفهم.'
                  : phase === 'exercises'
                  ? 'تمارين تطبيقية مباشرة تفاعلية لقياس استيعابك للقاعدة مع تصحيح فوري وتوجيه شخصي.'
                  : 'أحسنت! أتممت الدرس والتمارين وحصلت على تقييم المعلم الذكي.'}
              </p>
            </div>
          </div>

          {/* Unit Selector Pills */}
          <div className="flex flex-col items-end gap-2 w-full md:w-auto">
            <div className="text-[11px] text-indigo-200 font-semibold flex items-center gap-1">
              <span>اختر الوحدة للشرح:</span>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {units.map((u) => {
                const isSelected = u.id === selectedUnit.id;
                return (
                  <button
                    key={u.id}
                    id={`teacher-select-unit-${u.id}`}
                    onClick={() => onSelectUnit(u)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      isSelected
                        ? 'bg-amber-400 text-indigo-950 shadow-md scale-105'
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    U{u.number}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Phase Indicator Tabs */}
        <div className="mt-6 pt-6 border-t border-indigo-700/50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              id="phase-tab-explanation"
              onClick={() => setPhase('explanation')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                phase === 'explanation'
                  ? 'bg-white text-indigo-900 shadow-sm'
                  : 'bg-indigo-900/50 text-indigo-200 hover:bg-indigo-800'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>١. شرح الدرس (Lesson Explanation)</span>
            </button>

            <button
              id="phase-tab-grammar-index"
              onClick={() => setPhase('grammar-index')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                phase === 'grammar-index'
                  ? 'bg-amber-400 text-indigo-950 shadow-sm ring-2 ring-amber-300'
                  : 'bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30 border border-emerald-400/30'
              }`}
            >
              <BookOpen className="w-4 h-4 text-emerald-400" />
              <span>فهرس قواعد الكتاب 📚 (كل الوحدات)</span>
            </button>

            {selectedUnit.id === 1 && (
              <button
                id="phase-tab-masterclass"
                onClick={() => setPhase('masterclass')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  phase === 'masterclass'
                    ? 'bg-amber-400 text-indigo-950 shadow-sm ring-2 ring-amber-300'
                    : 'bg-amber-400/20 text-amber-300 hover:bg-amber-400/30 border border-amber-400/40'
                }`}
              >
                <Flame className="w-4 h-4 text-amber-400" />
                <span>شرح متعمق للمضارع البسيط ⭐</span>
              </button>
            )}

            <button
              id="phase-tab-exercises"
              onClick={() => setPhase('exercises')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                phase === 'exercises'
                  ? 'bg-amber-400 text-indigo-950 shadow-sm'
                  : 'bg-indigo-900/50 text-indigo-200 hover:bg-indigo-800'
              }`}
            >
              <Zap className="w-4 h-4" />
              <span>٢. التمارين التطبيقية ({drills.length} أسئلة)</span>
            </button>
          </div>

          {/* Voice Selection & Speed Controls Bar */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Active Natural Voice Badge & Quick Switcher */}
            <div className="flex items-center gap-1.5 bg-indigo-950/60 px-3 py-1.5 rounded-xl border border-indigo-700/40 text-xs">
              <span className="text-[11px] text-indigo-300 font-medium">صوت المعلم:</span>
              <button
                type="button"
                id="smart-teacher-voice-toggle-btn"
                onClick={() => {
                  const nextVoice: GeminiVoiceId =
                    activeVoiceId === 'Kore'
                      ? 'Charon'
                      : activeVoiceId === 'Charon'
                      ? 'Puck'
                      : activeVoiceId === 'Puck'
                      ? 'Zephyr'
                      : 'Kore';
                  setPreferredVoice(nextVoice);
                  setActiveVoiceId(nextVoice);
                  soundEffects.playTap();
                }}
                title="انقر للتبديل بين أصوات المعلمين الطبيعية (سارة 👩‍🏫 / رضوان 👨‍🏫 / المدرب ⚡)"
                className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 text-amber-300 border border-amber-400/30 text-[11px] font-bold transition-all cursor-pointer"
              >
                <span>
                  {activeVoiceId === 'Kore'
                    ? '👩‍🏫 المعلمة سارة'
                    : activeVoiceId === 'Charon'
                    ? '👨‍🏫 الأستاذ رضوان'
                    : activeVoiceId === 'Puck'
                    ? '⚡ المدرب الذكي'
                    : activeVoiceId === 'Zephyr'
                    ? '🌿 المرشدة الهادئة'
                    : '🎯 المدرب الفصيح'}
                </span>
                <span className="text-[9px] bg-amber-400 text-indigo-950 px-1 py-0.2 rounded font-black">
                  تبديل الصوت
                </span>
              </button>
            </div>

            {/* Voice Audio Speed Controls (Calm & Clear Speech Pace) */}
            <div className="flex items-center gap-2 bg-indigo-950/60 px-3 py-1.5 rounded-xl border border-indigo-700/40 text-xs">
              <span className="text-[11px] text-indigo-300 font-medium">سرعة الشرح:</span>
              {[
                { val: 0.75, label: '0.75x (هادئ جداً)' },
                { val: 0.85, label: '0.85x (هادئ ومعتدل)' },
                { val: 1.0, label: '1.0x (طبيعي)' },
              ].map((spd) => (
                <button
                  key={spd.val}
                  onClick={() => setSpeechSpeed(spd.val)}
                  title={spd.label}
                  className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    speechSpeed === spd.val
                      ? 'bg-amber-400 text-indigo-950 shadow-xs'
                      : 'text-indigo-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {spd.val}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Render Masterclass directly if selected */}
      {phase === 'masterclass' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <PresentSimpleMasteryGuide
            onEarnXp={(amt, rsn) => onReward(amt, 'reading')}
          />
        </div>
      )}

      {/* Render Full Grammar Master Index if selected */}
      {phase === 'grammar-index' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-indigo-900/60 p-4 rounded-2xl border border-indigo-700/50">
            <div className="text-white text-sm">
              <span className="font-bold flex items-center gap-2 text-amber-300">
                <BookOpen className="w-4 h-4" />
                فهرس وموسوعة قواعد كتاب Super Goal 3 الشاملة
              </span>
              <p className="text-xs text-indigo-200 mt-0.5">
                تصفح قواعد كل وحدة بأسلوب مبسط، أمثلة واقعية غزيرة، وشرح متعمق مع النفي والاستفهام.
              </p>
            </div>
            <button
              onClick={() => setPhase('explanation')}
              className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all cursor-pointer"
            >
              العودة للوحدة الحالية ({selectedUnit.title})
            </button>
          </div>
          <GrammarMasterIndex
            initialTopicId={compTopic?.id}
            onSelectUnit={(unitId) => {
              const targetUnit = units.find((u) => u.id === unitId);
              if (targetUnit) {
                onSelectUnit(targetUnit);
              }
              setPhase('explanation');
            }}
          />
        </div>
      )}

      {/* ========================================================================= */}
      {/* PHASE 1: LESSON EXPLANATION (شرح الدرس) */}
      {/* ========================================================================= */}
      {phase === 'explanation' && (
        <div className="space-y-6">
          {/* Grammar Rule Switcher (if unit has multiple grammar rules) */}
          {selectedUnit.grammarRules.length > 1 && (
            <div className="bg-white rounded-2xl p-3 border border-slate-200 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500 font-bold px-1">
                <span className="flex items-center gap-1.5 text-indigo-900">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>اختر محور القاعدة للشرح والتطبيق:</span>
                </span>
                <span>{selectedUnit.grammarRules.length} محاور في الوحدة</span>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
                {selectedUnit.grammarRules.map((r, rIdx) => (
                  <button
                    key={rIdx}
                    onClick={() => {
                      setSelectedRuleIdx(rIdx);
                      setExplanationStep(0);
                      soundEffects.playTap();
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer text-right flex items-center gap-2 ${
                      selectedRuleIdx === rIdx
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] ${
                        selectedRuleIdx === rIdx
                          ? 'bg-white text-indigo-900 font-black'
                          : 'bg-slate-200 text-slate-600 font-bold'
                      }`}
                    >
                      {rIdx + 1}
                    </span>
                    <span className="truncate max-w-[220px]">{r.titleAr}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {/* Step navigation bar */}
          <div className="bg-white rounded-2xl p-3 border border-slate-200 shadow-xs flex items-center justify-between gap-2 overflow-x-auto">
            {explanationSteps.map((step, idx) => {
              const Icon = step.icon;
              const isActive = explanationStep === idx;
              const isPast = explanationStep > idx;

              return (
                <button
                  key={step.id}
                  id={`explanation-step-${idx}`}
                  onClick={() => setExplanationStep(idx)}
                  className={`flex-1 min-w-[140px] flex items-center gap-2.5 p-2.5 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-indigo-50 border border-indigo-200 text-indigo-900 shadow-xs'
                      : isPast
                      ? 'text-emerald-700 bg-emerald-50/50 hover:bg-emerald-50'
                      : 'text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-lg flex items-center justify-center text-[11px] ${
                      isActive
                        ? 'bg-indigo-600 text-white'
                        : isPast
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {isPast ? '✓' : idx + 1}
                  </div>
                  <div className="text-right truncate">
                    <div>{step.title}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Explanation Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            {/* Step 0: Concept & Simplified Explanation (اشرح لي القاعدة بأسلوب مبسط) */}
            {explanationStep === 0 && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-xs font-black mb-1">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                      <span>شرح القاعدة بأسلوب مبسط ⭐</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-0.5">
                      {currentRule.title} ({currentRule.titleAr})
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() =>
                        handleSpeakBilingual(
                          `القاعدة بأسلوب مبسط: ${compTopic ? compTopic.simplifiedExplanation.goldenRuleAr : currentRule.titleAr}. ${compTopic ? compTopic.simplifiedExplanation.coreIdeaAr : currentRule.explanationAr}`,
                          `${currentRule.title}. ${currentRule.explanation}`
                        )
                      }
                      className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-xs w-fit cursor-pointer"
                      title="استماع للشرح الهادئ باللغتين العربية والإنجليزية"
                    >
                      <Languages className="w-4 h-4 text-amber-300" />
                      <span>{isPlayingAudio ? 'إيقاف النطق' : 'استمع للشرح المبسط (عربي + English)'}</span>
                    </button>

                    <button
                      onClick={() => handleSpeakEnglish(`${currentRule.title}. ${currentRule.explanation}`)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition-colors w-fit cursor-pointer"
                      title="نطق القاعدة باللغة الإنجليزية فقط"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>English Only</span>
                    </button>
                  </div>
                </div>

                {/* Golden Rule Summary */}
                {compTopic?.simplifiedExplanation?.goldenRuleAr && (
                  <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-indigo-500/10 to-purple-500/15 border-2 border-amber-300 shadow-xs space-y-2">
                    <div className="flex items-center gap-2 text-amber-900 font-black text-xs sm:text-sm">
                      <Sparkles className="w-5 h-5 text-amber-600" />
                      <span>القاعدة الذهبية باختصار شديد:</span>
                    </div>
                    <p className="text-base sm:text-lg font-black text-indigo-950 leading-relaxed">
                      {compTopic.simplifiedExplanation.goldenRuleAr}
                    </p>
                  </div>
                )}

                {/* Simplified Core Concept */}
                <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50/50 border border-indigo-100 space-y-3">
                  <div className="flex items-center gap-2 text-indigo-900 font-bold text-sm">
                    <Lightbulb className="w-5 h-5 text-amber-500" />
                    <span>الفكرة الأساسية بلغة مبسطة وسهلة:</span>
                  </div>
                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-medium">
                    {compTopic ? compTopic.simplifiedExplanation.coreIdeaAr : currentRule.explanationAr}
                  </p>
                  {compTopic?.simplifiedExplanation?.whyItMattersAr && (
                    <div className="mt-2 pt-2 border-t border-indigo-100 text-xs text-indigo-900 font-medium">
                      <span className="font-bold">متى نستخدمها ولماذا صُممت؟ </span>
                      <span>{compTopic.simplifiedExplanation.whyItMattersAr}</span>
                    </div>
                  )}
                  <p className="text-xs text-slate-500 italic font-mono dir-ltr text-left mt-2">
                    "{currentRule.explanation}"
                  </p>
                </div>

                {/* Quick Link to Master Index / Deep Dive */}
                <div className="p-4 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-amber-300 font-bold text-xs">
                      <BookOpen className="w-4 h-4" />
                      <span>تريد الشرح المتعمق والمفصل لقواعد هذه الوحدة وكل الوحدات؟</span>
                    </div>
                    <p className="text-xs text-slate-300">
                      تصفح فهرس القواعد الشامل (النفي، الاستفهام، الحالات الخاصة، والتمارين)
                    </p>
                  </div>
                  <button
                    onClick={() => setPhase('grammar-index')}
                    className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-indigo-950 text-xs font-black transition-all shrink-0 cursor-pointer shadow-xs"
                  >
                    تصفح الفهرس والشرح المتعمق 📚
                  </button>
                </div>

                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-slate-900">
                    أهداف التعلم في هذه الوحدة:
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {selectedUnit.reflectionSkills.map((skill, sIdx) => (
                      <div
                        key={sIdx}
                        className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-2.5 text-xs text-slate-700"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{skill}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 1: Formula & Structure */}
            {explanationStep === 1 && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="border-b border-slate-100 pb-4">
                  <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                    التركيب النحوي وصيغة الجملة
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-0.5">
                    كيف نركب الجملة بشكل صحيح؟ (Grammar Formula)
                  </h2>
                </div>

                <div className="space-y-4">
                  {currentRule.keyPatterns.map((pat, pIdx) => (
                    <div
                      key={pIdx}
                      className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 to-indigo-950 text-white space-y-3 shadow-sm"
                    >
                      <div className="flex items-center justify-between text-xs text-indigo-300 font-semibold">
                        <span>الصيغة النحوية #{pIdx + 1}</span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              handleSpeakBilingual(
                                `الصيغة النحوية رقم ${pIdx + 1}: تركيب الجملة هو:`,
                                pat.replace(/\+/g, 'plus').replace(/\//g, 'or')
                              )
                            }
                            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-700/80 hover:bg-indigo-600 text-[11px] text-amber-300 font-medium transition-colors"
                            title="استمع لتركيب القاعدة بنبرة هادئة"
                          >
                            <Languages className="w-3.5 h-3.5" />
                            <span>شرح بالصوت</span>
                          </button>
                          <span className="text-[11px] px-2 py-0.5 rounded bg-white/10 text-amber-300">
                            معادلة الجملة
                          </span>
                        </div>
                      </div>
                      <div className="font-mono text-base sm:text-lg font-bold text-amber-300 dir-ltr text-left tracking-wide">
                        {pat}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="text-xs text-amber-900 leading-relaxed">
                    <span className="font-bold">نصيحة المعلم الذكي: </span>
                    احرص على ترتيب الكلمات بنفس هذا التسلسل بالضبط. في اللغة الإنجليزية، ترتيب الكلمات هو المفتاح الأول لفهم المعنى السليم للجملة!
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Realistic & Model Examples (أمثلة واقعية متنوعة وكثيرة) */}
            {explanationStep === 2 && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-black mb-1">
                      <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>أمثلة واقعية متنوعة وكثيرة 💬</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-0.5">
                      أمثلة من واقع الحياة والمواقف اليومية
                    </h2>
                  </div>
                  <span className="text-xs text-slate-500">
                    استمع لنطق كل مثال وتدرب على التحدث به
                  </span>
                </div>

                {/* Realistic Examples from Comprehensive Index */}
                {compTopic?.realisticExamples && compTopic.realisticExamples.length > 0 && (
                  <div className="space-y-5">
                    {compTopic.realisticExamples.map((catGroup, cIdx) => (
                      <div key={cIdx} className="space-y-3">
                        <div className="flex items-center gap-2 text-xs font-black text-indigo-950 bg-amber-100/70 border border-amber-300 px-3 py-1.5 rounded-xl w-fit">
                          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                          <span>{catGroup.category}</span>
                        </div>

                        <div className="grid grid-cols-1 gap-3">
                          {catGroup.items.map((item, itemIdx) => (
                            <div
                              key={itemIdx}
                              className="p-4 rounded-2xl bg-slate-50 hover:bg-emerald-50/50 border border-slate-200 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                              <div className="space-y-1.5 text-right flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-indigo-100/70 text-indigo-800 font-bold border border-indigo-200">
                                    {item.context}
                                  </span>
                                </div>
                                <div className="text-base sm:text-lg font-bold text-indigo-950 font-mono dir-ltr text-left">
                                  {item.en}
                                </div>
                                <div className="text-xs sm:text-sm text-slate-700 font-medium">{item.ar}</div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  onClick={() =>
                                    handleSpeakBilingual(
                                      `المثال: ${item.ar}. واستمع للغة الإنجليزية:`,
                                      item.en
                                    )
                                  }
                                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-all cursor-pointer"
                                  title="استمع للمثال باللغتين"
                                >
                                  <Languages className="w-4 h-4 text-amber-500" />
                                  <span>ثنائي</span>
                                </button>

                                <button
                                  onClick={() => handleSpeakEnglish(item.en)}
                                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-indigo-400 hover:text-indigo-600 text-slate-700 text-xs font-bold shadow-xs transition-all cursor-pointer"
                                  title="English Only"
                                >
                                  <Volume2 className="w-4 h-4 text-indigo-600" />
                                  <span>English</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Additional Model Examples from Textbook */}
                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <h3 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                    <span>أمثلة إضافية من كتاب Super Goal 3:</span>
                  </h3>
                  <div className="space-y-2.5">
                    {currentRule.examples.map((ex, exIdx) => (
                      <div
                        key={exIdx}
                        className="p-4 rounded-2xl bg-white hover:bg-indigo-50/40 border border-slate-200 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1 text-right flex-1">
                          <div className="text-base font-bold text-indigo-950 font-mono dir-ltr text-left">
                            {ex.en}
                          </div>
                          <div className="text-xs sm:text-sm text-slate-600">{ex.ar}</div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() =>
                              handleSpeakBilingual(
                                `المثال من الكتاب: ${ex.ar}. واستمع للغة الإنجليزية:`,
                                ex.en
                              )
                            }
                            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-all shrink-0 cursor-pointer"
                            title="استمع للمثال باللغتين"
                          >
                            <Languages className="w-4 h-4 text-amber-500" />
                            <span>ثنائي</span>
                          </button>

                          <button
                            onClick={() => handleSpeakEnglish(ex.en)}
                            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-indigo-400 hover:text-indigo-600 text-slate-700 text-xs font-bold shadow-xs transition-all shrink-0 cursor-pointer"
                            title="English Only"
                          >
                            <Volume2 className="w-4 h-4 text-indigo-600" />
                            <span>English</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Common Mistakes Alert */}
            {explanationStep === 3 && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-xs font-bold text-rose-600 uppercase tracking-wider">
                      تجنب هذه الأخطاء المتكررة في الاختبارات
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-0.5">
                      الفرق بين الصواب والخطأ (Do's & Don'ts)
                    </h2>
                  </div>

                  <button
                    onClick={() => {
                      const wrongText =
                        selectedUnit.id === 1
                          ? 'He drinks always coffee in the morning.'
                          : selectedUnit.id === 2
                          ? 'Did you used to play football?'
                          : selectedUnit.id === 3
                          ? 'When he will arrive, I call him.'
                          : selectedUnit.id === 4
                          ? "There isn't some milk in the fridge."
                          : selectedUnit.id === 5
                          ? 'I have lived here for 2018.'
                          : 'Riyadh is more hot than Abha.';

                      const correctText =
                        selectedUnit.id === 1
                          ? 'He always drinks coffee in the morning.'
                          : selectedUnit.id === 2
                          ? 'Did you use to play football?'
                          : selectedUnit.id === 3
                          ? 'When he arrives, I will call him.'
                          : selectedUnit.id === 4
                          ? "There isn't any milk in the fridge."
                          : selectedUnit.id === 5
                          ? 'I have lived here since 2018.'
                          : 'Riyadh is hotter than Abha.';

                      const arReason =
                        selectedUnit.id === 1
                          ? 'احذر من وضع ظرف التكرار بعد الفعل، الصواب وضعه قبله.'
                          : selectedUnit.id === 2
                          ? 'احذر من وضع الفعل بالماضي بعد did، الصواب use to.'
                          : selectedUnit.id === 3
                          ? 'احذر من وضع will داخل جملة when.'
                          : selectedUnit.id === 4
                          ? 'احذر من استخدام some في النفي، الصواب any.'
                          : selectedUnit.id === 5
                          ? 'احذر من استخدام for مع السنوات، الصواب since.'
                          : 'احذر من كتابة more hot، الصواب hotter.';

                      handleSpeakBilingual(
                        `تنبيه من المعلم: ${arReason}. الخطأ الشائع:`,
                        `${wrongText}. And the correct sentence is: ${correctText}`
                      );
                    }}
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-all border border-rose-200 w-fit"
                  >
                    <Languages className="w-4 h-4 text-rose-600" />
                    <span>{isPlayingAudio ? 'إيقاف النطق' : 'استمع لتوضيح الخطأ والصواب ثنائياً'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Wrong column */}
                  <div className="p-5 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-3">
                    <div className="flex items-center gap-2 text-rose-700 font-bold text-sm">
                      <XCircle className="w-5 h-5" />
                      <span>خطأ شائع يقع فيه الطلاب (❌)</span>
                    </div>
                    <div className="p-3 rounded-xl bg-white font-mono text-sm text-rose-900 font-semibold dir-ltr text-left border border-rose-100">
                      {selectedUnit.id === 1
                        ? 'He drinks always coffee in the morning.'
                        : selectedUnit.id === 2
                        ? 'Did you used to play football?'
                        : selectedUnit.id === 3
                        ? 'When he will arrive, I call him.'
                        : selectedUnit.id === 4
                        ? 'There isn\'t some milk in the fridge.'
                        : selectedUnit.id === 5
                        ? 'I have lived here for 2018.'
                        : 'Riyadh is more hot than Abha.'}
                    </div>
                    <p className="text-xs text-rose-800 leading-relaxed">
                      {selectedUnit.id === 1
                        ? 'الخطأ: وضع ظرف التكرار بعد الفعل الرئيسي بدلاً من وضعه قبله.'
                        : selectedUnit.id === 2
                        ? 'الخطأ: كتابة used بالماضي بعد Did. الصحيح كتابة use to مجردة.'
                        : selectedUnit.id === 3
                        ? 'الخطأ: استخدام will داخل جملة when الزمنية. الصحيح مضارع بسيط.'
                        : selectedUnit.id === 4
                        ? 'الخطأ: استخدام some في الجملة المنفية. الصحيح استخدام any.'
                        : selectedUnit.id === 5
                        ? 'الخطأ: استخدام for مع سنة محددة. الصحيح استخدام since 2018.'
                        : 'الخطأ: كتابة more hot مع صفة قصيرة. الصحيح hotter.'}
                    </p>
                  </div>

                  {/* Correct column */}
                  <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3">
                    <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
                      <CheckCircle2 className="w-5 h-5" />
                      <span>الصيغة الصحيحة المعتمدة (✅)</span>
                    </div>
                    <div className="p-3 rounded-xl bg-white font-mono text-sm text-emerald-900 font-semibold dir-ltr text-left border border-emerald-100">
                      {selectedUnit.id === 1
                        ? 'He always drinks coffee in the morning.'
                        : selectedUnit.id === 2
                        ? 'Did you use to play football?'
                        : selectedUnit.id === 3
                        ? 'When he arrives, I will call him.'
                        : selectedUnit.id === 4
                        ? 'There isn\'t any milk in the fridge.'
                        : selectedUnit.id === 5
                        ? 'I have lived here since 2018.'
                        : 'Riyadh is hotter than Abha.'}
                    </div>
                    <p className="text-xs text-emerald-800 leading-relaxed">
                      {selectedUnit.id === 1
                        ? 'الصواب: ظرف التكرار (always) يأتي قبل الفعل الرئيسي (drinks).'
                        : selectedUnit.id === 2
                        ? 'الصواب: بعد Did يرجع الفعل لأصله المجرد (use to).'
                        : selectedUnit.id === 3
                        ? 'الصواب: جملة when تأخذ مضارع بسيط (arrives) ثم will في الجملة الرئيسية.'
                        : selectedUnit.id === 4
                        ? 'الصواب: نستخدم any مع النفي والسؤال.'
                        : selectedUnit.id === 5
                        ? 'الصواب: نستخدم since مع نقطة البداية المحددة مثل السنوات.'
                        : 'الصواب: الصفات ذات المقطع الواحد تأخذ er في المقارنة.'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Step Actions & Transition to Exercises */}
            <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                {explanationStep > 0 && (
                  <button
                    onClick={() => setExplanationStep((s) => s - 1)}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" />
                    <span>الخطوة السابقة</span>
                  </button>
                )}

                {explanationStep < explanationSteps.length - 1 && (
                  <button
                    onClick={() => setExplanationStep((s) => s + 1)}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
                  >
                    <span>الخطوة التالية</span>
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Master CTA: Transition to Exercises & Masterclass */}
              <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
                {selectedUnit.id === 1 && (
                  <button
                    onClick={() => {
                      setPhase('masterclass');
                      if (soundEnabled) soundEffects.playClick();
                    }}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-indigo-900 font-bold text-xs transition-all cursor-pointer"
                  >
                    <Flame className="w-4 h-4 text-amber-500" />
                    <span>عرض الشرح المتعمق للمضارع البسيط</span>
                  </button>
                )}

                <button
                  id="start-teacher-drills-btn"
                  onClick={() => {
                    setPhase('exercises');
                    if (soundEnabled) soundEffects.playClick();
                  }}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black text-sm shadow-md hover:shadow-lg transition-all cursor-pointer group"
                >
                  <span>فهمت الدرس! ابدأ التمارين التطبيقية الآن</span>
                  <Zap className="w-4 h-4 group-hover:scale-110 transition-transform" />
                </button>
              </div>
            </div>
          </div>

          {/* Ask AI Teacher Mini Drawer / Chips */}
          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <MessageSquare className="w-4 h-4 text-indigo-600" />
                <span>اسأل المعلم الذكي أي سؤال إضافي حول هذه القاعدة:</span>
              </div>
              <span className="text-[11px] text-slate-400">مدعوم بـ Gemini AI</span>
            </div>

            {/* Quick suggested chips */}
            <div className="flex flex-wrap gap-2">
              {[
                'اشرح لي القاعدة بأسلوب مبسط جداً',
                'أعطني أمثلة واقعية إضافية من الحياة اليومية',
                'ما أهم فخ يقع فيه الطلاب في الاختبار؟',
              ].map((chip, cIdx) => (
                <button
                  key={cIdx}
                  onClick={() => handleAskTeacher(chip)}
                  disabled={isAiLoading}
                  className="px-3 py-1.5 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 text-xs text-slate-700 hover:text-indigo-700 font-medium transition-colors cursor-pointer"
                >
                  💬 {chip}
                </button>
              ))}
            </div>

            {/* Question Input */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={studentQuestion}
                onChange={(e) => setStudentQuestion(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAskTeacher()}
                placeholder="اكتب سؤالك هنا باللغة العربية أو الإنجليزية..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
              <button
                onClick={() => handleAskTeacher()}
                disabled={isAiLoading || !studentQuestion.trim()}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                {isAiLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>إرسال</span>
                    <Send className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>

            {/* AI Teacher Response Box */}
            {aiTeacherResponse && (
              <div className="p-4 rounded-2xl bg-white border border-indigo-200 shadow-xs space-y-3 animate-in fade-in duration-150">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-900">
                    <span>👨‍🏫 إجابة وتوضيح المعلم الذكي (Bilingual AI Tutor):</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const arText = aiTeacherResponse.arabicSummary || aiTeacherResponse.answer || '';
                        const enText = aiTeacherResponse.englishSummary || (aiTeacherResponse.examples?.[0]?.en) || '';
                        handleSpeakBilingual(arText, enText);
                      }}
                      className="text-xs text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg flex items-center gap-1 font-bold transition-colors"
                      title="استمع للإجابة بهدوء باللغتين العربية والإنجليزية"
                    >
                      <Languages className="w-3.5 h-3.5 text-amber-500" />
                      <span>استمع باللغتين</span>
                    </button>

                    <button
                      onClick={() => handleSpeakEnglish(aiTeacherResponse.englishSummary || aiTeacherResponse.answer || '')}
                      className="text-xs text-slate-600 hover:text-slate-800 bg-slate-100 px-2 py-1 rounded-lg flex items-center gap-1 font-semibold transition-colors"
                      title="استمع بالإنجليزية فقط"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>English</span>
                    </button>
                  </div>
                </div>

                {/* Main answer text */}
                <div className="space-y-2">
                  <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                    {aiTeacherResponse.answer || aiTeacherResponse.simplifiedExplanation}
                  </p>
                  {aiTeacherResponse.englishExplanation && (
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 font-mono dir-ltr text-left">
                      <span className="font-sans font-bold text-[11px] text-indigo-600 block mb-1">English Summary:</span>
                      {aiTeacherResponse.englishExplanation}
                    </div>
                  )}
                </div>

                {aiTeacherResponse.examples && (
                  <div className="space-y-1 pt-1">
                    {aiTeacherResponse.examples.map((ex: any, idx: number) => (
                      <div key={idx} className="text-xs font-mono bg-slate-50 p-2 rounded-lg dir-ltr text-left">
                        • {ex.en} <span className="font-sans text-slate-500 font-normal">({ex.ar})</span>
                      </div>
                    ))}
                  </div>
                )}

                {aiTeacherResponse.proTip && (
                  <div className="text-[11px] text-amber-800 bg-amber-50 p-2.5 rounded-lg font-semibold">
                    💡 نصيحة ذهبية: {aiTeacherResponse.proTip}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* PHASE 2: PRACTICE EXERCISES (تقديم التمارين) */}
      {/* ========================================================================= */}
      {phase === 'exercises' && (
        <div className="space-y-6">
          {/* Progress Bar & Header */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 font-bold text-slate-800">
                <Zap className="w-4 h-4 text-amber-500" />
                <span>
                  تمرين تطبيقي {currentDrillIdx + 1} من أصل {drills.length}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-500">النتيجة الحالية:</span>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-bold">
                  {score} / {answeredDrillsCount} صحيحة
                </span>
              </div>
            </div>

            {/* Visual Bar */}
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-indigo-500 to-amber-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${((currentDrillIdx + 1) / drills.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Drill Question Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            {/* Teacher's Challenge Prompt */}
            <div className="flex items-start gap-4 p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100">
              <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center text-xl shrink-0">
                👨‍🏫
              </div>
              <div className="space-y-1">
                <div className="text-xs font-bold text-indigo-900">المعلم الذكي يوجهك:</div>
                <p className="text-xs text-slate-700">
                  اقرأ الجملة التالية بعناية، واختر الكلمة أو العبارة الصحيحة التي تناسب القاعدة التي درسناها للتو:
                </p>
              </div>
            </div>

            {/* Question sentence */}
            <div className="p-6 rounded-2xl bg-slate-900 text-white space-y-3 text-center sm:text-left">
              <div className="flex items-center justify-between text-xs text-indigo-300">
                <span>Sentence Drill</span>
                {currentDrill.audioPrompt && (
                  <button
                    onClick={() => handleSpeak(currentDrill.audioPrompt || currentDrill.question)}
                    className="flex items-center gap-1 text-xs text-amber-300 hover:text-amber-200 font-semibold"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>استمع للجملة</span>
                  </button>
                )}
              </div>
              <div className="text-lg sm:text-xl font-mono font-bold text-amber-300 dir-ltr tracking-wide">
                {currentDrill.question}
              </div>
            </div>

            {/* Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentDrill.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === currentDrill.correctAnswer;

                let btnStyle = 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800';

                if (isAnswerChecked) {
                  if (isCorrect) {
                    btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-bold';
                  } else if (isSelected && !isCorrect) {
                    btnStyle = 'border-rose-500 bg-rose-50 text-rose-950';
                  } else {
                    btnStyle = 'border-slate-100 bg-slate-50 text-slate-400 opacity-60';
                  }
                } else if (isSelected) {
                  btnStyle = 'border-indigo-600 bg-indigo-50 text-indigo-900 font-bold ring-2 ring-indigo-500/20';
                }

                return (
                  <button
                    key={idx}
                    id={`drill-option-${idx}`}
                    onClick={() => !isAnswerChecked && setSelectedOption(idx)}
                    disabled={isAnswerChecked}
                    className={`p-4 rounded-2xl border text-sm transition-all flex items-center justify-between gap-3 text-left dir-ltr ${btnStyle}`}
                  >
                    <span className="font-mono font-semibold">{opt}</span>
                    {isAnswerChecked && isCorrect && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    )}
                    {isAnswerChecked && isSelected && !isCorrect && (
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Teacher Feedback Bubble after check */}
            {isAnswerChecked && (
              <div
                className={`p-5 rounded-2xl border space-y-2 animate-in fade-in duration-200 ${
                  selectedOption === currentDrill.correctAnswer
                    ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                    : 'bg-amber-50/80 border-amber-200 text-amber-950'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-bold text-sm">
                  <div className="flex items-center gap-2">
                    {selectedOption === currentDrill.correctAnswer ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                        <span>أحسنت يا بطل! إجابة صحيحة وممتازة (+25 XP) 🌟</span>
                      </>
                    ) : (
                      <>
                        <Lightbulb className="w-5 h-5 text-amber-600" />
                        <span>توجيه المعلم الذكي:</span>
                      </>
                    )}
                  </div>

                  <button
                    onClick={() => {
                      const feedbackLead =
                        selectedOption === currentDrill.correctAnswer
                          ? 'إجابة ممتازة وصحيحة.'
                          : 'انتبه للشرح والتوجيه التالي.';
                      handleSpeakBilingual(
                        `${feedbackLead} ${currentDrill.explanation}`,
                        `The correct answer is: ${currentDrill.options[currentDrill.correctAnswer]}`
                      );
                    }}
                    className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold transition-colors cursor-pointer"
                    title="استمع للشرح والتوجيه بهدوء"
                  >
                    <Languages className="w-3.5 h-3.5 text-indigo-600" />
                    <span>استمع للشرح</span>
                  </button>
                </div>
                <p className="text-xs sm:text-sm leading-relaxed">
                  {currentDrill.explanation}
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                onClick={() => setPhase('explanation')}
                className="text-xs text-slate-500 hover:text-indigo-600 font-bold transition-colors"
              >
                ← مراجعة شرح الدرس أولاً
              </button>

              {!isAnswerChecked ? (
                <button
                  id="check-drill-answer-btn"
                  onClick={handleCheckAnswer}
                  disabled={selectedOption === null}
                  className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold shadow-md transition-all cursor-pointer"
                >
                  تحقق من الإجابة
                </button>
              ) : (
                <button
                  id="next-drill-btn"
                  onClick={handleNextDrill}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-bold shadow-md transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span>
                    {currentDrillIdx < drills.length - 1 ? 'التمرين التالي' : 'عرض النتيجة والتقييم'}
                  </span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* PHASE 3: COMPLETION SUMMARY (شهادة وتقييم المعلم) */}
      {/* ========================================================================= */}
      {phase === 'summary' && (
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm text-center space-y-6">
          <div className="w-20 h-20 rounded-3xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto shadow-inner">
            <Trophy className="w-10 h-10" />
          </div>

          <div>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
              شهادة إتقان الدرس والتمارين
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
              تهانينا! أتممت درس الوحدة {selectedUnit.number} بنجاح
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm mt-1 max-w-md mx-auto">
              أكملت شرح الدرس والتمارين التطبيقية الخاصة بـ "{selectedUnit.title}". نتيجتك: {score} من {drills.length} صحيحة!
            </p>
          </div>

          {/* Stats Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-lg mx-auto">
            <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-100">
              <div className="text-2xl font-black text-indigo-900">+{score * 25 + 50}</div>
              <div className="text-[11px] text-indigo-600 font-bold mt-0.5">نقاط XP مكتسبة</div>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100">
              <div className="text-2xl font-black text-emerald-900">
                {Math.round((score / drills.length) * 100)}%
              </div>
              <div className="text-[11px] text-emerald-600 font-bold mt-0.5">دقة الإجابات</div>
            </div>
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100 col-span-2 sm:col-span-1">
              <div className="text-2xl font-black text-amber-900">متقن ⭐</div>
              <div className="text-[11px] text-amber-700 font-bold mt-0.5">تقييم المعلم</div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <button
              onClick={() => {
                setPhase('exercises');
                setCurrentDrillIdx(0);
                setSelectedOption(null);
                setIsAnswerChecked(false);
                setScore(0);
                setAnsweredDrillsCount(0);
              }}
              className="w-full sm:w-auto px-5 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة التمارين</span>
            </button>

            {onGoToGames && (
              <button
                onClick={onGoToGames}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2"
              >
                <span>الانتقال لألعاب المهارات وتركيب الجمل 🎮</span>
              </button>
            )}

            <button
              onClick={() => {
                const nextUnit = units.find((u) => u.id === selectedUnit.id + 1);
                if (nextUnit) {
                  onSelectUnit(nextUnit);
                } else {
                  onSelectUnit(units[0]);
                }
              }}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-500 text-indigo-950 text-xs font-black shadow-md transition-all flex items-center justify-center gap-2"
            >
              <span>الوحدة التالية مع المعلم الذكي</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
