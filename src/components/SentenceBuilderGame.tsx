import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Volume2,
  HelpCircle,
  RotateCcw,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Trophy,
  Lightbulb,
} from 'lucide-react';
import { ScrambledSentenceGame, UnitData } from '../types';
import { soundEffects, speakEnglish, playEncouragingVoice } from '../utils/audioUtils';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';
import grammarBuilderImg from '../assets/images/grammar_sentence_builder_1793300337185.jpg';

interface SentenceBuilderGameProps {
  games: ScrambledSentenceGame[];
  unitTitle: string;
  onSentenceComplete: (xp: number) => void;
  soundEnabled: boolean;
  studentName?: string;
  allUnits?: UnitData[];
  onSelectUnit?: (unitId: number) => void;
  selectedUnitId?: number;
}

export const SentenceBuilderGame: React.FC<SentenceBuilderGameProps> = ({
  games,
  unitTitle,
  onSentenceComplete,
  soundEnabled,
  studentName,
  allUnits,
  onSelectUnit,
  selectedUnitId,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [availableWords, setAvailableWords] = useState<string[]>([]);
  const [placedWords, setPlacedWords] = useState<string[]>([]);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [solvedCount, setSolvedCount] = useState(0);

  const currentGame = games[currentIndex] || games[0];

  useEffect(() => {
    if (currentGame) {
      // Shuffle words initially
      const shuffled = [...currentGame.words].sort(() => Math.random() - 0.5);
      setAvailableWords(shuffled);
      setPlacedWords([]);
      setStatus('idle');
      setShowHint(false);
    }
  }, [currentIndex, currentGame]);

  const handleWordClick = (word: string, fromIndex: number) => {
    if (status === 'correct') return;
    if (soundEnabled) soundEffects.playClick();

    // Move from available to placed
    setAvailableWords((prev) => prev.filter((_, idx) => idx !== fromIndex));
    setPlacedWords((prev) => [...prev, word]);
    setStatus('idle');
  };

  const handlePlacedWordClick = (word: string, index: number) => {
    if (status === 'correct') return;
    if (soundEnabled) soundEffects.playClick();

    // Move from placed back to available
    setPlacedWords((prev) => prev.filter((_, idx) => idx !== index));
    setAvailableWords((prev) => [...prev, word]);
    setStatus('idle');
  };

  const handleCheck = () => {
    const constructed = placedWords.join(' ').trim().toLowerCase();
    const target = currentGame.correctSentence.trim().toLowerCase();

    if (constructed === target) {
      setStatus('correct');
      setSolvedCount((c) => c + 1);
      if (soundEnabled) {
        soundEffects.playSuccess();
        playEncouragingVoice(studentName, 'bilingual', () => {
          speakEnglish(currentGame.correctSentence);
        });
      } else {
        speakEnglish(currentGame.correctSentence);
      }
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.7 },
      });
      onSentenceComplete(25);
    } else {
      setStatus('wrong');
      if (soundEnabled) soundEffects.playError();
    }
  };

  const handleReset = () => {
    const shuffled = [...currentGame.words].sort(() => Math.random() - 0.5);
    setAvailableWords(shuffled);
    setPlacedWords([]);
    setStatus('idle');
    if (soundEnabled) soundEffects.playClick();
  };

  const handleNext = () => {
    if (currentIndex < games.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      // Loop or restart with fresh shuffle
      setCurrentIndex(0);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header card with 3D Word Blocks Artwork */}
      <div className="relative rounded-2xl p-6 text-white shadow-md overflow-hidden bg-slate-950 border border-amber-900/40">
        <img
          src={grammarBuilderImg}
          alt="Sentence Blocks"
          className="absolute inset-0 w-full h-full object-cover opacity-25 scale-105"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/80 to-amber-950/40" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="px-3 py-0.5 rounded-full bg-amber-400 text-indigo-950 text-xs font-black shadow-xs">
                لعبة السحب والإفلات وتكوين الجمل
              </span>
              <span className="text-xs text-amber-200 font-bold bg-white/10 px-2 py-0.5 rounded-md backdrop-blur-xs">
                {unitTitle}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">Sentence Architect 🧩</h2>
            <p className="text-amber-100/90 text-xs sm:text-sm mt-1 max-w-xl leading-relaxed">
              رتب الكلمات المبعثرة بالترتيب القواعدي الصحيح لتكوين الجملة الإنجليزية المطلوبة، واستمع لنطقها بعد التركيب.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-white/10 px-4 py-2.5 rounded-xl backdrop-blur-md border border-white/15 shrink-0">
            <Trophy className="w-5 h-5 text-amber-300" />
            <div>
              <div className="text-xs text-amber-200 font-bold">الجمل المكتملة</div>
              <div className="text-lg font-black text-white">{solvedCount} / {games.length}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Unit Selector Bar if allUnits is passed */}
      {allUnits && onSelectUnit && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <span className="text-xs font-bold text-slate-500 whitespace-nowrap ml-2">اختر الوحدة:</span>
          {allUnits.map((u) => (
            <button
              key={u.id}
              onClick={() => onSelectUnit(u.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedUnitId === u.id
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-amber-50'
              }`}
            >
              U{u.number}: {u.title}
            </button>
          ))}
        </div>
      )}

      {/* Main Game Arena with Framer Motion AnimatePresence on question switch */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6"
        >
          {/* Target meaning & audio prompt */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                المعنى المستهدف باللغة العربية
              </div>
              <div className="text-lg font-bold text-slate-800">
                "{currentGame.translationAr}"
              </div>
              <div className="text-xs text-indigo-600 font-medium flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>التركيز النحوي: {currentGame.grammarFocus}</span>
              </div>
            </div>

            <button
              id="speak-sentence-btn"
              onClick={() => speakEnglish(currentGame.correctSentence)}
              className="p-3 rounded-xl bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors shrink-0"
              title="استمع إلى نطق الجملة الصحيحة"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>

          {/* Sentence Target Construction Area */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>مساحة تركيب الجملة (انقر على الكلمة لإزالتها):</span>
              <span>{placedWords.length} من {currentGame.words.length} كلمات</span>
            </div>

            <div
              id="sentence-dropzone"
              dir="ltr"
              className={`min-h-[96px] p-4 rounded-xl border-2 border-dashed transition-all flex flex-wrap gap-2.5 items-center justify-start ${
                status === 'correct'
                  ? 'bg-emerald-50/70 border-emerald-300'
                  : status === 'wrong'
                  ? 'bg-rose-50/70 border-rose-300'
                  : placedWords.length > 0
                  ? 'bg-indigo-50/40 border-indigo-200'
                  : 'bg-slate-50/80 border-slate-300'
              }`}
            >
              {placedWords.length === 0 ? (
                <span dir="rtl" className="text-slate-400 text-sm font-medium mx-auto select-none">
                  اضغط على الكلمات بالأسفل لترتيبها هنا لتكوين الجملة...
                </span>
              ) : (
                placedWords.map((word, idx) => (
                  <motion.button
                    layout
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    key={`${word}-${idx}`}
                    id={`placed-word-${idx}`}
                    onClick={() => handlePlacedWordClick(word, idx)}
                    className="px-4 py-2 rounded-xl bg-white border border-indigo-200 text-indigo-900 font-bold text-base shadow-xs hover:border-rose-400 hover:bg-rose-50 transition-colors cursor-pointer"
                    title="انقر لإرجاع الكلمة لبنك الكلمات"
                  >
                    {word}
                  </motion.button>
                ))
              )}
            </div>
          </div>

          {/* Feedback Alert */}
          {status === 'correct' && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-3"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-bold">إجابة نموذجية ممتازة! (+25 XP)</div>
                <div dir="ltr" className="text-sm font-mono text-emerald-800 text-left font-semibold">
                  {currentGame.correctSentence}.
                </div>
                <p className="text-xs text-emerald-700 mt-1">
                  تم تركيب الجملة وفق القواعد النحوية لـ {currentGame.grammarFocus}.
                </p>
              </div>
            </motion.div>
          )}

          {status === 'wrong' && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 flex items-start gap-3"
            >
              <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">ترتيب الكلمات غير مكتمل أو غير دقيق!</div>
                <p className="text-xs text-rose-700 mt-0.5">
                  تأكد من موقع الفاعل والفعل وظرف التكرار. يمكنك الضغط على زر التلميح 💡 لمساعدتك.
                </p>
              </div>
            </motion.div>
          )}

          {/* Scrambled Word Bank */}
          <div className="space-y-3">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              بنك الكلمات المتاحة (انقر لإضافة الكلمة للجملة)
            </div>

            <div dir="ltr" className="flex flex-wrap gap-2.5 min-h-[50px] justify-start">
              {availableWords.map((word, idx) => (
                <motion.button
                  layout
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  key={`${word}-${idx}`}
                  id={`available-word-${idx}`}
                  onClick={() => handleWordClick(word, idx)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-indigo-600 hover:text-white text-slate-800 font-bold text-base transition-colors border border-slate-200 shadow-xs cursor-pointer"
                >
                  {word}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Hint Box */}
          {showHint && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm flex items-start gap-2.5"
            >
              <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">تلميح نحوي: </span>
                <span>{currentGame.hint}</span>
              </div>
            </motion.div>
          )}

          {/* Actions Bar */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <button
                id="reset-sentence-btn"
                onClick={handleReset}
                className="px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>إعادة المحاولة</span>
              </button>

              <button
                id="hint-toggle-btn"
                onClick={() => setShowHint(!showHint)}
                className="px-3 py-2 rounded-lg text-amber-700 hover:bg-amber-50 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <HelpCircle className="w-4 h-4 text-amber-600" />
                <span>{showHint ? 'إخفاء التلميح' : 'عرض تلميح'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              {status !== 'correct' ? (
                <button
                  id="check-sentence-btn"
                  onClick={handleCheck}
                  disabled={placedWords.length === 0}
                  className={`px-6 py-2.5 rounded-xl font-bold text-sm shadow-sm transition-all flex items-center gap-2 ${
                    placedWords.length > 0
                      ? 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer hover:shadow-md'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <span>تحقق من الجملة</span>
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              ) : (
                <button
                  id="next-sentence-btn"
                  onClick={handleNext}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm hover:shadow-md transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span>الجملة التالية</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
