import React, { useState, useEffect } from 'react';
import {
  MessagesSquare,
  Volume2,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  BookOpen,
  Filter,
  Play,
  Lightbulb,
  Award,
} from 'lucide-react';
import { SITUATIONAL_DIALOGUES, SituationalDialogueItem } from '../data/situationalDialoguesData';
import { soundEffects, speakBilingual } from '../utils/audioUtils';
import { motion, AnimatePresence } from 'framer-motion';
import speakingDialogueImg from '../assets/images/speaking_dialogue_stage_1793300336242.jpg';

interface SituationalDialoguePracticeProps {
  onEarnXP?: (amount: number) => void;
  soundEnabled?: boolean;
}

export const SituationalDialoguePractice: React.FC<SituationalDialoguePracticeProps> = ({
  onEarnXP,
  soundEnabled = true,
}) => {
  const [selectedUnit, setSelectedUnit] = useState<number | 'all'>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [completedSituations, setCompletedSituations] = useState<Record<string, boolean>>({});
  const [isPlayingDialogue, setIsPlayingDialogue] = useState(false);
  // Dynamically shuffled options for the current question
  const [shuffledOptions, setShuffledOptions] = useState<SituationalDialogueItem['options']>([]);

  const filteredDialogues = SITUATIONAL_DIALOGUES.filter((item) =>
    selectedUnit === 'all' ? true : item.unitNumber === selectedUnit
  );

  const currentItem: SituationalDialogueItem | undefined = filteredDialogues[currentIndex];

  // Fisher-Yates shuffle algorithm to guarantee true random distribution of choices (A, B, C, D)
  const shuffleOptions = (item?: SituationalDialogueItem) => {
    if (!item || !item.options || item.options.length === 0) {
      setShuffledOptions([]);
      return;
    }
    const arr = [...item.options];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    setShuffledOptions(arr);
    setSelectedOptionIndex(null);
    setIsAnswerSubmitted(false);
  };

  // Re-shuffle options whenever currentItem or selectedUnit changes
  useEffect(() => {
    shuffleOptions(currentItem);
  }, [currentItem?.id, selectedUnit]);

  const handleSelectOption = (index: number) => {
    if (isAnswerSubmitted) return;
    setSelectedOptionIndex(index);
  };

  const handleSubmitAnswer = () => {
    if (selectedOptionIndex === null || !currentItem || isAnswerSubmitted || !shuffledOptions[selectedOptionIndex]) return;

    const chosenOption = shuffledOptions[selectedOptionIndex];
    setIsAnswerSubmitted(true);

    if (chosenOption.isAppropriate) {
      soundEffects.playCorrect();
      if (!completedSituations[currentItem.id]) {
        setCompletedSituations((prev) => ({ ...prev, [currentItem.id]: true }));
        onEarnXP?.(25);
      }
    } else {
      soundEffects.playIncorrect();
    }
  };

  const handleNext = () => {
    if (currentIndex < filteredDialogues.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleResetCurrent = () => {
    shuffleOptions(currentItem);
  };

  const handlePlayIdeal = () => {
    if (!currentItem) return;
    speakBilingual(currentItem.audioPrompt, currentItem.idealResponseAr);
  };

  const handlePlayFullDialogue = () => {
    if (!currentItem || isPlayingDialogue) return;
    setIsPlayingDialogue(true);

    let delay = 0;
    currentItem.dialoguePreview.forEach((line) => {
      setTimeout(() => {
        speakBilingual(line.text, line.arabic);
      }, delay);
      delay += 3500;
    });

    setTimeout(() => {
      setIsPlayingDialogue(false);
    }, delay);
  };

  if (!currentItem) {
    return (
      <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8">
        <MessagesSquare className="w-12 h-12 text-indigo-400 mx-auto mb-3" />
        <h3 className="text-xl font-bold text-slate-800">لا توجد مواقف في هذا التصنيف</h3>
        <button
          onClick={() => setSelectedUnit('all')}
          className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold"
        >
          عرض جميع الوحدات
        </button>
      </div>
    );
  }

  const selectedOption =
    selectedOptionIndex !== null && shuffledOptions[selectedOptionIndex]
      ? shuffledOptions[selectedOptionIndex]
      : null;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12 text-right" dir="rtl">
      {/* Header Banner */}
      <div className="relative rounded-3xl p-6 sm:p-8 text-white shadow-xl overflow-hidden bg-slate-950">
        <img
          src={speakingDialogueImg}
          alt="English Dialogues"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-25 scale-105"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/85 to-indigo-950/60" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-bold text-amber-300">
              <MessagesSquare className="w-3.5 h-3.5" />
              <span>مختبر المحادثة والمواقف الحياتية (Situational Real Talk)</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
              ماذا تقول في المواقف الآتية؟
            </h2>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
              تدرب على استخدام العبارات الإنجليزية الواقعية والمهذبة للمواقف اليومية في المطارات، المطاعم، الشوارع، والمقابلات وفق مقرر Super Goal 3.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 text-center shrink-0 min-w-[150px] shadow-lg">
            <div className="text-xs text-indigo-200 font-bold mb-1">المواقف المتقنة</div>
            <div className="text-2xl font-black text-amber-300 flex items-center justify-center gap-1.5">
              <Award className="w-6 h-6" />
              <span>{Object.keys(completedSituations).length} / {SITUATIONAL_DIALOGUES.length}</span>
            </div>
            <div className="text-[11px] text-emerald-300 font-semibold mt-1">
              +{Object.keys(completedSituations).length * 25} XP مكتسبة
            </div>
          </div>
        </div>

        {/* Unit Filters */}
        <div className="flex items-center gap-2 mt-6 overflow-x-auto pb-1 text-xs">
          <span className="text-indigo-200 font-bold shrink-0 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" />
            <span>تصفية الوحدة:</span>
          </span>

          <button
            onClick={() => {
              setSelectedUnit('all');
              setCurrentIndex(0);
              setSelectedOptionIndex(null);
              setIsAnswerSubmitted(false);
            }}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer ${
              selectedUnit === 'all'
                ? 'bg-amber-400 text-indigo-950 shadow-md font-black'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            جميع الوحدات ({SITUATIONAL_DIALOGUES.length})
          </button>

          {[1, 2, 3, 4, 5, 6].map((unitNum) => {
            const count = SITUATIONAL_DIALOGUES.filter((d) => d.unitNumber === unitNum).length;
            return (
              <button
                key={unitNum}
                onClick={() => {
                  setSelectedUnit(unitNum);
                  setCurrentIndex(0);
                  setSelectedOptionIndex(null);
                  setIsAnswerSubmitted(false);
                }}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer ${
                  selectedUnit === unitNum
                    ? 'bg-amber-400 text-indigo-950 shadow-md font-black'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                الوحدة {unitNum} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Situation Card with Framer Motion AnimatePresence */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentItem?.id || currentIndex}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6"
        >
          {/* Navigation & Progress Header */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 font-extrabold text-xs border border-indigo-200">
                الوحدة {currentItem?.unitNumber}: {currentItem?.categoryAr}
              </span>
              <span className="text-xs text-slate-400 font-bold">
                {currentItem?.grammarFocus}
              </span>
            </div>

            <div className="text-xs font-bold text-slate-500">
              الموقف <span className="text-indigo-600 font-black">{currentIndex + 1}</span> من{' '}
              <span className="font-black">{filteredDialogues.length}</span>
            </div>
          </div>

          {/* The Situation Scenario Description */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-indigo-700 font-bold text-sm">
              <Lightbulb className="w-5 h-5 text-amber-500" />
              <span>وصف الموقف وسياق المحادثة:</span>
            </div>
            <p className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
              {currentItem?.situationAr}
            </p>
            <p className="text-xs sm:text-sm text-slate-600 font-mono font-medium leading-relaxed" dir="ltr">
              {currentItem?.situationEn}
            </p>
          </div>

          {/* The Question Prompt */}
          <div className="space-y-3">
            <h4 className="text-base font-black text-slate-900 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-indigo-600" />
              <span>ما هو الرد الأنسب والأكثر صحة ولباقة في هذا الموقف؟</span>
            </h4>

            {/* Multiple Choice Options */}
            <div className="grid grid-cols-1 gap-3">
              {shuffledOptions.map((option, idx) => {
                const isSelected = selectedOptionIndex === idx;
                let cardStyle = 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50/70 text-slate-800';

                if (isSelected && !isAnswerSubmitted) {
                  cardStyle = 'border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-500/20 text-indigo-950 font-bold';
                } else if (isAnswerSubmitted) {
                  if (option.isAppropriate) {
                    cardStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-500/30';
                  } else if (isSelected && !option.isAppropriate) {
                    cardStyle = 'border-rose-500 bg-rose-50 text-rose-950 ring-2 ring-rose-500/30';
                  } else {
                    cardStyle = 'border-slate-200 bg-slate-50/50 opacity-60 text-slate-400';
                  }
                }

                return (
                  <motion.button
                    whileHover={!isAnswerSubmitted ? { scale: 1.01 } : undefined}
                    whileTap={!isAnswerSubmitted ? { scale: 0.99 } : undefined}
                    key={idx}
                    onClick={() => handleSelectOption(idx)}
                    disabled={isAnswerSubmitted}
                    className={`p-4 rounded-2xl border text-right transition-colors flex items-start gap-3 cursor-pointer ${cardStyle}`}
                  >
                    <div className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0 mt-0.5 text-xs font-black border">
                      {String.fromCharCode(65 + idx)}
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm sm:text-base font-bold font-sans" dir="ltr">
                        {option.text}
                      </p>
                      <p className="text-xs text-slate-500">
                        {option.textAr}
                      </p>
                    </div>
                    {isAnswerSubmitted && option.isAppropriate && (
                      <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 self-center" />
                    )}
                    {isAnswerSubmitted && isSelected && !option.isAppropriate && (
                      <XCircle className="w-6 h-6 text-rose-600 shrink-0 self-center" />
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>

        {/* Submit or Result Section */}
        {!isAnswerSubmitted ? (
          <div className="flex justify-end pt-2">
            <button
              onClick={handleSubmitAnswer}
              disabled={selectedOptionIndex === null}
              className={`px-6 py-3 rounded-2xl font-black text-sm flex items-center gap-2 transition-all cursor-pointer ${
                selectedOptionIndex !== null
                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span>تحقق من إجابتي 🎯</span>
            </button>
          </div>
        ) : (
          <div className="space-y-6 pt-2 animate-in fade-in">
            {/* Feedback Banner */}
            <div
              className={`p-5 rounded-2xl border ${
                selectedOption?.isAppropriate
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              <div className="flex items-center gap-2 font-black text-base mb-1">
                {selectedOption?.isAppropriate ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span>إجابة ممتازة ولبقة جداً! 🌟</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-rose-600" />
                    <span>هذا الرد غير ملائم لهذا الموقف.</span>
                  </>
                )}
              </div>
              <p className="text-xs sm:text-sm font-medium leading-relaxed">
                {selectedOption?.feedback}
              </p>
            </div>

            {/* Complete Real-life Dialogue Simulation */}
            <div className="bg-slate-900 text-white rounded-2xl p-5 space-y-4 shadow-md">
              <div className="flex items-center justify-between">
                <h5 className="font-black text-sm flex items-center gap-2 text-amber-400">
                  <MessagesSquare className="w-4 h-4" />
                  <span>محاكاة المحادثة الحقيقية الكاملة:</span>
                </h5>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePlayIdeal}
                    className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4 text-indigo-300" />
                    <span>استمع للرد</span>
                  </button>

                  <button
                    onClick={handlePlayFullDialogue}
                    disabled={isPlayingDialogue}
                    className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 text-amber-300" />
                    <span>{isPlayingDialogue ? 'جاري الاستماع...' : 'استمع للمحادثة كاملة'}</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                {currentItem.dialoguePreview.map((line, idx) => (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                      line.speaker === 'You'
                        ? 'bg-indigo-950/60 border-indigo-500/40 text-indigo-100'
                        : 'bg-slate-800 border-slate-700 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-black px-2 py-0.5 rounded-md ${
                          line.speaker === 'You'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-700 text-slate-300'
                        }`}
                      >
                        {line.speaker === 'You' ? 'أنت' : line.speaker}
                      </span>
                      <span className="font-bold text-sm tracking-wide" dir="ltr">
                        "{line.text}"
                      </span>
                    </div>
                    <span className="text-xs text-slate-400 font-medium">
                      ({line.arabic})
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pagination / Next Situation Controls */}
            <div className="flex items-center justify-between pt-2">
              <button
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer ${
                  currentIndex > 0
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    : 'bg-slate-50 text-slate-300 cursor-not-allowed'
                }`}
              >
                <ArrowRight className="w-4 h-4" />
                <span>الموقف السابق</span>
              </button>

              <button
                onClick={handleResetCurrent}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>إعادة المحاولة (ترتيب عشوائي)</span>
              </button>

              <button
                onClick={handleNext}
                disabled={currentIndex >= filteredDialogues.length - 1}
                className={`px-5 py-2.5 rounded-xl font-black text-xs flex items-center gap-2 transition-all cursor-pointer ${
                  currentIndex < filteredDialogues.length - 1
                    ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-200'
                    : 'bg-slate-50 text-slate-300 cursor-not-allowed'
                }`}
              >
                <span>الموقف التالي</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
