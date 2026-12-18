import React, { useState } from 'react';
import {
  Sparkles,
  BookOpen,
  Volume2,
  CheckCircle2,
  XCircle,
  ArrowRight,
  HelpCircle,
  AlertTriangle,
  MessageSquare,
  Award,
  RefreshCw,
  Lightbulb,
} from 'lucide-react';
import { LANGUAGE_FUNCTIONS_TOPICS } from '../data/languageFunctionsData';
import { LanguageFunctionTopic } from '../types';
import { audioSynthesizer, speakEnglish } from '../utils/audioUtils';

interface LanguageFunctionsLabProps {
  onEarnXp?: (amount: number, reason: string) => void;
  onBackToRoadmap?: () => void;
}

export const LanguageFunctionsLab: React.FC<LanguageFunctionsLabProps> = ({
  onEarnXp,
  onBackToRoadmap,
}) => {
  const [selectedTopicId, setSelectedTopicId] = useState<string>(LANGUAGE_FUNCTIONS_TOPICS[0].id);
  const [activeTab, setActiveTab] = useState<'learn' | 'dialogue' | 'practice'>('learn');
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [submittedQuestions, setSubmittedQuestions] = useState<Record<string, boolean>>({});
  const [practiceCompleted, setPracticeCompleted] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);

  const currentTopic: LanguageFunctionTopic =
    LANGUAGE_FUNCTIONS_TOPICS.find((t) => t.id === selectedTopicId) || LANGUAGE_FUNCTIONS_TOPICS[0];

  const handleSelectTopic = (topicId: string) => {
    setSelectedTopicId(topicId);
    setUserAnswers({});
    setSubmittedQuestions({});
    setPracticeCompleted(false);
    setScore(0);
  };

  const handleSpeak = (text: string) => {
    speakEnglish(text);
  };

  const handleSelectAnswer = (questionId: string, optionIndex: number) => {
    if (submittedQuestions[questionId]) return;
    setUserAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmitQuestion = (questionId: string, correctIdx: number) => {
    const selected = userAnswers[questionId];
    if (selected === undefined) return;

    setSubmittedQuestions((prev) => ({ ...prev, [questionId]: true }));
    const isCorrect = selected === correctIdx;

    if (isCorrect) {
      audioSynthesizer.playCorrect();
      setScore((prev) => prev + 1);
      if (onEarnXp) onEarnXp(15, `حل تمرين لغوي: ${currentTopic.titleAr}`);
    } else {
      audioSynthesizer.playIncorrect();
    }

    // Check if all questions in this topic are answered
    const totalQ = currentTopic.practiceQuestions.length;
    const answeredCount = Object.keys(submittedQuestions).length + 1;
    if (answeredCount >= totalQ) {
      setPracticeCompleted(true);
      audioSynthesizer.playSuccess();
    }
  };

  const handleResetPractice = () => {
    setUserAnswers({});
    setSubmittedQuestions({});
    setPracticeCompleted(false);
    setScore(0);
  };

  return (
    <div id="language-functions-lab" className="max-w-6xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 text-white rounded-2xl p-6 sm:p-8 shadow-xl mb-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold tracking-wide uppercase">
                منهج Super Goal 3 • مهارات التواصل والأساليب
              </span>
              <span className="px-2.5 py-0.5 bg-amber-400 text-amber-950 font-bold rounded-full text-xs flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                تدريب تفاعلي
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              معمل الأساليب والقواعد التواصلية
            </h1>
            <p className="text-emerald-100 text-sm sm:text-base mt-1 max-w-2xl leading-relaxed">
              تدرب على المقارنة والتفضيل، أسلوب الطلب المهذب (May I / Could you)، صيغ التعجب والاندهاش (What a / How)، وتكوين الأسئلة بجميع أدواتها.
            </p>
          </div>

          {onBackToRoadmap && (
            <button
              id="back-to-roadmap-btn"
              onClick={onBackToRoadmap}
              className="px-4 py-2.5 bg-white/15 hover:bg-white/25 border border-white/20 text-white rounded-xl text-sm font-medium transition flex items-center gap-2 self-start md:self-auto"
            >
              العودة للخريطة الدراسية
              <ArrowRight className="w-4 h-4 rotate-180" />
            </button>
          )}
        </div>

        {/* Topic Badges Selector */}
        <div className="mt-6 flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {LANGUAGE_FUNCTIONS_TOPICS.map((topic) => {
            const isSelected = topic.id === selectedTopicId;
            return (
              <button
                key={topic.id}
                id={`topic-btn-${topic.id}`}
                onClick={() => handleSelectTopic(topic.id)}
                className={`whitespace-nowrap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 flex items-center gap-2 shadow-sm ${
                  isSelected
                    ? 'bg-white text-emerald-900 shadow-md scale-102 ring-2 ring-white/50'
                    : 'bg-white/15 hover:bg-white/25 text-white/90 border border-white/10'
                }`}
              >
                <span>{topic.badge}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left / Navigation Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              قائمة أساليب المنهج المقررة
            </h3>
            <div className="space-y-2">
              {LANGUAGE_FUNCTIONS_TOPICS.map((topic, idx) => {
                const isSelected = topic.id === selectedTopicId;
                return (
                  <button
                    key={topic.id}
                    id={`sidebar-topic-${topic.id}`}
                    onClick={() => handleSelectTopic(topic.id)}
                    className={`w-full text-right p-3 rounded-xl transition flex items-center justify-between border ${
                      isSelected
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-bold shadow-sm'
                        : 'bg-slate-50/70 border-slate-200/60 hover:bg-slate-100/70 text-slate-700'
                    }`}
                  >
                    <div className="text-right">
                      <div className="text-xs text-emerald-600 font-semibold mb-0.5">
                        الدرس {idx + 1} • {topic.category}
                      </div>
                      <div className="text-sm font-bold text-slate-800 line-clamp-1">
                        {topic.titleAr}
                      </div>
                      <div className="text-xs text-slate-500 font-mono line-clamp-1">
                        {topic.title}
                      </div>
                    </div>
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                        isSelected
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {idx + 1}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Study Tip Card */}
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-4 text-right text-amber-950">
            <div className="flex items-center gap-2 text-amber-800 font-bold text-sm mb-1.5">
              <Lightbulb className="w-4 h-4 text-amber-600" />
              نصيحة ذهبية للمذاكرة
            </div>
            <p className="text-xs text-amber-900/90 leading-relaxed">
              استمع للجمل بصوت ناطق اللغة الإنجليزية الطبيعي بالضغط على أيقونة السماعة، ثم ردد بصوت مسموع لترسيخ نبرة الصوت اللائقة بكل أسلوب (نبرة الاستئذان الهادئة، أو نبرة التعجب الحماسية).
            </p>
          </div>
        </div>

        {/* Right / Detail & Practice View */}
        <div className="lg:col-span-8 space-y-6">
          {/* Sub-tabs */}
          <div className="flex items-center justify-between bg-white rounded-2xl p-2 border border-slate-200 shadow-sm">
            <div className="flex gap-1.5 w-full">
              <button
                id="tab-learn"
                onClick={() => setActiveTab('learn')}
                className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
                  activeTab === 'learn'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                شرح القاعدة والأمثلة
              </button>
              <button
                id="tab-dialogue"
                onClick={() => setActiveTab('dialogue')}
                className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
                  activeTab === 'dialogue'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                مواقف ومحادثات حية
              </button>
              <button
                id="tab-practice"
                onClick={() => setActiveTab('practice')}
                className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
                  activeTab === 'practice'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <HelpCircle className="w-4 h-4" />
                تمارين تفاعلية ({currentTopic.practiceQuestions.length})
              </button>
            </div>
          </div>

          {/* TAB 1: LEARN */}
          {activeTab === 'learn' && (
            <div className="space-y-6">
              {/* Topic Header Card */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 mb-4">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-800">
                      {currentTopic.titleAr}
                    </h2>
                    <p className="text-sm font-medium text-emerald-700 font-mono mt-0.5">
                      {currentTopic.title}
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold">
                    {currentTopic.badge}
                  </span>
                </div>

                <p className="text-slate-700 text-sm sm:text-base leading-relaxed mb-5">
                  {currentTopic.descriptionAr}
                </p>

                {/* Formula Highlight Box */}
                <div className="bg-slate-900 text-emerald-300 rounded-xl p-4 font-mono text-xs sm:text-sm shadow-inner border border-slate-800">
                  <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    المعادلة والصيغة النحوية (Grammar Formula):
                  </div>
                  <div className="overflow-x-auto whitespace-pre-wrap py-1 text-slate-100 font-semibold">
                    {currentTopic.formula}
                  </div>
                </div>
              </div>

              {/* Examples Showcase */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-emerald-600" />
                  أمثلة نموذجية من واقع المنهج مع النطق
                </h3>
                <div className="space-y-3">
                  {currentTopic.examples.map((eg, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-emerald-300 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                    >
                      <div className="flex-1 text-right">
                        <div className="flex items-center gap-2">
                          <button
                            id={`speak-eg-${idx}`}
                            onClick={() => handleSpeak(eg.en)}
                            className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700 hover:bg-emerald-200 transition shrink-0"
                            title="استمع للنطق"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                          <span className="font-bold text-slate-800 text-sm sm:text-base tracking-wide font-sans text-left">
                            {eg.en}
                          </span>
                        </div>
                        <div className="text-xs sm:text-sm text-slate-600 mt-1 mr-8">
                          {eg.ar}
                        </div>
                        {eg.note && (
                          <div className="text-xs text-emerald-700 font-medium mt-1 mr-8 bg-emerald-50 px-2 py-0.5 rounded inline-block border border-emerald-200/50">
                            ملاحظة: {eg.note}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Common Mistakes Warning */}
              {currentTopic.commonMistakes && currentTopic.commonMistakes.length > 0 && (
                <div className="bg-white rounded-2xl border border-rose-200 p-6 shadow-sm">
                  <h3 className="text-base font-bold text-rose-900 mb-3 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-rose-600" />
                    أخطاء شائعة يجب تجنبها في الاختبار
                  </h3>
                  <div className="space-y-3">
                    {currentTopic.commonMistakes.map((mistake, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-rose-50/50 border border-rose-100 text-xs sm:text-sm text-right space-y-1.5"
                      >
                        <div className="flex items-center gap-2 text-rose-700 font-semibold">
                          <XCircle className="w-4 h-4 shrink-0 text-rose-600" />
                          <span className="line-through">{mistake.wrong}</span>
                          <span className="text-xs px-1.5 py-0.5 bg-rose-200 text-rose-800 rounded">
                            خطأ
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-emerald-700 font-bold">
                          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                          <span>{mistake.correct}</span>
                          <span className="text-xs px-1.5 py-0.5 bg-emerald-200 text-emerald-800 rounded">
                            صواب
                          </span>
                        </div>
                        <p className="text-slate-600 text-xs mt-1 mr-6 leading-relaxed">
                          {mistake.explanationAr}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: DIALOGUES */}
          {activeTab === 'dialogue' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
              <div>
                <h3 className="text-lg font-bold text-slate-800 mb-1 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-emerald-600" />
                  محادثات تفاعلية من واقع الحياة اليومية
                </h3>
                <p className="text-xs sm:text-sm text-slate-500">
                  شاهد كيف يُوظف هذا الأسلوب في مواقف طبيعية حقيقية بين المتحدثين.
                </p>
              </div>

              <div className="space-y-4">
                {currentTopic.dialogues.map((dlg, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-gradient-to-br from-slate-50 to-emerald-50/30 border border-slate-200 space-y-3"
                  >
                    {/* Speaker A */}
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                        {dlg.speakerA[0]}
                      </div>
                      <div className="flex-1 bg-white p-3.5 rounded-xl rounded-tl-none border border-slate-200 shadow-xs">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-bold text-emerald-800">
                            {dlg.speakerA}
                          </span>
                          <button
                            id={`dlg-speak-a-${idx}`}
                            onClick={() => handleSpeak(dlg.textA)}
                            className="text-slate-400 hover:text-emerald-600 p-1"
                            title="نطق"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-sm font-semibold text-slate-800 font-sans">
                          {dlg.textA}
                        </p>
                      </div>
                    </div>

                    {/* Speaker B */}
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-cyan-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                        {dlg.speakerB[0]}
                      </div>
                      <div className="flex-1 bg-white p-3.5 rounded-xl rounded-tl-none border border-slate-200 shadow-xs">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-bold text-cyan-800">
                            {dlg.speakerB}
                          </span>
                          <button
                            id={`dlg-speak-b-${idx}`}
                            onClick={() => handleSpeak(dlg.textB)}
                            className="text-slate-400 hover:text-cyan-600 p-1"
                            title="نطق"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-sm font-semibold text-slate-800 font-sans">
                          {dlg.textB}
                        </p>
                      </div>
                    </div>

                    <div className="text-xs text-slate-500 bg-white/70 p-2.5 rounded-lg border border-slate-100 text-right leading-relaxed">
                      💡 <strong>الترجمة والمعنى:</strong> {dlg.translationAr}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: PRACTICE */}
          {activeTab === 'practice' && (
            <div className="space-y-6">
              {/* Practice Stats Bar */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-emerald-100 text-emerald-800 rounded-xl font-bold text-sm">
                    {score} / {currentTopic.practiceQuestions.length}
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 font-bold uppercase">الدرجة الحالية</div>
                    <div className="text-sm font-bold text-slate-800">
                      {practiceCompleted ? 'تم إنهاء التدريب بنجاح!' : 'أجب عن الأسئلة وتحقق من فهمك'}
                    </div>
                  </div>
                </div>

                <button
                  id="reset-practice-btn"
                  onClick={handleResetPractice}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-emerald-700 bg-slate-100 hover:bg-emerald-50 rounded-lg transition flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  إعادة الاختبار
                </button>
              </div>

              {/* Questions List */}
              <div className="space-y-4">
                {currentTopic.practiceQuestions.map((q, qIndex) => {
                  const isSubmitted = !!submittedQuestions[q.id];
                  const selectedOpt = userAnswers[q.id];
                  const isCorrect = selectedOpt === q.correctAnswer;

                  return (
                    <div
                      key={q.id}
                      className={`p-5 rounded-2xl border transition-all duration-200 bg-white shadow-sm ${
                        isSubmitted
                          ? isCorrect
                            ? 'border-emerald-300 ring-2 ring-emerald-100'
                            : 'border-rose-300 ring-2 ring-rose-100'
                          : 'border-slate-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-2">
                          <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center">
                            {qIndex + 1}
                          </span>
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            سؤال تطبيقي
                          </span>
                        </div>
                        {isSubmitted && (
                          <div className="flex items-center gap-1.5">
                            {isCorrect ? (
                              <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                إجابة صحيحة (+15 XP)
                              </span>
                            ) : (
                              <span className="text-xs font-bold text-rose-700 bg-rose-100 px-2.5 py-1 rounded-full flex items-center gap-1">
                                <XCircle className="w-3.5 h-3.5" />
                                إجابة غير دقيقة
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="mb-3">
                        <p className="text-sm sm:text-base font-bold text-slate-800 font-sans leading-snug">
                          {q.prompt}
                        </p>
                        {q.promptAr && (
                          <p className="text-xs text-slate-500 mt-1 text-right">
                            {q.promptAr}
                          </p>
                        )}
                      </div>

                      {/* Options */}
                      <div className="space-y-2 mt-4">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = selectedOpt === optIdx;
                          let optionClasses =
                            'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700';

                          if (isSubmitted) {
                            if (optIdx === q.correctAnswer) {
                              optionClasses =
                                'border-emerald-400 bg-emerald-50 text-emerald-950 font-bold';
                            } else if (isSelected) {
                              optionClasses =
                                'border-rose-300 bg-rose-50 text-rose-900 font-medium';
                            } else {
                              optionClasses = 'border-slate-100 bg-slate-50/50 text-slate-400 opacity-60';
                            }
                          } else if (isSelected) {
                            optionClasses =
                              'border-emerald-500 bg-emerald-50/80 text-emerald-900 font-bold shadow-xs';
                          }

                          return (
                            <button
                              key={optIdx}
                              id={`q-${q.id}-opt-${optIdx}`}
                              disabled={isSubmitted}
                              onClick={() => handleSelectAnswer(q.id, optIdx)}
                              className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm transition flex items-center justify-between ${optionClasses}`}
                            >
                              <div className="flex items-center gap-3">
                                <span className="w-6 h-6 rounded-full border border-current flex items-center justify-center text-xs font-bold shrink-0">
                                  {String.fromCharCode(65 + optIdx)}
                                </span>
                                <span className="font-sans">{opt}</span>
                              </div>
                              {isSubmitted && optIdx === q.correctAnswer && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Submit / Check button */}
                      {!isSubmitted && (
                        <div className="mt-4 flex justify-end">
                          <button
                            id={`submit-q-${q.id}`}
                            disabled={selectedOpt === undefined}
                            onClick={() => handleSubmitQuestion(q.id, q.correctAnswer)}
                            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs sm:text-sm font-bold shadow-sm transition"
                          >
                            تأكيد الإجابة
                          </button>
                        </div>
                      )}

                      {/* Explanation */}
                      {isSubmitted && (
                        <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 text-right leading-relaxed">
                          💡 <strong>تفسير الإجابة:</strong> {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Completion Banner */}
              {practiceCompleted && (
                <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-6 rounded-2xl shadow-lg text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-white/20 mx-auto flex items-center justify-center">
                    <Award className="w-6 h-6 text-amber-300" />
                  </div>
                  <h4 className="text-xl font-extrabold">
                    أحسنت! أتممت تدريب: {currentTopic.titleAr}
                  </h4>
                  <p className="text-emerald-100 text-sm max-w-md mx-auto">
                    لقد حصلت على {score} من {currentTopic.practiceQuestions.length}. واصل التدريب على بقية الأساليب أو اختبر نفسك في الامتحانات الكاملة.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
