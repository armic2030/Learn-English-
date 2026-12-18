import React, { useState } from 'react';
import {
  X,
  Phone,
  User,
  Share2,
  Copy,
  Check,
  Smartphone,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  Link,
} from 'lucide-react';
import { soundEffects } from '../utils/audioUtils';

interface StudentLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentName?: string;
  currentPhone?: string;
  onSaveProfile: (name: string, phone: string) => void;
}

export const StudentLoginModal: React.FC<StudentLoginModalProps> = ({
  isOpen,
  onClose,
  currentName = '',
  currentPhone = '',
  onSaveProfile,
}) => {
  const [name, setName] = useState(currentName);
  const [phone, setPhone] = useState(currentPhone);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedDirectLink, setCopiedDirectLink] = useState(false);

  if (!isOpen) return null;

  // Base shared URL without AI Studio frame
  const baseSharedUrl = window.location.origin + window.location.pathname;

  // Direct student link with query parameters
  const studentDirectLink = `${baseSharedUrl}?name=${encodeURIComponent(name || 'طالب')}&phone=${encodeURIComponent(phone || '')}`;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSaveProfile(name.trim(), phone.trim());
      soundEffects.playCorrect();
      onClose();
    }
  };

  const handleCopyGeneralLink = () => {
    navigator.clipboard.writeText(baseSharedUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyStudentLink = () => {
    navigator.clipboard.writeText(studentDirectLink);
    setCopiedDirectLink(true);
    setTimeout(() => setCopiedDirectLink(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative overflow-hidden max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute left-4 top-4 p-2 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-2 mb-6">
          <div className="w-12 h-12 bg-indigo-100 text-indigo-700 rounded-2xl flex items-center justify-center mx-auto mb-2">
            <Smartphone className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-black text-slate-900">تسجيل الدخول ومشاركة الرابط المباشر</h3>
          <p className="text-xs text-slate-500">
            أدخل بيانات الطالب لحفظ تقدمه وإصدار رابط مخصص للمشاركة المباشرة عبر الواتساب أو تيليجرام.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5 text-right">
            <label className="text-xs font-bold text-slate-700 block">اسم الطالب / الطالبة:</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: سلمان العتيبي أو Sarah"
                className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="space-y-1.5 text-right">
            <label className="text-xs font-bold text-slate-700 block">رقم الجوال أو كود الطالب (اختياري):</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="05XXXXXXXX أو المعرف الدراسي"
                className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                dir="ltr"
              />
            </div>
            <span className="text-[10px] text-slate-400 block">
              يُستخدم رقم الجوال لربط ومزامنة سجل تقدم الطالب على جهازه وهاتفه.
            </span>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition-all shadow-md active:scale-98 cursor-pointer flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>حفظ بيانات الطالب والدخول</span>
          </button>
        </form>

        {/* Share Section */}
        <div className="mt-6 pt-6 border-t border-slate-100 space-y-4">
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Share2 className="w-4 h-4 text-indigo-600" />
                <span className="text-xs font-bold text-slate-800">رابط التطبيق المباشر النظيف (للمشاركة العامة)</span>
              </div>
              <button
                onClick={handleCopyGeneralLink}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 cursor-pointer bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-2xs"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-600">تم النسخ!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>نسخ</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              هذا الرابط يفتح التطبيق بكامل شاشته للمستخدمين والطلاب مباشرةً.
            </p>
            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 space-y-1">
              <div className="font-bold flex items-center gap-1">
                <span>💡 ملاحظة مهمة جداً ليعمل الرابط مع الطلاب:</span>
              </div>
              <p className="leading-relaxed">
                لكي يفتح الرابط مع الطلاب بدون شاشة بيضاء أو خطأ، تأكد من الضغط على زر <strong className="text-amber-950">"Share"</strong> في الزاوية العلوية لمنصة Google AI Studio ثم النقر على <strong className="text-amber-950">"Publish" (نشر)</strong> لتفعيل الرابط العام.
              </p>
            </div>
          </div>

          {/* Direct link with student name & phone */}
          {name && (
            <div className="bg-indigo-50/70 rounded-2xl p-4 border border-indigo-100 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Link className="w-4 h-4 text-indigo-700" />
                  <span className="text-xs font-bold text-indigo-950">
                    رابط الدخول المباشر المخصص لـ ({name}):
                  </span>
                </div>
                <button
                  onClick={handleCopyStudentLink}
                  className="text-xs text-white bg-indigo-600 hover:bg-indigo-700 font-bold flex items-center gap-1 cursor-pointer px-3 py-1 rounded-lg shadow-2xs"
                >
                  {copiedDirectLink ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>تم النسخ!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>نسخ الرابط</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-[11px] text-indigo-700 font-mono break-all line-clamp-1" dir="ltr">
                {studentDirectLink}
              </p>
              <span className="text-[10px] text-indigo-600 block">
                عندما يفتح الطالب هذا الرابط من هاتفه سيسجل الدخول باسمه ورقم جواله تلقائياً!
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
