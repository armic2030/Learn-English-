import React, { useState } from 'react';
import {
  GraduationCap,
  ShieldCheck,
  User,
  KeyRound,
  School,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Lock,
} from 'lucide-react';
import { soundEffects, playEncouragingVoice } from '../utils/audioUtils';

interface RoleSelectionModalProps {
  isOpen: boolean;
  onSelectRole: (role: 'student' | 'teacher', studentData?: { name: string; phone?: string; section?: string }) => void;
  currentName?: string;
  teacherPin?: string;
}

export const RoleSelectionModal: React.FC<RoleSelectionModalProps> = ({
  isOpen,
  onSelectRole,
  currentName = '',
  teacherPin = '271617',
}) => {
  const [selectedRole, setSelectedRole] = useState<'student' | 'teacher'>('student');
  
  // Student registration inputs
  const [studentName, setStudentName] = useState(currentName);
  const [studentPhone, setStudentPhone] = useState('');
  const [studentSection, setStudentSection] = useState('3/1');
  const [studentError, setStudentError] = useState('');

  // Teacher PIN input
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  // Welcome banner state upon student or teacher login
  const [welcomeName, setWelcomeName] = useState('');
  const [isTeacherWelcome, setIsTeacherWelcome] = useState(false);

  // Sync currentName prop if passed
  React.useEffect(() => {
    if (currentName && !studentName) {
      setStudentName(currentName);
    }
  }, [currentName]);

  if (!isOpen) return null;

  const handleTeacherSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === teacherPin || pinInput.trim() === '271617') {
      soundEffects.playCorrect();
      setIsTeacherWelcome(true);
      setTimeout(() => {
        onSelectRole('teacher');
      }, 1400);
    } else {
      setPinError(true);
      soundEffects.playIncorrect();
    }
  };

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = studentName.trim();
    if (!cleanName || cleanName.length < 2) {
      setStudentError('يرجى كتابة اسم الطالب بوضوح (حرفين على الأقل) للدخول إلى المنصة.');
      soundEffects.playIncorrect();
      return;
    }

    setWelcomeName(cleanName);
    soundEffects.playCorrect();
    playEncouragingVoice(cleanName, 'bilingual');

    // Proceed after friendly greeting animation
    setTimeout(() => {
      onSelectRole('student', {
        name: cleanName,
        phone: studentPhone.trim(),
        section: studentSection.trim(),
      });
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative overflow-hidden text-right">
        {/* Decorative Top Gradient Bar */}
        <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-indigo-600 via-violet-600 to-amber-500" />

        {/* Welcome Splash Screen when Student or Teacher Submits */}
        {welcomeName ? (
          <div className="py-10 text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-20 h-20 bg-gradient-to-tr from-emerald-500 to-teal-600 text-white rounded-3xl flex items-center justify-center mx-auto shadow-xl shadow-emerald-200">
              <Sparkles className="w-10 h-10 animate-spin" />
            </div>
            <div className="space-y-1">
              <h3 className="text-2xl font-black text-slate-900">
                أهلاً وسهلاً بك يا بطل 🌟
              </h3>
              <p className="text-xl font-extrabold text-indigo-700">
                {welcomeName}
              </p>
              <p className="text-xs text-slate-500 mt-2">
                جاري إعداد بيئة التعلم التفاعلية واختبارات المنهج الخاصة بك...
              </p>
            </div>
          </div>
        ) : isTeacherWelcome ? (
          <div className="py-10 text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-20 h-20 bg-gradient-to-tr from-indigo-900 to-indigo-700 text-white rounded-3xl flex items-center justify-center mx-auto shadow-xl">
              <ShieldCheck className="w-10 h-10 text-amber-300 animate-pulse" />
            </div>
            <div className="space-y-1">
              <h3 className="text-2xl font-black text-slate-900">
                مرحباً بك يا أستاذنا الفاضل 👨‍🏫
              </h3>
              <p className="text-base font-extrabold text-indigo-700">
                الأستاذ أحمد رضوان | المشرف العام
              </p>
              <p className="text-xs text-slate-500 mt-2">
                جاري فتح لوحة التحكم الشاملة للدرجات والواجبات وإدارة الوحدات...
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Top Header */}
            <div className="text-center space-y-2 mb-6">
              <div className="w-14 h-14 bg-gradient-to-tr from-indigo-600 to-violet-600 text-white rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-indigo-200">
                <School className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-black text-slate-900">
                بوابة الدخول | Super Goal 3
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                يرجى تسجيل الدخول لبدء المذاكرة وحفظ نتائجك وإنجازاتك
              </p>
            </div>

            {/* Role Switch Tabs (Student by default, Teacher requires secret PIN) */}
            <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-100 rounded-2xl mb-6">
              <button
                type="button"
                onClick={() => {
                  setSelectedRole('student');
                  setPinError(false);
                }}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  selectedRole === 'student'
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                <span>دخول الطالب</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedRole('teacher')}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  selectedRole === 'teacher'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Lock className="w-4 h-4" />
                <span>دخول المعلم 🔐</span>
              </button>
            </div>

            {/* Student Registration Form */}
            {selectedRole === 'student' && (
              <form onSubmit={handleStudentSubmit} className="space-y-4 animate-in fade-in">
                <div className="bg-indigo-50/70 border border-indigo-100 rounded-2xl p-4 text-center">
                  <div className="w-10 h-10 bg-indigo-100 text-indigo-700 rounded-xl flex items-center justify-center mx-auto mb-2">
                    <User className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">تسجيل بيانات الطالب للدخول</h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    اكتب اسمك لتظهر نتائجك في كشف المعلم ويتم الترحيب بك بصوت المعلمة!
                  </p>
                </div>

                <div className="space-y-1.5 text-right">
                  <label className="text-xs font-bold text-slate-700 block">
                    اسم الطالب الثلاثي أو الثنائي: <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={studentName}
                    onChange={(e) => {
                      setStudentName(e.target.value);
                      setStudentError('');
                    }}
                    placeholder="مثال: عبد الله أحمد أو فهد خالد"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-right font-semibold"
                  />
                  {studentError && (
                    <div className="flex items-center gap-1 text-red-600 text-xs">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{studentError}</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 text-right">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">الفصل / الشعبة:</label>
                    <select
                      value={studentSection}
                      onChange={(e) => setStudentSection(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 bg-white"
                    >
                      <option value="3/1">ثالث متوسط / 1</option>
                      <option value="3/2">ثالث متوسط / 2</option>
                      <option value="3/3">ثالث متوسط / 3</option>
                      <option value="3/4">ثالث متوسط / 4</option>
                      <option value="شعبة الموهوبين">شعبة الموهوبين</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">رقم الجوال أو الكود:</label>
                    <input
                      type="tel"
                      value={studentPhone}
                      onChange={(e) => setStudentPhone(e.target.value)}
                      placeholder="05XXXXXXXX"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-left"
                      dir="ltr"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm rounded-xl shadow-lg shadow-indigo-200 transition-all cursor-pointer flex items-center justify-center gap-2 mt-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>دخول المنصة وحفظ ملفي 🚀</span>
                </button>
              </form>
            )}

            {/* Teacher Authentication Form */}
            {selectedRole === 'teacher' && (
              <form onSubmit={handleTeacherSubmit} className="space-y-4 animate-in fade-in">
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-center">
                  <div className="w-10 h-10 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center mx-auto mb-2">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">تسجيل دخول المعلم المشرف 🔐</h3>
                  <p className="text-xs text-slate-600 mt-1">
                    أدخل الرمز السري الخاص بالمعلم للوصول إلى لوحة التحكم والتحليل.
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 block text-right">
                    الرمز السري (Teacher PIN):
                  </label>
                  <input
                    type="password"
                    required
                    autoFocus
                    value={pinInput}
                    onChange={(e) => {
                      setPinInput(e.target.value);
                      setPinError(false);
                    }}
                    placeholder="أدخل الرمز السري للمعلم..."
                    className={`w-full text-center tracking-widest text-lg font-mono py-3 px-4 rounded-xl border ${
                      pinError ? 'border-red-500 bg-red-50' : 'border-slate-300 bg-slate-50'
                    } focus:outline-hidden focus:ring-2 focus:ring-emerald-500`}
                  />
                  {pinError && (
                    <div className="flex items-center gap-1 text-red-600 text-xs justify-center">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>الرمز السري غير صحيح! يرجى مراجعة المعلم المشرف.</span>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm rounded-xl shadow-lg shadow-emerald-200 transition-all cursor-pointer flex items-center justify-center gap-2 mt-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>دخول لوحة تحكم المعلم</span>
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
};

