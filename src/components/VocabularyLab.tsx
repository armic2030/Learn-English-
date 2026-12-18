import React, { useState } from 'react';
import {
  BookMarked,
  Volume2,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Search,
  Check,
  Zap,
  HelpCircle,
  Eye,
  Award,
  Layers,
} from 'lucide-react';
import { VocabularyItem } from '../types';
import { speakEnglish, soundEffects, playEncouragingVoice } from '../utils/audioUtils';
import confetti from 'canvas-confetti';

interface VocabularyLabProps {
  vocabulary: VocabularyItem[];
  unitTitle: string;
  unitNumber: number;
  onReward: (xp: number, skill: 'reading') => void;
  soundEnabled: boolean;
  studentName?: string;
  masteredWords?: string[];
  onToggleMasteredWord?: (word: string) => void;
}

export const VocabularyLab: React.FC<VocabularyLabProps> = ({
  vocabulary,
  unitTitle,
  unitNumber,
  onReward,
  soundEnabled,
  studentName,
  masteredWords = [],
  onToggleMasteredWord,
}) => {
  const [activeMode, setActiveMode] = useState<'flashcards' | 'match' | 'quiz' | 'list'>('flashcards');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Match Game State (Multi-Round, Fully Shuffled, Endless Vocabulary Testing)
  const [matchRound, setMatchRound] = useState(1);
  const [totalRoundsCompleted, setTotalRoundsCompleted] = useState(0);
  const [matchRoundWords, setMatchRoundWords] = useState<VocabularyItem[]>([]);
  const [shuffledMeanings, setShuffledMeanings] = useState<{ id: string; meaningAr: string; word: string }[]>([]);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [selectedMeaningId, setSelectedMeaningId] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [matchScore, setMatchScore] = useState(0);
  const [streakCount, setStreakCount] = useState(0);
  const [isRoundCompleted, setIsRoundCompleted] = useState(false);

  // Initialize or Advance Match Game Round
  const initMatchRound = React.useCallback(
    (nextRoundNum = 1, currentTotalScore = matchScore) => {
      if (!vocabulary || vocabulary.length === 0) return;

      const wordsPerRound = Math.min(6, vocabulary.length);

      // Randomly shuffle all vocabulary to select a fresh random subset of words
      const shuffledAll = [...vocabulary].sort(() => Math.random() - 0.5);
      const chosenRoundWords = shuffledAll.slice(0, wordsPerRound);

      // Also independently shuffle the Arabic meanings column with unique ids
      const chosenMeanings = chosenRoundWords
        .map((item, idx) => ({
          id: `${item.word}-${idx}-${Math.random().toString(36).substring(2, 7)}`,
          meaningAr: item.meaningAr,
          word: item.word,
        }))
        .sort(() => Math.random() - 0.5);

      setMatchRound(nextRoundNum);
      setMatchRoundWords(chosenRoundWords);
      setShuffledMeanings(chosenMeanings);
      setMatchedPairs([]);
      setSelectedWord(null);
      setSelectedMeaningId(null);
      setIsRoundCompleted(false);
      setMatchScore(currentTotalScore);
    },
    [vocabulary, matchScore]
  );

  // Trigger init on first mount or when switching to match mode
  React.useEffect(() => {
    if (activeMode === 'match' && matchRoundWords.length === 0) {
      initMatchRound(1, 0);
    }
  }, [activeMode, initMatchRound, matchRoundWords.length]);

  // Quiz State
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizSelectedOption, setQuizSelectedOption] = useState<string | null>(null);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  const filteredWords = vocabulary.filter(
    (item) =>
      item.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.meaningAr.includes(searchTerm)
  );

  const currentWord = filteredWords[currentIndex] || vocabulary[0];

  const handleNextCard = () => {
    setIsFlipped(false);
    if (currentIndex < filteredWords.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  const handlePrevCard = () => {
    setIsFlipped(false);
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    } else {
      setCurrentIndex(filteredWords.length - 1);
    }
  };

  const handleMasterWord = (word: string) => {
    if (onToggleMasteredWord) {
      onToggleMasteredWord(word);
    }
    soundEffects.playCorrect();
    onReward(10, 'reading');
    if (masteredWords.length + 1 === vocabulary.length) {
      confetti({ particleCount: 60, spread: 70 });
      if (studentName) {
        playEncouragingVoice(studentName, 'en');
      }
    }
  };

  // Match game handlers
  const handleWordTileClick = (word: string) => {
    if (matchedPairs.includes(word) || isRoundCompleted) return;
    speakEnglish(word);
    setSelectedWord(word);
    if (selectedMeaningId) {
      const targetMeaningObj = shuffledMeanings.find((m) => m.id === selectedMeaningId);
      if (targetMeaningObj) {
        checkMatch(word, targetMeaningObj);
      }
    }
  };

  const handleMeaningTileClick = (meaningObj: { id: string; meaningAr: string; word: string }) => {
    if (matchedPairs.includes(meaningObj.word) || isRoundCompleted) return;
    setSelectedMeaningId(meaningObj.id);
    if (selectedWord) {
      checkMatch(selectedWord, meaningObj);
    }
  };

  const checkMatch = (word: string, meaningObj: { id: string; meaningAr: string; word: string }) => {
    if (meaningObj.word === word) {
      soundEffects.playCorrect();
      const updatedMatched = [...matchedPairs, word];
      setMatchedPairs(updatedMatched);
      const newScore = matchScore + 10 + streakCount * 2;
      setMatchScore(newScore);
      setStreakCount((prev) => prev + 1);
      onReward(15, 'reading');
      setSelectedWord(null);
      setSelectedMeaningId(null);

      // Check if current round is complete
      if (updatedMatched.length >= matchRoundWords.length && matchRoundWords.length > 0) {
        setIsRoundCompleted(true);
        setTotalRoundsCompleted((prev) => prev + 1);
        confetti({ particleCount: 80, spread: 80 });
        if (studentName) {
          playEncouragingVoice(studentName, 'bilingual');
        }
      }
    } else {
      soundEffects.playIncorrect();
      setStreakCount(0);
      setTimeout(() => {
        setSelectedWord(null);
        setSelectedMeaningId(null);
      }, 650);
    }
  };

  const handleNextRound = () => {
    initMatchRound(matchRound + 1, matchScore);
  };

  const resetMatchGame = () => {
    setMatchRound(1);
    setTotalRoundsCompleted(0);
    setMatchScore(0);
    setStreakCount(0);
    initMatchRound(1, 0);
  };

  // Quiz helper
  const quizItems = vocabulary.slice(0, 8);
  const currentQuizItem = quizItems[quizIndex] || quizItems[0];
  const quizOptions = React.useMemo(() => {
    if (!currentQuizItem) return [];
    const correct = currentQuizItem.meaningAr;
    const others = vocabulary
      .filter((v) => v.meaningAr !== correct)
      .map((v) => v.meaningAr)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    return [correct, ...others].sort(() => Math.random() - 0.5);
  }, [currentQuizItem, vocabulary]);

  const handleQuizAnswer = (option: string) => {
    if (quizAnswered) return;
    setQuizSelectedOption(option);
    setQuizAnswered(true);
    const isCorrect = option === currentQuizItem.meaningAr;
    if (isCorrect) {
      soundEffects.playCorrect();
      setQuizScore((prev) => prev + 1);
      onReward(15, 'reading');
    } else {
      soundEffects.playIncorrect();
    }
  };

  const handleNextQuizQuestion = () => {
    setQuizSelectedOption(null);
    setQuizAnswered(false);
    if (quizIndex < quizItems.length - 1) {
      setQuizIndex((prev) => prev + 1);
    } else {
      confetti({ particleCount: 70, spread: 80 });
      if (studentName) playEncouragingVoice(studentName, 'ar');
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-l from-indigo-700 via-indigo-600 to-purple-700 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-xs font-bold text-indigo-100">
              <BookMarked className="w-4 h-4 text-amber-300" />
              <span>مختبر المفردات اللغوية الذكي • Super Goal 3</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              بنك الكلمات: {unitTitle} (الوحدة {unitNumber})
            </h2>
            <p className="text-indigo-100 text-xs sm:text-sm max-w-xl">
              تعلّم مفردات الوحدة بنطقها الصحيح، وسياقها في جمل حقيقية، مع بطاقات الحفظ التفاعلية وتحدي الذاكرة السريع.
            </p>
          </div>

          {/* Quick Stats Pill */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/20 text-center min-w-[140px] shrink-0 self-stretch md:self-auto">
            <span className="text-[11px] font-bold text-indigo-200 block">حصيلة المفردات المتقنة</span>
            <span className="text-2xl font-black text-amber-300">
              {masteredWords.filter((w) => vocabulary.some((v) => v.word === w)).length} / {vocabulary.length}
            </span>
            <div className="w-full bg-white/20 h-2 rounded-full mt-2 overflow-hidden">
              <div
                className="bg-amber-400 h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min(
                    100,
                    (masteredWords.filter((w) => vocabulary.some((v) => v.word === w)).length /
                      Math.max(1, vocabulary.length)) *
                      100
                  )}%`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Navigation Modes Switcher */}
        <div className="flex items-center gap-2 mt-6 overflow-x-auto pb-1">
          <button
            onClick={() => setActiveMode('flashcards')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
              activeMode === 'flashcards'
                ? 'bg-white text-indigo-900 shadow-md'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>بطاقات الحفظ التفاعلية (Flashcards)</span>
          </button>
          <button
            onClick={() => {
              setActiveMode('match');
              resetMatchGame();
            }}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
              activeMode === 'match'
                ? 'bg-white text-indigo-900 shadow-md'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Zap className="w-4 h-4 text-amber-300" />
            <span>لعبة التوصيل السريع (Word Match)</span>
          </button>
          <button
            onClick={() => {
              setActiveMode('quiz');
              setQuizIndex(0);
              setQuizSelectedOption(null);
              setQuizAnswered(false);
            }}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
              activeMode === 'quiz'
                ? 'bg-white text-indigo-900 shadow-md'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <HelpCircle className="w-4 h-4 text-sky-300" />
            <span>اختبار معاني الكلمات (Vocab Quiz)</span>
          </button>
          <button
            onClick={() => setActiveMode('list')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
              activeMode === 'list'
                ? 'bg-white text-indigo-900 shadow-md'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Eye className="w-4 h-4" />
            <span>قاموس الوحدة الكامل ({vocabulary.length} كلمة)</span>
          </button>
        </div>
      </div>

      {/* MODE 1: Flashcards Mode */}
      {activeMode === 'flashcards' && currentWord && (
        <div className="space-y-6">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 px-2">
            <span>
              البطاقة {currentIndex + 1} من {filteredWords.length}
            </span>
            <span className="text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md">
              اضغط على البطاقة لقلبها وقراءة المعنى والمثال
            </span>
          </div>

          {/* Flashcard Box */}
          <div
            onClick={() => setIsFlipped(!isFlipped)}
            className="cursor-pointer select-none min-h-[300px] sm:min-h-[340px] rounded-3xl bg-white border-2 border-indigo-100 shadow-xl hover:shadow-2xl hover:border-indigo-300 transition-all p-8 flex flex-col justify-between text-center relative overflow-hidden group"
          >
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 font-bold uppercase tracking-wider">
                {currentWord.partOfSpeech || 'word'}
              </span>
              <span className="text-[11px] font-bold text-indigo-600">
                {isFlipped ? 'انقر لعرض الكلمة بالإنجليزية' : 'انقر لعرض المعنى العربي'}
              </span>
            </div>

            {!isFlipped ? (
              /* Front of Card */
              <div className="space-y-4 my-auto py-6">
                <div className="flex items-center justify-center gap-3">
                  <h3 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight font-display">
                    {currentWord.word}
                  </h3>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speakEnglish(currentWord.word);
                    }}
                    className="p-3 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 transition-transform active:scale-95 shadow-xs cursor-pointer"
                    title="استمع للنطق الصوتي"
                  >
                    <Volume2 className="w-6 h-6" />
                  </button>
                </div>
                {currentWord.phonetic && (
                  <p className="text-sm font-mono text-indigo-500">{currentWord.phonetic}</p>
                )}
                <p className="text-xs text-slate-400">
                  اضغط على البطاقة لرؤية المعنى بالعربية وسياق استخدام الكلمة في جملة
                </p>
              </div>
            ) : (
              /* Back of Card */
              <div className="space-y-4 my-auto py-4 animate-in fade-in zoom-in-95 duration-200">
                <span className="text-3xl sm:text-4xl font-black text-indigo-700 block">
                  {currentWord.meaningAr}
                </span>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-right space-y-2 max-w-lg mx-auto">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-400">مثال في جملة مفيدة:</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakEnglish(currentWord.example);
                      }}
                      className="text-xs text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>نطق الجملة</span>
                    </button>
                  </div>
                  <p className="text-sm font-medium text-slate-800 text-left font-serif" dir="ltr">
                    "{currentWord.example}"
                  </p>
                </div>
              </div>
            )}

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleMasterWord(currentWord.word);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  masteredWords.includes(currentWord.word)
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {masteredWords.includes(currentWord.word) ? 'متقنة ومحفوظة بنجاح ✅' : 'حدد ككلمة متقنة'}
                </span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrevCard();
                  }}
                  className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                  title="السابقة"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNextCard();
                  }}
                  className="p-2.5 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition-colors cursor-pointer shadow-xs flex items-center gap-1 text-xs font-bold px-3"
                  title="التالية"
                >
                  <span>التالية</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: Speed Word Match Game (Multi-Round & Endless Random Shuffling) */}
      {activeMode === 'match' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex items-center justify-between flex-wrap gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-xs font-black">
                  الجولة {matchRound}
                </span>
                {totalRoundsCompleted > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
                    تم إنجاز {totalRoundsCompleted} جولات ✨
                  </span>
                )}
                {streakCount > 1 && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold animate-pulse">
                    🔥 حماس متتالي: x{streakCount}
                  </span>
                )}
              </div>
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2 mt-1">
                <Zap className="w-5 h-5 text-amber-500" />
                <span>تحدي التوصيل اللانهائي للمفردات</span>
              </h3>
              <p className="text-xs text-slate-500">
                الكلمات والمعاني مبعثرة عشوائياً بدون ترتيب مسبق! صِل الكلمة بمعناها الصحيح لكسب النقاط والانتقال للجولة التالية.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-100">
                أزواج الجولة: {matchedPairs.length} / {matchRoundWords.length}
              </span>
              <span className="text-xs font-black text-amber-800 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200">
                مجموع النقاط: {matchScore}
              </span>
              <button
                onClick={resetMatchGame}
                className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition-colors cursor-pointer"
                title="بدء اللعبة من جديد"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* If Round is Completed: Show victory card to move to next round */}
          {isRoundCompleted ? (
            <div className="bg-gradient-to-br from-emerald-50 via-teal-50 to-indigo-50 border border-emerald-200 rounded-3xl p-8 text-center space-y-4 shadow-sm">
              <div className="inline-flex p-3 bg-emerald-500 text-white rounded-2xl shadow-lg">
                <Sparkles className="w-8 h-8" />
              </div>
              <h4 className="text-2xl font-black text-slate-900">
                أحسنت صنعاً! أتممت الجولة {matchRound} بنجاح باهر 🎯
              </h4>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                لقد ربطت جميع المفردات الـ {matchRoundWords.length} بمعانيها بدقة. هل أنت مستعد لجولة جديدة مع كلمات ومفردات أخرى مبعثرة؟
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleNextRound}
                  className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer scale-105 active:scale-95"
                >
                  <Zap className="w-4 h-4 text-amber-300" />
                  <span>انتقل إلى الجولة {matchRound + 1} (مفردات جديدة)</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => initMatchRound(matchRound, matchScore)}
                  className="px-5 py-3 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm transition-all flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>إعادة خلط نفس الجولة</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              {/* English Words Column */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-500">الكلمات بالإنجليزية (English):</span>
                  <span className="text-[11px] text-slate-400">انقر للاستماع والتحديد</span>
                </div>
                {matchRoundWords.map((item) => {
                  const isMatched = matchedPairs.includes(item.word);
                  const isSelected = selectedWord === item.word;
                  return (
                    <button
                      key={item.word}
                      disabled={isMatched}
                      onClick={() => handleWordTileClick(item.word)}
                      className={`w-full p-3.5 rounded-2xl text-left font-bold text-sm sm:text-base transition-all flex items-center justify-between border cursor-pointer ${
                        isMatched
                          ? 'bg-emerald-50/80 border-emerald-200 text-emerald-800 opacity-60 line-through'
                          : isSelected
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-md ring-2 ring-indigo-300 scale-[1.02]'
                          : 'bg-slate-50 hover:bg-indigo-50 border-slate-200 text-slate-800 hover:border-indigo-300'
                      }`}
                    >
                      <span className="font-display tracking-wide">{item.word}</span>
                      {isMatched ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Volume2 className="w-4 h-4 opacity-50 hover:opacity-100" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Arabic Meanings Column (Completely Shuffled & Random) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-500">المعاني العربية (مبعثرة عشوائياً):</span>
                  <span className="text-[11px] text-slate-400">انقر للتوصيل</span>
                </div>
                {shuffledMeanings.map((mObj) => {
                  const isMatched = matchedPairs.includes(mObj.word);
                  const isSelected = selectedMeaningId === mObj.id;
                  return (
                    <button
                      key={mObj.id}
                      disabled={isMatched}
                      onClick={() => handleMeaningTileClick(mObj)}
                      className={`w-full p-3.5 rounded-2xl text-right font-bold text-sm sm:text-base transition-all flex items-center justify-between border cursor-pointer ${
                        isMatched
                          ? 'bg-emerald-50/80 border-emerald-200 text-emerald-800 opacity-60 line-through'
                          : isSelected
                          ? 'bg-purple-600 text-white border-purple-600 shadow-md ring-2 ring-purple-300 scale-[1.02]'
                          : 'bg-slate-50 hover:bg-purple-50 border-slate-200 text-slate-800 hover:border-purple-300'
                      }`}
                    >
                      {isMatched && <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />}
                      <span className="flex-1 text-right">{mObj.meaningAr}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quick Info & Stats Bar at the bottom of the match game */}
          <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 gap-2">
            <span>
              💡 يتم اختيار الكلمات وخضخضتها عشوائياً من بنك الوحدة ({vocabulary.length} مفردة) في كل جولة جديدة.
            </span>
            {!isRoundCompleted && (
              <button
                type="button"
                onClick={handleNextRound}
                className="text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 cursor-pointer"
              >
                <span>تخطي إلى جولة أخرى</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* MODE 3: Vocabulary Quiz Mode */}
      {activeMode === 'quiz' && currentQuizItem && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <span className="text-xs font-bold text-indigo-600 block">السؤال {quizIndex + 1} من {quizItems.length}</span>
              <h3 className="text-lg font-bold text-slate-900">ما المعنى الصحيح لهذه الكلمة؟</h3>
            </div>
            <span className="px-3 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-full text-xs font-bold">
              النقاط: {quizScore} / {quizItems.length}
            </span>
          </div>

          <div className="text-center py-6 bg-indigo-50/50 rounded-2xl border border-indigo-100 space-y-3">
            <div className="flex items-center justify-center gap-3">
              <span className="text-4xl font-black text-indigo-900 font-display">{currentQuizItem.word}</span>
              <button
                type="button"
                onClick={() => speakEnglish(currentQuizItem.word)}
                className="p-2.5 rounded-full bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-xs cursor-pointer"
                title="استمع للكلمة"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500 font-serif italic" dir="ltr">
              "{currentQuizItem.example}"
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {quizOptions.map((opt) => {
              const isSelected = quizSelectedOption === opt;
              const isCorrect = opt === currentQuizItem.meaningAr;

              let btnStyle = 'bg-slate-50 hover:bg-indigo-50 border-slate-200 text-slate-800';
              if (quizAnswered) {
                if (isCorrect) {
                  btnStyle = 'bg-emerald-500 text-white border-emerald-600 font-bold';
                } else if (isSelected) {
                  btnStyle = 'bg-rose-500 text-white border-rose-600 font-bold';
                }
              }

              return (
                <button
                  key={opt}
                  disabled={quizAnswered}
                  onClick={() => handleQuizAnswer(opt)}
                  className={`p-4 rounded-2xl border text-sm sm:text-base font-bold transition-all text-center cursor-pointer ${btnStyle}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {quizAnswered && (
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <span className="text-xs font-bold text-slate-600">
                {quizSelectedOption === currentQuizItem.meaningAr ? 'إجابة صحيحة وممتازة! 🎉' : 'إجابة غير صحيحة، تم توضيح الإجابة السليمة.'}
              </span>
              <button
                onClick={handleNextQuizQuestion}
                className="px-5 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <span>{quizIndex < quizItems.length - 1 ? 'السؤال التالي' : 'إنهاء الاختبار'}</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* MODE 4: Full Unit Dictionary View */}
      {activeMode === 'list' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">
          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث عن أي كلمة بالإنجليزية أو معناها بالعربية..."
              className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 bg-slate-50"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
            {filteredWords.map((item) => (
              <div
                key={item.word}
                className="p-4 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-white hover:border-indigo-300 hover:shadow-md transition-all space-y-2 group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-700 font-bold uppercase">
                    {item.partOfSpeech || 'word'}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakEnglish(item.word)}
                    className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-100 transition-colors cursor-pointer"
                    title="استمع للنطق"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                <div>
                  <h4 className="text-lg font-black text-slate-900 tracking-tight">{item.word}</h4>
                  <p className="text-sm font-bold text-indigo-700">{item.meaningAr}</p>
                </div>
                <p className="text-xs text-slate-500 font-serif line-clamp-2" dir="ltr">
                  "{item.example}"
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
