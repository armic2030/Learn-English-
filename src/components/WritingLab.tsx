import React, { useState } from 'react';
import {
  PenTool,
  Sparkles,
  Send,
  RotateCcw,
  CheckCircle2,
  Lightbulb,
  Award,
} from 'lucide-react';
import { WritingPrompt } from '../types';
import { evaluateWriting, WritingEvaluationResult } from '../services/geminiService';
import { soundEffects } from '../utils/audioUtils';
import confetti from 'canvas-confetti';

interface WritingLabProps {
  prompts: WritingPrompt[];
  unitTitle: string;
  onReward: (xp: number, skill: 'writing') => void;
  soundEnabled: boolean;
}

export const WritingLab: React.FC<WritingLabProps> = ({
  prompts,
  unitTitle,
  onReward,
  soundEnabled,
}) => {
  const [currentPromptIndex, setCurrentPromptIndex] = useState(0);
  const [textInput, setTextInput] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evalResult, setEvalResult] = useState<WritingEvaluationResult | null>(null);

  const currentPrompt = prompts[currentPromptIndex] || prompts[0];

  const handleSubmit = async () => {
    if (!textInput.trim() || isEvaluating) return;
    setIsEvaluating(true);

    const result = await evaluateWriting(
      currentPrompt.instruction,
      textInput,
      currentPrompt.targetGrammar,
      unitTitle
    );

    setEvalResult(result);
    setIsEvaluating(false);

    if (result.score >= 70) {
      if (soundEnabled) soundEffects.playSuccess();
      confetti({ particleCount: 35, spread: 60 });
      onReward(result.xpAwarded || 25, 'writing');
    } else {
      if (soundEnabled) soundEffects.playClick();
      onReward(15, 'writing');
    }
  };

  const handleReset = () => {
    setTextInput('');
    setEvalResult(null);
  };

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl p-6 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-bold backdrop-blur-xs">
              مختبر الكتابة والقواعد الذكي
            </span>
            <span className="text-xs text-purple-100 font-medium">{unitTitle}</span>
          </div>
          <h2 className="text-2xl font-black tracking-tight">{currentPrompt.title} ✍️</h2>
          <p className="text-purple-100 text-sm mt-1">{currentPrompt.titleAr}</p>
        </div>

        <div className="px-3.5 py-1.5 rounded-xl bg-white/15 backdrop-blur-xs text-xs font-bold text-purple-100">
          التركيز: {currentPrompt.targetGrammar}
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
        {/* Instruction Card */}
        <div className="p-4 rounded-xl bg-purple-50/60 border border-purple-100 space-y-2">
          <div className="font-bold text-sm text-purple-900">المهمة المطلوبة:</div>
          <p className="text-sm text-slate-800 font-medium dir-ltr text-left">
            {currentPrompt.instruction}
          </p>
          <p className="text-xs text-slate-600">
            {currentPrompt.instructionAr}
          </p>

          {/* Hints list */}
          <div className="pt-2 flex flex-wrap gap-2">
            {currentPrompt.hints.map((hint, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-purple-200 text-purple-800 text-[11px] font-semibold"
              >
                <Lightbulb className="w-3 h-3 text-purple-600" />
                <span>{hint}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Textarea Editor */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>اكتب إجابتك بالإنجليزية في الصندوق أدناه:</span>
            <span>{textInput.split(/\s+/).filter(Boolean).length} كلمات</span>
          </div>

          <textarea
            id="writing-input-textarea"
            rows={4}
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            disabled={isEvaluating}
            placeholder="Write your response in clear English here..."
            className="w-full p-4 rounded-xl border border-slate-300 focus:outline-hidden focus:border-purple-600 text-slate-900 text-base leading-relaxed dir-ltr text-left font-sans shadow-inner"
          />
        </div>

        {/* Sample Answer Collapse */}
        <details className="text-xs text-slate-500 cursor-pointer group">
          <summary className="font-bold text-purple-700 hover:text-purple-800 select-none">
            💡 اضغط هنا للاطلاع على نموذج إجابة استرشادي (Sample Answer)
          </summary>
          <div className="mt-2 p-3 rounded-lg bg-slate-50 border border-slate-200 font-mono text-slate-800 dir-ltr text-left">
            "{currentPrompt.sampleAnswer}"
          </div>
        </details>

        {/* Evaluation Output */}
        {evalResult && (
          <div
            id="writing-eval-card"
            className="p-5 rounded-2xl bg-gradient-to-b from-indigo-50/70 to-purple-50/70 border border-indigo-200 space-y-4 animate-in fade-in duration-200"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-purple-600 text-white font-black text-lg flex items-center justify-center shadow-xs">
                  {evalResult.score}%
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">
                    {evalResult.score >= 70 ? 'تقييم ممتاز وموفق! (+25 XP)' : 'تقييم جيد وبحاجة لبعض التحسين'}
                  </h4>
                  <p className="text-xs text-slate-600">{evalResult.feedback}</p>
                </div>
              </div>
            </div>

            {/* Improved Version */}
            {evalResult.improvedSentence && (
              <div className="p-3.5 rounded-xl bg-white border border-indigo-100 text-xs space-y-1">
                <span className="font-bold text-indigo-900 block">الصياغة المقترحة المحسنة:</span>
                <p className="dir-ltr text-left text-indigo-950 font-medium">
                  "{evalResult.improvedSentence}"
                </p>
              </div>
            )}

            {/* Corrections details if any */}
            {evalResult.corrections && evalResult.corrections.length > 0 && (
              <div className="space-y-1 text-xs">
                <span className="font-bold text-purple-900">ملاحظات تصحيحية دقيقة:</span>
                <ul className="list-disc list-inside space-y-1 text-slate-700">
                  {evalResult.corrections.map((corr, idx) => (
                    <li key={idx}>
                      <span className="font-semibold text-rose-700">"{corr.original}"</span> ➔{' '}
                      <span className="font-semibold text-emerald-700">"{corr.suggestion}"</span>:{' '}
                      {corr.reason}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Action buttons */}
        <div className="pt-2 flex items-center justify-between border-t border-slate-100">
          <button
            id="reset-writing-btn"
            onClick={handleReset}
            className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>مسح وكتابة جديدة</span>
          </button>

          <button
            id="submit-writing-btn"
            onClick={handleSubmit}
            disabled={!textInput.trim() || isEvaluating}
            className={`px-6 py-2.5 rounded-xl font-bold text-sm shadow-sm transition-all flex items-center gap-2 ${
              textInput.trim() && !isEvaluating
                ? 'bg-purple-600 hover:bg-purple-700 text-white cursor-pointer hover:shadow-md'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>{isEvaluating ? 'جاري تقييم النص بالذكاء الاصطناعي...' : 'تقييم النص بواسطة AI'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
