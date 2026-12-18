import React, { useState } from 'react';
import {
  Headphones,
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  Gauge,
  Sparkles,
} from 'lucide-react';
import { ListeningExercise } from '../types';
import { soundEffects, speakEnglish, stopSpeaking } from '../utils/audioUtils';
import confetti from 'canvas-confetti';

interface ListeningLabProps {
  exercises: ListeningExercise[];
  unitTitle: string;
  onReward: (xp: number, skill: 'listening') => void;
  soundEnabled: boolean;
}

export const ListeningLab: React.FC<ListeningLabProps> = ({
  exercises,
  unitTitle,
  onReward,
  soundEnabled,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(0.9);
  const [isPlaying, setIsPlaying] = useState(false);

  const currentEx = exercises[currentIndex] || exercises[0];

  const handlePlayAudio = () => {
    if (isPlaying) {
      stopSpeaking();
      setIsPlaying(false);
      return;
    }

    setIsPlaying(true);
    speakEnglish(currentEx.audioText, playbackSpeed, () => {
      setIsPlaying(false);
    });
  };

  const handleSelectOption = (idx: number) => {
    if (isAnswered) return;
    setSelectedAnswer(idx);
  };

  const handleCheck = () => {
    if (selectedAnswer === null || isAnswered) return;
    setIsAnswered(true);

    const isCorrect = selectedAnswer === currentEx.correctAnswer;
    if (isCorrect) {
      if (soundEnabled) soundEffects.playSuccess();
      confetti({
        particleCount: 30,
        spread: 50,
        origin: { y: 0.7 },
      });
      onReward(25, 'listening');
    } else {
      if (soundEnabled) soundEffects.playError();
    }
  };

  const handleNext = () => {
    stopSpeaking();
    setIsPlaying(false);
    if (currentIndex < exercises.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      setCurrentIndex(0);
    }
    setSelectedAnswer(null);
    setIsAnswered(false);
    setShowTranscript(false);
  };

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-sky-600 to-indigo-600 rounded-2xl p-6 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-bold backdrop-blur-xs">
              تحدي الاستماع والفهم الصوتي
            </span>
            <span className="text-xs text-sky-100 font-medium">{unitTitle}</span>
          </div>
          <h2 className="text-2xl font-black tracking-tight">Listening Challenge 🎧</h2>
          <p className="text-sky-100 text-sm mt-1">
            استمع بدقة إلى المقطع الصوتي المسجل، ثم أجب عن السؤال لاختبار فهمك المسموع.
          </p>
        </div>

        <div className="text-left bg-white/15 px-4 py-2 rounded-xl backdrop-blur-xs text-xs font-bold text-sky-100">
          تمرين {currentIndex + 1} من {exercises.length}
        </div>
      </div>

      {/* Main Listening Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
        {/* Audio Player Bar */}
        <div className="p-6 rounded-2xl bg-gradient-to-b from-sky-50 to-indigo-50/30 border border-sky-100 flex flex-col items-center justify-center space-y-4 text-center">
          <p className="text-sm font-semibold text-slate-700 max-w-md">
            {currentEx.promptAr}
          </p>

          <div className="flex items-center gap-3">
            <button
              id="listen-play-btn"
              onClick={handlePlayAudio}
              className={`px-6 py-3 rounded-full font-bold text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer ${
                isPlaying
                  ? 'bg-rose-600 text-white animate-pulse'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white hover:scale-105'
              }`}
            >
              <Play className={`w-5 h-5 ${isPlaying ? 'fill-white' : ''}`} />
              <span>{isPlaying ? 'إيقاف المقطع' : 'تشغيل المقطع الصوتي'}</span>
            </button>

            {/* Speed Control */}
            <div className="flex items-center gap-1 bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600">
              <Gauge className="w-3.5 h-3.5 text-indigo-500" />
              <span>السرعة:</span>
              <button
                onClick={() => setPlaybackSpeed(playbackSpeed === 0.75 ? 0.95 : playbackSpeed === 0.95 ? 1.15 : 0.75)}
                className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors font-mono"
              >
                {playbackSpeed}x
              </button>
            </div>
          </div>

          {/* Transcript Toggle */}
          <button
            id="toggle-transcript-btn"
            onClick={() => setShowTranscript(!showTranscript)}
            className="text-xs text-slate-500 hover:text-indigo-600 font-semibold flex items-center gap-1.5 transition-colors"
          >
            {showTranscript ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>{showTranscript ? 'إخفاء النص المكتوب (Script)' : 'إظهار النص المكتوب للمساعدة'}</span>
          </button>

          {showTranscript && (
            <div className="w-full p-4 rounded-xl bg-white border border-sky-200 text-sm text-slate-800 dir-ltr text-left leading-relaxed animate-in fade-in duration-150">
              "{currentEx.audioText}"
            </div>
          )}
        </div>

        {/* Question & Options */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-slate-900 dir-ltr text-left">
            Q: {currentEx.question}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentEx.options.map((opt, idx) => {
              const isSelected = selectedAnswer === idx;
              const isCorrect = idx === currentEx.correctAnswer;

              let btnStyle = 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800';
              if (isSelected) {
                btnStyle = 'bg-indigo-50 border-indigo-400 text-indigo-900 ring-2 ring-indigo-200 font-bold';
              }
              if (isAnswered) {
                if (isCorrect) {
                  btnStyle = 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold ring-2 ring-emerald-200';
                } else if (isSelected && !isCorrect) {
                  btnStyle = 'bg-rose-50 border-rose-400 text-rose-900 font-bold ring-2 ring-rose-200';
                }
              }

              return (
                <button
                  key={idx}
                  id={`listening-opt-${idx}`}
                  onClick={() => handleSelectOption(idx)}
                  disabled={isAnswered}
                  className={`p-4 rounded-xl border text-sm text-left dir-ltr transition-all cursor-pointer ${btnStyle}`}
                >
                  <div className="flex items-center justify-between">
                    <span>{opt}</span>
                    {isAnswered && isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    )}
                    {isAnswered && isSelected && !isCorrect && (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Feedback Details */}
        {isAnswered && (
          <div
            className={`p-4 rounded-xl border text-xs space-y-1 animate-in fade-in duration-150 ${
              selectedAnswer === currentEx.correctAnswer
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            <div className="font-bold text-sm">
              {selectedAnswer === currentEx.correctAnswer ? 'إجابة صحيحة وممتازة! (+25 XP)' : 'إجابة غير صحيحة'}
            </div>
            <p className="dir-ltr text-left font-medium">{currentEx.explanation}</p>
          </div>
        )}

        {/* Bottom Actions */}
        <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
          {!isAnswered ? (
            <button
              id="check-listening-btn"
              onClick={handleCheck}
              disabled={selectedAnswer === null}
              className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all shadow-sm ${
                selectedAnswer !== null
                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer hover:shadow-md'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              تأكيد الإجابة
            </button>
          ) : (
            <button
              id="next-listening-btn"
              onClick={handleNext}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-sm hover:shadow-md transition-all cursor-pointer"
            >
              السؤال التالي
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
