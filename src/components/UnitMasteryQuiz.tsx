import React, { useState, useEffect } from 'react';
import {
  Trophy,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  ArrowRight,
  HelpCircle,
  Volume2,
  Lock,
  Unlock,
  Shuffle,
  Award,
} from 'lucide-react';
import { QuizQuestion } from '../types';
import { soundEffects, speakEnglish, playEncouragingVoice } from '../utils/audioUtils';
import confetti from 'canvas-confetti';

interface UnitMasteryQuizProps {
  unitId: number;
  unitNumber: number;
  unitTitle: string;
  questions: QuizQuestion[];
  onPassUnit: (unitId: number, scorePercent: number, xp: number) => void;
  soundEnabled: boolean;
  onGoToNextUnit: () => void;
  hasNextUnit: boolean;
  studentName?: string;
  minPassingScore?: number;
  onBackToUnitRoadmap?: () => void;
}

// Shuffles and randomly selects questions and randomizes option orders
function prepareRandomQuiz(pool: QuizQuestion[], count: number = 6): QuizQuestion[] {
  if (!pool || pool.length === 0) return [];
  const shuffledPool = [...pool].sort(() => Math.random() - 0.5);
  const selected = shuffledPool.slice(0, Math.min(count, shuffledPool.length));

  return selected.map((q) => {
    const originalOptions = q.options.map((opt, idx) => ({
      text: opt,
      isCorrect: idx === q.correctAnswer,
    }));
    const shuffledOptions = [...originalOptions].sort(() => Math.random() - 0.5);
    const newCorrectIndex = shuffledOptions.findIndex((o) => o.isCorrect);

    return {
      ...q,
      options: shuffledOptions.map((o) => o.text),
      correctAnswer: newCorrectIndex,
    };
  });
}

