import React, { useState } from 'react';
import {
  BookOpen,
  Volume2,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Search,
  Zap,
  HelpCircle,
  Flame,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  Check,
  X,
  Languages,
} from 'lucide-react';
import {
  COMPREHENSIVE_GRAMMAR_INDEX,
  ComprehensiveGrammarTopic,
} from '../data/comprehensiveGrammarIndex';
import {
  speakEnglish,
  speakArabic,
  speakBilingualSegments,
  stopSpeaking,
} from '../utils/audioUtils';
import confetti from 'canvas-confetti';

interface GrammarMasterIndexProps {
  onEarnXp?: (amount: number, reason: string) => void;
  initialTopicId?: string;
  onNavigateToUnit?: (unitId: number) => void;
}

export const GrammarMasterIndex: React.FC<GrammarMasterIndexProps> = ({
  onEarnXp,
  initialTopicId,
  onNavigateToUnit,
}) => {
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    initialTopicId || COMPREHENSIVE_GRAMMAR_INDEX[0].id
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSubTab, setActiveSubTab] = useState<
    'simplified' | 'deep' | 'examples' | 'negation' | 'mistakes' | 'quiz'
  >('simplified');
  const [speechSpeed, setSpeechSpeed] = useState<number>(0.85);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Mini quiz state per topic
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<string, boolean>>({});

  const currentTopic =
    COMPREHENSIVE_GRAMMAR_INDEX.find((t) => t.id === selectedTopicId) ||
    COMPREHENSIVE_GRAMMAR_INDEX[0];

  // Audio handlers
  const handlePlayEn = (text: string) => {
    if (isPlayingAudio) {
      stopSpeaking();
      setIsPlayingAudio(false);
      return;
    }
    setIsPlayingAudio(true);
    speakEnglish(text, speechSpeed, () => setIsPlayingAudio(false));
  };

  const handlePlayAr = (text: string) => {
    if (isPlayingAudio) {
      stopSpeaking();
      setIsPlayingAudio(false);
      return;
    }
    setIsPlayingAudio(true);
    speakArabic(text, speechSpeed, () => setIsPlayingAudio(false));
  };

  const handlePlayBilingual = (arText: string, enText: string) => {
    if (isPlayingAudio) {
      stopSpeaking();
      setIsPlayingAudio(false);
      return;
    }
    setIsPlayingAudio(true);
    speakBilingualSegments(
      [
        { text: arText, lang: 'ar' },
        { text: enText, lang: 'en' },
      ],
      speechSpeed,
      () => setIsPlayingAudio(false)
    );
  };

  // Filter topics
  const filteredTopics = COMPREHENSIVE_GRAMMAR_INDEX.filter((t) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      t.title.toLowerCase().includes(q) ||
      t.titleAr.toLowerCase().includes(q) ||
      t.summaryAr.toLowerCase().includes(q) ||
      t.unitTitle.toLowerCase().includes(q)
    );
  });

  const handleSelectQuizOption = (questionId: number, optionIdx: number) => {
    if (quizSubmitted[currentTopic.id]) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleSubmitQuiz = () => {
    setQuizSubmitted((prev) => ({ ...prev, [currentTopic.id]: true }));
    let correctCount = 0;
    currentTopic.practiceQuestions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correct) {
        correctCount++;
      }
    });

    if (correctCount > 0 && onEarnXp) {
      onEarnXp(correctCount * 15, `حل تمارين قاعدة ${currentTopic.titleAr}`);
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
        <div className="relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs font-bold">
            <BookOpen className="w-3.5 h-3.5" />
            <span>فهرس القواعد الشامل - Super Goal 3 (الصف الثالث متوسط)</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                فهرس وموسوعة القواعد النحوية
              </h1>
              <p className="text-xs sm:text-sm text-indigo-200 mt-1 max-w-2xl leading-relaxed">
                اختر أي قاعدة من فهرس وحدات المنهج لدراستها بأسلوب مبسط، مع شرح متعمق،
                أمثلة واقعية متنوعة وكثيرة ناطقة، وتوضيح دقيق للنفي والاستفهام والأخطاء الشائعة.
              </p>
            </div>

            {/* Speed Control Pill */}
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-white/10 shrink-0">
              <span className="text-[11px] text-indigo-200 font-semibold">سرعة الصوت:</span>
              {[
                { val: 0.75, label: 'بطيء هادئ' },
                { val: 0.85, label: 'معتدل' },
                { val: 1.0, label: 'عادي' },
              ].map((s) => (
                <button
                  key={s.val}
                  onClick={() => setSpeechSpeed(s.val)}
                  className={`px-2 py-0.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    speechSpeed === s.val
                      ? 'bg-amber-400 text-indigo-950 shadow-xs'
                      : 'text-indigo-200 hover:text-white'
                  }`}
                >
                  {s.val}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Layout: Index Sidebar + Detailed Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (Desktop) / Top Index (Mobile): The Syllabus Index */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3 sticky top-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                <BookOpen className="w-4 h-4 text-indigo-600" />
                <span>فهرس قواعد الكتاب</span>
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700">
                {COMPREHENSIVE_GRAMMAR_INDEX.length} وحدات
              </span>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث في القواعد أو الوحدات..."
                className="w-full pr-9 pl-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-right"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute left-2.5 top-2.5 text-slate-400 hover:text-slate-600 text-xs"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Topic List */}
            <div className="space-y-2 max-h-[580px] overflow-y-auto scrollbar-thin pr-0.5">
              {filteredTopics.map((topic) => {
                const isSelected = selectedTopicId === topic.id;
                return (
                  <button
                    key={topic.id}
                    onClick={() => {
                      setSelectedTopicId(topic.id);
                      setActiveSubTab('simplified');
                    }}
                    className={`w-full text-right p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col gap-1.5 ${
                      isSelected
                        ? 'bg-indigo-50/90 border-indigo-300 ring-2 ring-indigo-500/20 shadow-xs'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                        {topic.unitTitle.split(':')[0]}
                      </span>
                      <span className="text-[10px] text-amber-600 font-bold bg-amber-50 px-1.5 py-0.5 rounded">
                        {topic.badge}
                      </span>
                    </div>

                    <div className="font-bold text-xs sm:text-sm text-slate-900 leading-snug">
                      {topic.titleAr}
                    </div>

                    <div className="text-[11px] font-mono text-indigo-700 text-left dir-ltr truncate">
                      {topic.title}
                    </div>
                  </button>
                );
              })}

              {filteredTopics.length === 0 && (
                <div className="p-6 text-center text-xs text-slate-400">
                  لا توجد نتائج مطابقة لبحثك "{searchQuery}"
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Detailed Topic Study Workspace */}
        <div className="lg:col-span-8 space-y-6">
          {/* Active Topic Header Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-indigo-600 px-2 py-0.5 bg-indigo-50 rounded-md">
                    {currentTopic.unitTitle}
                  </span>
                  <span className="text-xs font-bold text-amber-600 px-2 py-0.5 bg-amber-50 rounded-md">
                    {currentTopic.badge}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                  {currentTopic.titleAr}
                </h2>
                <p className="text-xs text-slate-500 font-mono dir-ltr text-left">
                  {currentTopic.title}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                <button
                  onClick={() =>
                    handlePlayBilingual(
                      `قاعدة اليوم: ${currentTopic.titleAr}. ملخص القاعدة: ${currentTopic.summaryAr}`,
                      currentTopic.title
                    )
                  }
                  className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                  title="استمع للملخص الصوتي باللغتين العربية والإنجليزية"
                >
                  <Languages className="w-4 h-4 text-amber-300" />
                  <span>{isPlayingAudio ? 'إيقاف الصوت' : 'شرح صوتي هادئ'}</span>
                </button>

                {onNavigateToUnit && (
                  <button
                    onClick={() => onNavigateToUnit(currentTopic.unitId)}
                    className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-all flex items-center gap-1 cursor-pointer"
                    title="الانتقال إلى خريطة هذه الوحدة"
                  >
                    <span>فتح الوحدة</span>
                    <ChevronRight className="w-3.5 h-3.5 rotate-180" />
                  </button>
                )}
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
              💡 <span className="font-bold">خلاصة القاعدة: </span>
              {currentTopic.summaryAr}
            </p>

            {/* Sub-Tabs Navigation (Simplified vs Deep vs Examples vs Negation vs Mistakes vs Quiz) */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-2 scrollbar-thin border-t border-slate-100">
              <button
                onClick={() => setActiveSubTab('simplified')}
                className={`px-4 py-2 rounded-xl text-xs font-black transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  activeSubTab === 'simplified'
                    ? 'bg-amber-400 text-indigo-950 shadow-xs ring-2 ring-amber-300'
                    : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200'
                }`}
              >
                <Lightbulb className="w-4 h-4 text-amber-700" />
                <span>اشرح لي القاعدة بأسلوب مبسط ⭐</span>
              </button>

              <button
                onClick={() => setActiveSubTab('examples')}
                className={`px-4 py-2 rounded-xl text-xs font-black transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  activeSubTab === 'examples'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                <Volume2 className="w-4 h-4 text-indigo-500" />
                <span>أمثلة واقعية متنوعة وكثيرة 💬</span>
              </button>

              <button
                onClick={() => setActiveSubTab('deep')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  activeSubTab === 'deep'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                <Flame className="w-4 h-4 text-indigo-500" />
                <span>الشرح المتعمق والمفصل 🔬</span>
              </button>

              {currentTopic.negationAndQuestions && (
                <button
                  onClick={() => setActiveSubTab('negation')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                    activeSubTab === 'negation'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
                  }`}
                >
                  <HelpCircle className="w-4 h-4 text-indigo-500" />
                  <span>النفي والاستفهام ❓</span>
                </button>
              )}

              <button
                onClick={() => setActiveSubTab('mistakes')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  activeSubTab === 'mistakes'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200'
                }`}
              >
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>أخطاء الاختبارات الشائعة ⚠️</span>
              </button>

              <button
                onClick={() => setActiveSubTab('quiz')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  activeSubTab === 'quiz'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>اختبر فهمك السريع 🎯</span>
              </button>
            </div>
          </div>

          {/* TAB CONTENT 1: SIMPLIFIED EXPLANATION (اشرح لي القاعدة بأسلوب مبسط) */}
          {activeSubTab === 'simplified' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Core Idea Card */}
              <div className="bg-gradient-to-br from-amber-500/10 via-amber-50 to-white rounded-3xl p-6 sm:p-7 border border-amber-200/80 shadow-xs space-y-4">
                <div className="flex items-center gap-2.5 text-amber-950 font-black text-base">
                  <div className="w-8 h-8 rounded-xl bg-amber-400 text-indigo-950 flex items-center justify-center font-bold">
                    <Lightbulb className="w-4 h-4" />
                  </div>
                  <span>الفكرة الجوهرية (بأبسط وأوضح أسلوب ممكن):</span>
                </div>

                <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
                  {currentTopic.simplifiedExplanation.coreIdeaAr}
                </p>

                <div className="p-4 rounded-2xl bg-amber-100/60 border border-amber-300/60 space-y-1">
                  <div className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-amber-700" />
                    <span>لماذا نتعلم هذه القاعدة؟ وما فائدتها في حياتك؟</span>
                  </div>
                  <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">
                    {currentTopic.simplifiedExplanation.whyItMattersAr}
                  </p>
                </div>

                {/* Golden Rule Highlight */}
                <div className="p-4 sm:p-5 rounded-2xl bg-indigo-900 text-white space-y-2 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      <span>القاعدة الذهبية التي لا تنساها أبداً:</span>
                    </span>
                    <button
                      onClick={() =>
                        handlePlayAr(currentTopic.simplifiedExplanation.goldenRuleAr)
                      }
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold transition-all"
                    >
                      استمع للقاعدة
                    </button>
                  </div>
                  <p className="text-sm sm:text-base font-bold text-indigo-50 leading-relaxed">
                    {currentTopic.simplifiedExplanation.goldenRuleAr}
                  </p>
                </div>
              </div>

              {/* Side-by-Side Comparison Pairs */}
              {currentTopic.simplifiedExplanation.comparisonPairs && (
                <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-4">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-sm sm:text-base">
                    <BookOpen className="w-5 h-5 text-indigo-600" />
                    <span>
                      {currentTopic.simplifiedExplanation.comparisonTitleAr ||
                        'مقارنة مباشرة وسريعة لتثبيت الفهم:'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {currentTopic.simplifiedExplanation.comparisonPairs.map(
                      (pair, pIdx) => (
                        <div
                          key={pIdx}
                          className="p-4 rounded-2xl bg-slate-50 hover:bg-indigo-50/40 border border-slate-200 transition-all space-y-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-black text-indigo-900 bg-indigo-100/80 px-2.5 py-1 rounded-lg">
                              {pair.subject}
                            </span>
                            <span className="text-[11px] text-slate-500 font-medium">
                              {pair.rule}
                            </span>
                          </div>

                          <div className="space-y-1">
                            <div className="text-sm sm:text-base font-bold text-indigo-950 font-mono dir-ltr text-left flex items-center justify-between">
                              <span>{pair.exampleEn}</span>
                              <button
                                onClick={() => handlePlayEn(pair.exampleEn)}
                                className="p-1 text-slate-400 hover:text-indigo-600 transition-colors"
                                title="استمع للمثال"
                              >
                                <Volume2 className="w-4 h-4" />
                              </button>
                            </div>
                            <div className="text-xs text-slate-600">{pair.exampleAr}</div>
                          </div>

                          {pair.note && (
                            <div className="text-[11px] text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg font-bold">
                              💡 {pair.note}
                            </div>
                          )}
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB CONTENT 2: REALISTIC EXAMPLES (أمثلة واقعية متنوعة وكثيرة) */}
          {activeSubTab === 'examples' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="bg-indigo-50/80 rounded-2xl p-4 border border-indigo-200 flex items-start gap-3">
                <Volume2 className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <div className="text-xs text-indigo-950 leading-relaxed">
                  <span className="font-bold">أمثلة واقعية من الحياة اليومية: </span>
                  جميع الجمل مأخوذة ومصممة بدقة لتعكس بيئة الطالب اليومية (المدرسة، المنزل، معالم المملكة، والأنشطة الاجتماعية). اضغط زر الاستماع لسماع النطق الإنجليزي أو الشرح الثنائي الهادئ.
                </div>
              </div>

              {currentTopic.realisticExamples.map((cat, cIdx) => (
                <div
                  key={cIdx}
                  className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
                      <span>{cat.category}</span>
                    </h3>
                    <span className="text-xs font-bold text-slate-500">
                      {cat.items.length} أمثلة واقعية
                    </span>
                  </div>

                  <div className="space-y-3">
                    {cat.items.map((item, iIdx) => (
                      <div
                        key={iIdx}
                        className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 hover:bg-indigo-50/50 border border-slate-200/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1.5 text-right flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600">
                              {item.context}
                            </span>
                            {item.tenseHighlight && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-900">
                                {item.tenseHighlight}
                              </span>
                            )}
                          </div>
                          <div className="text-sm sm:text-base font-bold text-indigo-950 font-mono dir-ltr text-left">
                            {item.en}
                          </div>
                          <div className="text-xs text-slate-600">{item.ar}</div>
                        </div>

                        {/* Audio Buttons */}
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() =>
                              handlePlayBilingual(
                                `المعنى: ${item.ar}. والجملة بالإنجليزية هي:`,
                                item.en
                              )
                            }
                            className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                            title="شرح ثنائي هادئ"
                          >
                            <Languages className="w-3.5 h-3.5 text-amber-600" />
                            <span>ثنائي</span>
                          </button>

                          <button
                            onClick={() => handlePlayEn(item.en)}
                            className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-indigo-400 hover:text-indigo-600 text-slate-700 text-xs font-bold shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer"
                            title="English Only"
                          >
                            <Volume2 className="w-3.5 h-3.5 text-indigo-600" />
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

          {/* TAB CONTENT 3: DEEP BREAKDOWN (الشرح المتعمق والتفصيلي) */}
          {activeSubTab === 'deep' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {currentTopic.deepBreakdown.rules.map((r, rIdx) => (
                <div
                  key={rIdx}
                  className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-xs font-black text-indigo-600 px-2 py-0.5 bg-indigo-50 rounded-md">
                        {r.tag}
                      </span>
                      <h3 className="text-base sm:text-lg font-black text-slate-900 mt-1">
                        {r.titleAr}
                      </h3>
                      <p className="text-xs text-slate-500 font-mono dir-ltr text-left">
                        {r.title}
                      </p>
                    </div>

                    <button
                      onClick={() => handlePlayAr(`${r.titleAr}. ${r.explanationAr}`)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all w-fit cursor-pointer flex items-center gap-1.5"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>قراءة الشرح بصوت هادئ</span>
                    </button>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {r.explanationAr}
                  </p>

                  {/* Formula if present */}
                  {r.formula && (
                    <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-indigo-950 text-white space-y-1 shadow-sm">
                      <div className="text-[11px] text-amber-300 font-bold">
                        صيغة المعادلة النحوية:
                      </div>
                      <div className="font-mono text-xs sm:text-sm font-bold text-amber-200 dir-ltr text-left">
                        {r.formula}
                      </div>
                    </div>
                  )}

                  {/* Bullet details */}
                  {r.details && (
                    <div className="space-y-2 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      {r.details.map((det, dIdx) => (
                        <div
                          key={dIdx}
                          className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 leading-relaxed"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{det}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Examples */}
                  <div className="space-y-2 pt-2">
                    <div className="text-xs font-bold text-slate-500">
                      أمثلة تطبيقية وشواهد:
                    </div>
                    {r.examples.map((ex, exIdx) => (
                      <div
                        key={exIdx}
                        className="p-3.5 rounded-xl bg-indigo-50/40 border border-indigo-100/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="space-y-0.5 text-right">
                          <div className="text-sm font-bold text-indigo-950 font-mono dir-ltr text-left">
                            {ex.en}
                          </div>
                          <div className="text-xs text-slate-600">{ex.ar}</div>
                        </div>
                        {ex.highlight && (
                          <span className="text-[11px] font-bold px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded-md shrink-0">
                            {ex.highlight}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB CONTENT 4: NEGATION & QUESTIONS (النفي والاستفهام) */}
          {activeSubTab === 'negation' && currentTopic.negationAndQuestions && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Negation Card */}
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
                    ✕
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900 text-base sm:text-lg">
                      صيغة النفي (Negative Forms)
                    </h3>
                    <p className="text-xs text-slate-500">
                      كيف تحول الجملة إلى نفي دون الوقوع في الأخطاء
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-950 leading-relaxed font-medium">
                  {currentTopic.negationAndQuestions.negationNotesAr}
                </div>

                <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-1">
                  <div className="text-[11px] text-amber-300 font-bold">معادلة النفي:</div>
                  <div className="font-mono text-xs sm:text-sm font-bold text-amber-200 dir-ltr text-left">
                    {currentTopic.negationAndQuestions.negationFormula}
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  {currentTopic.negationAndQuestions.negationExamples.map((ex, exIdx) => (
                    <div
                      key={exIdx}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="space-y-0.5 text-right flex-1">
                        <div className="text-sm font-bold text-indigo-950 font-mono dir-ltr text-left">
                          {ex.en}
                        </div>
                        <div className="text-xs text-slate-600">{ex.ar}</div>
                      </div>
                      {ex.tip && (
                        <span className="text-[11px] font-bold px-2 py-0.5 bg-rose-100 text-rose-800 rounded-md shrink-0">
                          {ex.tip}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Questions Card */}
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                    ?
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900 text-base sm:text-lg">
                      صيغة الاستفهام والأسئلة (Questions)
                    </h3>
                    <p className="text-xs text-slate-500">
                      تكوين أسئلة نعم/لا والأسئلة بأدوات الاستفهام Wh-
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-xs sm:text-sm text-indigo-950 leading-relaxed font-medium">
                  {currentTopic.negationAndQuestions.questionNotesAr}
                </div>

                <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-1">
                  <div className="text-[11px] text-amber-300 font-bold">معادلة السؤال:</div>
                  <div className="font-mono text-xs sm:text-sm font-bold text-amber-200 dir-ltr text-left">
                    {currentTopic.negationAndQuestions.questionFormula}
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  {currentTopic.negationAndQuestions.questionExamples.map((qEx, qIdx) => (
                    <div
                      key={qIdx}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5"
                    >
                      <div className="text-sm font-bold text-indigo-900 font-mono dir-ltr text-left flex items-center justify-between">
                        <span>Q: {qEx.q}</span>
                        <button
                          onClick={() => handlePlayEn(qEx.q)}
                          className="p-1 text-slate-400 hover:text-indigo-600"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="text-xs font-semibold text-emerald-700 font-mono dir-ltr text-left">
                        A: {qEx.a}
                      </div>
                      <div className="text-xs text-slate-600">{qEx.ar}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT 5: COMMON MISTAKES (أخطاء شائعة في الاختبارات) */}
          {activeSubTab === 'mistakes' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="bg-rose-50 rounded-2xl p-4 border border-rose-200 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="text-xs text-rose-950 leading-relaxed">
                  <span className="font-bold">أخطاء متكررة في اختبارات الفصل الدراسي: </span>
                  هذه الأخطاء يقع فيها 80% من الطلاب دون قصد! انتبه إليها جيداً ولا ترتكبها في الاختبار.
                </div>
              </div>

              <div className="space-y-4">
                {currentTopic.commonMistakes.map((mis, mIdx) => (
                  <div
                    key={mIdx}
                    className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {/* Wrong */}
                      <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-1">
                        <div className="text-xs font-black text-rose-700 flex items-center gap-1.5">
                          <X className="w-4 h-4" />
                          <span>الخطأ الشائع (احذره):</span>
                        </div>
                        <div className="font-mono text-sm sm:text-base font-bold text-rose-900 dir-ltr text-left">
                          {mis.wrong}
                        </div>
                      </div>

                      {/* Correct */}
                      <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-1">
                        <div className="text-xs font-black text-emerald-700 flex items-center gap-1.5">
                          <Check className="w-4 h-4" />
                          <span>الصواب النموذجي:</span>
                        </div>
                        <div className="font-mono text-sm sm:text-base font-bold text-emerald-900 dir-ltr text-left">
                          {mis.correct}
                        </div>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-700 leading-relaxed">
                      💡 <span className="font-bold">السبب النحوي والتفسير: </span>
                      {mis.reasonAr}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB CONTENT 6: PRACTICE DRILLS (اختبر فهمك السريع) */}
          {activeSubTab === 'quiz' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-slate-900">
                      أسئلة تدريبية سريعة على قاعدة {currentTopic.titleAr}
                    </h3>
                    <p className="text-xs text-slate-500">
                      اختر الإجابة الصحيحة واضغط التحقق لحساب درجاتك ومكافأة الـ XP!
                    </p>
                  </div>
                  <span className="text-xs font-black px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg">
                    {currentTopic.practiceQuestions.length} أسئلة
                  </span>
                </div>

                <div className="space-y-5">
                  {currentTopic.practiceQuestions.map((q, qIdx) => {
                    const selected = selectedAnswers[q.id];
                    const isSubmitted = !!quizSubmitted[currentTopic.id];
                    const isCorrect = selected === q.correct;

                    return (
                      <div
                        key={q.id}
                        className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3.5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-xs font-black px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700">
                            سؤال {qIdx + 1}
                          </span>
                          <button
                            onClick={() => handlePlayEn(q.question)}
                            className="text-slate-400 hover:text-indigo-600 transition-colors"
                            title="استمع للسؤال"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="text-sm sm:text-base font-bold text-slate-900 font-mono dir-ltr text-left">
                          {q.question}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, optIdx) => {
                            const isOptSelected = selected === optIdx;
                            let btnStyle =
                              'bg-white border-slate-200 text-slate-800 hover:bg-slate-100';

                            if (isSubmitted) {
                              if (optIdx === q.correct) {
                                btnStyle =
                                  'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold ring-2 ring-emerald-500/20';
                              } else if (isOptSelected && !isCorrect) {
                                btnStyle =
                                  'bg-rose-50 border-rose-400 text-rose-900 font-bold';
                              }
                            } else if (isOptSelected) {
                              btnStyle =
                                'bg-indigo-600 border-indigo-600 text-white font-bold shadow-xs';
                            }

                            return (
                              <button
                                key={optIdx}
                                onClick={() => handleSelectQuizOption(q.id, optIdx)}
                                className={`p-3 rounded-xl border text-xs sm:text-sm font-mono text-left dir-ltr transition-all cursor-pointer ${btnStyle}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>

                        {isSubmitted && (
                          <div
                            className={`p-3 rounded-xl text-xs leading-relaxed ${
                              isCorrect
                                ? 'bg-emerald-100/70 text-emerald-900 font-medium'
                                : 'bg-rose-100/70 text-rose-900 font-medium'
                            }`}
                          >
                            <span className="font-bold">
                              {isCorrect ? '✓ إجابة صحيحة ممتازة! ' : '✕ إجابة غير صحيحة. '}
                            </span>
                            {q.explanationAr}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Submit & Reset Button */}
                <div className="pt-2 flex items-center justify-between gap-3">
                  {!quizSubmitted[currentTopic.id] ? (
                    <button
                      onClick={handleSubmitQuiz}
                      className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-indigo-950 font-black text-sm shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>تحقق من إجاباتي واحسب النقاط (XP)</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setQuizSubmitted((prev) => ({ ...prev, [currentTopic.id]: false }));
                        setSelectedAnswers({});
                      }}
                      className="w-full sm:w-auto px-6 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-all cursor-pointer"
                    >
                      إعادة المحاولة من جديد 🔄
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
