import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Volume2,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Sparkles,
  Languages,
  Bookmark,
} from 'lucide-react';
import { ReadingPassage, VocabularyItem } from '../types';
import { soundEffects, speakEnglish, stopSpeaking, playEncouragingVoice } from '../utils/audioUtils';
import confetti from 'canvas-confetti';

interface ReadingSectionProps {
  passage: ReadingPassage;
  passages?: ReadingPassage[];
  vocabulary: VocabularyItem[];
  unitTitle: string;
  unitNumber?: number;
  teacherAssignments?: import('../types').TeacherAssignment[];
  onReward: (xp: number, skill: 'reading') => void;
  soundEnabled: boolean;
  studentName?: string;
}

export const ReadingSection: React.FC<ReadingSectionProps> = ({
  passage,
  passages,
  vocabulary,
  unitTitle,
  unitNumber = 1,
  teacherAssignments = [],
  onReward,
  soundEnabled,
  studentName,
}) => {
  const allPassages: ReadingPassage[] =
    passages && passages.length > 0 ? passages : [passage];

  const [activePassageIdx, setActivePassageIdx] = useState(0);
  const currentPassage = allPassages[activePassageIdx] || passage;

  const [showArabic, setShowArabic] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [selectedWord, setSelectedWord] = useState<VocabularyItem | null>(null);

  useEffect(() => {
    setSelectedAnswers({});
    setSubmitted(false);
    stopSpeaking();
  }, [activePassageIdx, passage.id]);

  const handleSelect = (questionId: string, optionIdx: number) => {
    if (submitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleSubmit = () => {
    if (submitted) return;
    setSubmitted(true);

    let correctCount = 0;
    currentPassage.comprehensionQuestions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        correctCount++;
      }
    });

    if (correctCount === currentPassage.comprehensionQuestions.length) {
      if (soundEnabled) {
        soundEffects.playSuccess();
        playEncouragingVoice(studentName, 'bilingual');
      }
      confetti({ particleCount: 40, spread: 60 });
      onReward(30, 'reading');
    } else {
      onReward(15, 'reading');
      if (soundEnabled) soundEffects.playClick();
    }
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setSubmitted(false);
  };

  const readingAssignments = teacherAssignments.filter(
    (a) => a.type === 'book_reading_exam' && (!a.unitTarget || a.unitTarget === unitNumber)
  );

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Teacher Assigned Book Pages Mission Banner */}
      {readingAssignments.length > 0 && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white shadow-lg space-y-2 border border-amber-300 animate-in fade-in">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center font-bold">
                <BookOpen className="w-5 h-5 text-white" />
              </span>
              <div>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-white text-orange-900 uppercase">
                  تكليف قراءة من المعلم أحمد رضوان
                </span>
                <h4 className="text-base font-black">
                  {readingAssignments[0].titleAr}
                </h4>
              </div>
            </div>
            {readingAssignments[0].bookPageRange && (
              <span className="text-xs font-black px-3 py-1 rounded-xl bg-black/20 text-white border border-white/30">
                📖 {readingAssignments[0].bookPageRange}
              </span>
            )}
          </div>
          <p className="text-xs text-amber-50 leading-relaxed font-medium">
            {readingAssignments[0].description ||
              'المطلوب: افتح كتابك على الصفحات المحددة واقرأ القطعة قراءة واعية، ثم حل أسئلة الاستيعاب والاختبار التقييمي أدناه.'}
          </p>
        </div>
      )}

      {/* Passage Switcher if multiple passages exist */}
      {allPassages.length > 1 && (
        <div className="flex items-center gap-2 p-1.5 bg-slate-100/80 rounded-2xl border border-slate-200 overflow-x-auto">
          <div className="flex items-center gap-1.5 px-3 text-xs font-bold text-slate-500 shrink-0">
            <Bookmark className="w-3.5 h-3.5 text-indigo-600" />
            <span>قطع القراءة بالوحدة ({allPassages.length}):</span>
          </div>
          {allPassages.map((p, idx) => (
            <button
              key={p.id || idx}
              onClick={() => setActivePassageIdx(idx)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                activePassageIdx === idx
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
              }`}
            >
              القطعة {idx + 1}: {p.title}
            </button>
          ))}
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl p-6 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-bold backdrop-blur-xs">
              القراءة وفهم المقروء • القطعة {activePassageIdx + 1}
            </span>
            <span className="text-xs text-emerald-100 font-medium">{unitTitle}</span>
          </div>
          <h2 className="text-2xl font-black tracking-tight">{currentPassage.title} 📖</h2>
          <p className="text-emerald-100 text-sm mt-1">{currentPassage.titleAr}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="read-aloud-btn"
            onClick={() => speakEnglish(currentPassage.content.slice(0, 400))}
            className="px-4 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            title="استمع إلى قراءة النص بصوت ناطق"
          >
            <Volume2 className="w-4 h-4" />
            <span>استماع للنص</span>
          </button>

          <button
            id="toggle-ar-trans-btn"
            onClick={() => setShowArabic(!showArabic)}
            className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer ${
              showArabic ? 'bg-white text-emerald-900 shadow-xs' : 'bg-white/20 hover:bg-white/30 text-white'
            }`}
          >
            <Languages className="w-4 h-4" />
            <span>{showArabic ? 'إخفاء الترجمة' : 'عرض الترجمة'}</span>
          </button>
        </div>
      </div>

      {/* Vocabulary Glossary Cards */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
          <Sparkles className="w-4 h-4 text-emerald-600" />
          <span>مفردات الدرس البارزة (اضغط على أي كلمة للاستماع لنطقها)</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
          {vocabulary.map((v, idx) => (
            <button
              key={idx}
              onClick={() => {
                setSelectedWord(v);
                speakEnglish(v.word);
              }}
              className={`p-3 rounded-xl border text-right transition-all cursor-pointer ${
                selectedWord?.word === v.word
                  ? 'bg-emerald-50 border-emerald-400 shadow-xs'
                  : 'bg-slate-50 hover:bg-emerald-50/50 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-slate-900 dir-ltr">{v.word}</span>
                <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
              </div>
              <div className="text-xs text-slate-600 font-medium mt-1">{v.meaningAr}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Passage Text */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="prose max-w-none text-slate-800 leading-loose text-base sm:text-lg dir-ltr text-left font-serif whitespace-pre-line">
          {passage.content}
        </div>

        {showArabic && passage.translationAr && (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700 leading-relaxed animate-in fade-in duration-150">
            <span className="font-bold text-emerald-800 block mb-1">الترجمة العربية التوضيحية:</span>
            {passage.translationAr}
          </div>
        )}
      </div>

      {/* Comprehension Questions */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-emerald-600" />
          <span>أسئلة الاستيعاب وفهم المقروء (Comprehension Questions)</span>
        </h3>

        <div className="space-y-6">
          {passage.comprehensionQuestions.map((q, qIdx) => {
            const selected = selectedAnswers[q.id];
            return (
              <div key={q.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="font-bold text-sm text-slate-900 dir-ltr text-left">
                  {qIdx + 1}. {q.question}
                </div>
                {q.questionAr && (
                  <div className="text-xs text-slate-500">{q.questionAr}</div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = selected === optIdx;
                    const isCorrect = optIdx === q.correctAnswer;

                    let btnStyle = 'bg-white border-slate-200 hover:border-slate-300 text-slate-800';
                    if (isSelected) {
                      btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold ring-1 ring-emerald-300';
                    }
                    if (submitted) {
                      if (isCorrect) {
                        btnStyle = 'bg-emerald-100 border-emerald-500 text-emerald-900 font-bold';
                      } else if (isSelected && !isCorrect) {
                        btnStyle = 'bg-rose-100 border-rose-400 text-rose-900 font-bold';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        onClick={() => handleSelect(q.id, optIdx)}
                        disabled={submitted}
                        className={`p-3 rounded-xl border text-sm text-left dir-ltr transition-all cursor-pointer ${btnStyle}`}
                      >
                        <div className="flex items-center justify-between">
                          <span>{opt}</span>
                          {submitted && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                          {submitted && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <p className="text-xs text-slate-600 dir-ltr text-left pt-1">
                    <span className="font-bold">Explanation: </span>
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Submit or Reset */}
        <div className="pt-2 flex justify-end gap-3 border-t border-slate-100">
          {!submitted ? (
            <button
              id="submit-reading-answers"
              onClick={handleSubmit}
              disabled={Object.keys(selectedAnswers).length < passage.comprehensionQuestions.length}
              className={`px-6 py-2.5 rounded-xl font-bold text-sm shadow-sm transition-all ${
                Object.keys(selectedAnswers).length >= passage.comprehensionQuestions.length
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer hover:shadow-md'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              تصحيح إجاباتي (+30 XP)
            </button>
          ) : (
            <button
              id="reset-reading-answers"
              onClick={handleReset}
              className="px-6 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition-colors cursor-pointer"
            >
              إعادة حل الأسئلة
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