export const UnitMasteryQuiz: React.FC<UnitMasteryQuizProps> = ({
  unitId,
  unitNumber,
  unitTitle,
  questions,
  onPassUnit,
  soundEnabled,
  onGoToNextUnit,
  hasNextUnit,
  studentName,
  minPassingScore = 75,
  onBackToUnitRoadmap,
}) => {
  const [activeQuestions, setActiveQuestions] = useState<QuizQuestion[]>(() =>
    prepareRandomQuiz(questions, 6)
  );
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [isFinished, setIsFinished] = useState(false);
  const [scorePercent, setScorePercent] = useState(0);
  const [attemptCount, setAttemptCount] = useState(1);

  // When unitId or base questions change, reinitialize randomized set
  useEffect(() => {
    setActiveQuestions(prepareRandomQuiz(questions, 6));
    setSelectedAnswers({});
    setIsFinished(false);
    setScorePercent(0);
  }, [unitId, questions]);

  const handleSelect = (questionId: string, optIdx: number) => {
    if (isFinished) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optIdx }));
  };

  const handleFinish = () => {
    if (isFinished || activeQuestions.length === 0) return;

    let correct = 0;
    activeQuestions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        correct++;
      }
    });

    const percent = Math.round((correct / activeQuestions.length) * 100);
    setScorePercent(percent);
    setIsFinished(true);

    if (percent >= minPassingScore) {
      if (soundEnabled) {
        soundEffects.playLevelUp();
        // Female encouraging voice calling student by name!
        playEncouragingVoice(studentName, 'bilingual');
      }
      confetti({
        particleCount: 80,
        spread: 90,
        origin: { y: 0.5 },
      });
      onPassUnit(unitId, percent, 100);
    } else {
      if (soundEnabled) soundEffects.playError();
    }
  };

  const handleRetake = () => {
    // Generate a fresh random batch with new question draw and shuffled options!
    const newBatch = prepareRandomQuiz(questions, 6);
    setActiveQuestions(newBatch);
    setSelectedAnswers({});
    setIsFinished(false);
    setScorePercent(0);
    setAttemptCount((c) => c + 1);
  };

  const isPassed = scorePercent >= minPassingScore;

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-red-600 rounded-2xl p-6 text-white shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-bold backdrop-blur-xs">
                اختبار قياس الاستيعاب الدوري
              </span>
              <span className="text-xs text-amber-100 font-medium">الوحدة {unitNumber}</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-amber-400 text-indigo-950 px-2 py-0.5 rounded-full shadow-xs">
                <Shuffle className="w-3 h-3" />
                <span>أسئلة متجددة في كل محاولة (المحاولة #{attemptCount})</span>
              </span>
            </div>
            <h2 className="text-2xl font-black tracking-tight">{unitTitle} Mastery Exam 🎯</h2>
            <p className="text-amber-100 text-sm mt-1">
              اجتز هذا الاختبار بنسبة {minPassingScore}% أو أكثر لإتقان الوحدة وفتح الوحدة التالية تلقائياً!
            </p>
            {studentName && (
              <p className="text-xs text-amber-200 mt-1 font-semibold">
                بالتوفيق يا بطل: <span className="font-bold text-white underline">{studentName}</span>
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 bg-white/20 px-4 py-2.5 rounded-xl backdrop-blur-xs shrink-0">
            <Trophy className="w-5 h-5 text-amber-200" />
            <div className="text-xs font-bold">المكافأة: 100 XP + فتح الوحدة</div>
          </div>
        </div>
      </div>

      {/* Notice about dynamic question pool */}
      <div className="flex items-center justify-between p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-xs text-indigo-900">
        <div className="flex items-center gap-2">
          <Shuffle className="w-4 h-4 text-indigo-600" />
          <span>
            تم اختيار <strong>{activeQuestions.length}</strong> أسئلة عشوائية متنوعة من إجمالي <strong>{questions.length}</strong> أسئلة في بنك الوحدة.
          </span>
        </div>
        <button
          onClick={handleRetake}
          className="text-indigo-600 hover:text-indigo-800 font-bold underline text-xs cursor-pointer"
        >
          تبديل الأسئلة الآن
        </button>
      </div>

      {/* Questions list */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
        {activeQuestions.map((q, idx) => {
          const selected = selectedAnswers[q.id];
          return (
            <div key={`${q.id}-${idx}`} className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                    السؤال {idx + 1} • مهارة {q.skill}
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dir-ltr text-left">
                    {q.question}
                  </h4>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => speakEnglish(q.question)}
                    className="p-2 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors"
                    title="استمع للسؤال بصوت ناطق"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                  {q.audioPrompt && (
                    <button
                      onClick={() => speakEnglish(q.audioPrompt!)}
                      className="p-2 rounded-lg bg-amber-100 text-amber-800 hover:bg-amber-200 transition-colors text-xs font-bold"
                      title="استمع للمقطع الصوتي الإضافي"
                    >
                      مقطع صوتي 🎧
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {q.options.map((opt, optIdx) => {
                  const isSelected = selected === optIdx;
                  const isCorrect = optIdx === q.correctAnswer;

                  let style = 'bg-white border-slate-200 hover:border-slate-300 text-slate-800';
                  if (isSelected) {
                    style = 'bg-indigo-50 border-indigo-500 text-indigo-900 font-bold ring-1 ring-indigo-300';
                  }
                  if (isFinished) {
                    if (isCorrect) {
                      style = 'bg-emerald-100 border-emerald-500 text-emerald-900 font-bold';
                    } else if (isSelected && !isCorrect) {
                      style = 'bg-rose-100 border-rose-400 text-rose-900 font-bold';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      id={`quiz-q${idx}-opt${optIdx}`}
                      onClick={() => handleSelect(q.id, optIdx)}
                      disabled={isFinished}
                      className={`p-3.5 rounded-xl border text-sm text-left dir-ltr transition-all cursor-pointer ${style}`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{opt}</span>
                        {isFinished && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                        {isFinished && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              {isFinished && (
                <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs text-slate-700 dir-ltr text-left">
                  <span className="font-bold">القاعدة والتوضيح: </span>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}

        {/* Finish Summary Box */}
        {isFinished && (
          <div
            id="quiz-summary-card"
            className={`p-6 rounded-2xl border text-center space-y-4 animate-in fade-in duration-200 ${
              isPassed
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-amber-50 border-amber-300 text-amber-950'
            }`}
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white shadow-sm">
              {isPassed ? (
                <Unlock className="w-8 h-8 text-emerald-600" />
              ) : (
                <Lock className="w-8 h-8 text-amber-600" />
              )}
            </div>

            <div className="space-y-1">
              <h3 className="text-2xl font-black">
                {isPassed
                  ? `مبارك يا ${studentName || 'بطل'}! أتقنت الوحدة بنجاح 🌟`
                  : `حاول مرة أخرى لتحقيق نسبة ${minPassingScore}% 📚`}
              </h3>
              <p className="text-sm font-semibold">
                نتيجتك في الاختبار: <span className="font-mono text-lg font-black">{scorePercent}%</span>
                <span className="text-xs opacity-75 mr-2">(المطلوب للاجتياز: {minPassingScore}%)</span>
              </p>
              <p className="text-xs opacity-80 max-w-md mx-auto">
                {isPassed
                  ? 'تم تسجيل نتيجتك وإضافة 100 XP لرصيدك وفتح محتوى الوحدة التالية تلقائياً!'
                  : 'راجع شرح القواعد والتدريبات الكثيفة داخل الوحدة، ثم اضغط "إعادة الاختبار" لتجربة مجموعة أسئلة جديدة ومتنوعة.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                id="retake-quiz-btn"
                onClick={handleRetake}
                className="px-5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-colors flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <Shuffle className="w-3.5 h-3.5 text-indigo-600" />
                <span>إعادة الاختبار بأسئلة جديدة متجددة</span>
              </button>

              {isPassed && hasNextUnit && (
                <button
                  id="go-next-unit-btn"
                  onClick={onGoToNextUnit}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm hover:shadow-md transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span>الانتقال إلى الوحدة التالية</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              {!isPassed && onBackToUnitRoadmap && (
                <button
                  onClick={onBackToUnitRoadmap}
                  className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition-colors cursor-pointer"
                >
                  العودة لمراجعة دروس وتدريبات الوحدة
                </button>
              )}
            </div>
          </div>
        )}

        {/* Submit action */}
        {!isFinished && (
          <div className="pt-2 flex items-center justify-between border-t border-slate-100 flex-wrap gap-3">
            <span className="text-xs text-slate-500 font-medium">
              أجبت عن {Object.keys(selectedAnswers).length} من {activeQuestions.length} أسئلة
            </span>

            <button
              id="submit-mastery-quiz"
              onClick={handleFinish}
              disabled={Object.keys(selectedAnswers).length < activeQuestions.length}
              className={`px-8 py-3 rounded-xl font-bold text-sm shadow-sm transition-all flex items-center gap-2 ${
                Object.keys(selectedAnswers).length >= activeQuestions.length
                  ? 'bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white cursor-pointer hover:shadow-md'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span>تسليم الاختبار واعتماد النتيجة</span>
              <Sparkles className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

