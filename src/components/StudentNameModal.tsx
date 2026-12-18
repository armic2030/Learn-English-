import React, { useState } from 'react';
import { Sparkles, User, ArrowLeft, Volume2, Check } from 'lucide-react';
import { playEncouragingVoice } from '../utils/audioUtils';

interface StudentNameModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentName?: string;
  onSaveName: (name: string) => void;
}

export const StudentNameModal: React.FC<StudentNameModalProps> = ({
  isOpen,
  onClose,
  currentName = '',
  onSaveName,
}) => {
  const [nameInput, setNameInput] = useState(currentName);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = nameInput.trim();
    if (clean) {
      onSaveName(clean);
      // Play brief encouraging greeting in female voice calling them by name!
      playEncouragingVoice(clean, 'bilingual');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 sm:p-8 space-y-6 text-center">
        {/* Decorative Icon */}
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-400 via-orange-500 to-indigo-600 p-0.5 mx-auto shadow-md">
          <div className="w-full h-full bg-white rounded-[14px] flex items-center justify-center text-amber-500">
            <Sparkles className="w-8 h-8 fill-amber-400" />
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-2xl font-black text-slate-900 tracking-tight">
            مرحباً بك يا بطل في SuperGoal 3! 🌟
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-xs mx-auto">
            اكتب اسمك الكريم حتى نناديك باسمك ونشجعك بصوت المعلمة أثناء حل التمارين والاختبارات!
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative text-right">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              ما اسمك الكريم؟ (بالعربية أو الإنجليزية)
            </label>
            <div className="relative">
              <User className="w-5 h-5 text-indigo-500 absolute right-3.5 top-3" />
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="مثال: أحمد / Sara / فهد / مريم"
                autoFocus
                required
                className="w-full pr-11 pl-4 py-3 rounded-2xl border border-slate-300 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 font-bold text-slate-800 text-sm sm:text-base outline-hidden transition-all shadow-xs"
              />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-100 flex items-center gap-2.5 text-xs text-indigo-900 text-right">
            <Volume2 className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>
              ستقوم المعلمة بنطق اسمك عند كل إجابة صحيحة: <span className="font-bold text-indigo-700">"Well done {nameInput || '...'}! أحسنت!"</span>
            </span>
          </div>

          <div className="pt-2 flex items-center justify-center gap-3">
            <button
              type="submit"
              disabled={!nameInput.trim()}
              className={`w-full py-3.5 rounded-2xl font-black text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer ${
                nameInput.trim()
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white hover:shadow-lg scale-100 hover:scale-101'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span>انطلق للتعلم والتدريب</span>
              <Check className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
