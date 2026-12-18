import React, { useState, useEffect } from 'react';
import {
  Award,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowRight,
  BookOpen,
  FileText,
  RotateCcw,
  Sparkles,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Share2,
  Calendar,
  User,
} from 'lucide-react';
import { FULL_MOCK_EXAMS } from '../data/mockExamsData';
import { FullExamPaper, FullExamQuestion, TeacherAssignment } from '../types';
import { audioSynthesizer } from '../utils/audioUtils';

interface ComprehensiveExamsProps {
  onEarnXp?: (amount: number, reason: string) => void;
  onBackToRoadmap?: () => void;
  teacherAssignments?: TeacherAssignment[];
  studentName?: string;
}

export const ComprehensiveExams: React.FC<ComprehensiveExamsProps> = ({
  onEarnXp,
  onBackToRoadmap,
  teacherAssignments = [],
  studentName = '',
}) => {
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [examStarted, setExamStarted] = useState<boolean>(false);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [examSubmitted, setExamSubmitted] = useState<boolean>(false);
  const [sectionFilter, setSectionFilter] = useState<string>('all');
  const [flaggedQuestions, setFlaggedQuestions] = useState<Record<string, boolean>>({});

  const activeExam: FullExamPaper | undefined = FULL_MOCK_EXAMS.find(
    (e) => e.id === selectedExamId
  );

  // Timer logic
  useEffect(() => {
    let timer: any;
    if (examStarted && !examSubmitted && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            handleSubmitExam();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [examStarted, examSubmitted, timeLeft]);

  const handleStartExam = (exam: FullExamPaper) => {
    setSelectedExamId(exam.id);
    setTimeLeft(exam.timeMinutes * 60);
    setUserAnswers({});
    setFlaggedQuestions({});
    setCurrentQuestionIdx(0);
    setExamSubmitted(false);
    setExamStarted(true);
    setSectionFilter('all');
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (examSubmitted) return;
    setUserAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleToggleFlag = (questionId: string) => {
    setFlaggedQuestions((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  const handleSubmitExam = () => {
    if (!activeExam) return;
    setExamSubmitted(true);

    // Calculate marks
    let totalScore = 0;
    activeExam.questions.forEach((q) => {
      if (userAnswers[q.id] === q.correctAnswer) {
        totalScore += q.marks;
      }
    });

    const percentage = Math.round((totalScore / activeExam.totalMarks) * 100);
    if (percentage >= 70) {
      audioSynthesizer.playSuccess();
      if (onEarnXp) {
        onEarnXp(
          Math.min(200, totalScore * 5),
          `إنجاز امتحان رسمي: ${activeExam.titleAr} (${percentage}%)`
        );
      }
    } else {
      audioSynthesizer.playIncorrect();
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Section filtered questions
  const filteredQuestions = activeExam
    ? activeExam.questions.filter((q) => {
        if (sectionFilter === 'all') return true;
        return q.section === sectionFilter;
      })
    : [];

  const currentQ: FullExamQuestion | undefined =
    activeExam && activeExam.questions[currentQuestionIdx];

  // Grade calculation
  const calculateResults = () => {
    if (!activeExam) return { totalScore: 0, percentage: 0, passed: false, sectionScores: {} };

    let totalScore = 0;
    const sectionScores: Record<string, { earned: number; total: number }> = {};

    activeExam.questions.forEach((q) => {
      if (!sectionScores[q.section]) {
        sectionScores[q.section] = { earned: 0, total: 0 };
      }
      sectionScores[q.section].total += q.marks;

      if (userAnswers[q.id] === q.correctAnswer) {
        totalScore += q.marks;
        sectionScores[q.section].earned += q.marks;
      }
    });

    const percentage = Math.round((totalScore / activeExam.totalMarks) * 100);
    const passed = totalScore >= activeExam.passingMarks;

    return { totalScore, percentage, passed, sectionScores };
  };

  // 1. EXAM SELECTION SCREEN
  if (!activeExam || !examStarted) {
    return (
      <div id="comprehensive-exams-picker" className="max-w-6xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-800 text-white rounded-3xl p-6 sm:p-10 shadow-xl mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none -mr-24 -mt-24"></div>
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold tracking-wide uppercase">
                  مركز الامتحانات الرسمية والتقييم الشامل
                </span>
                <span className="px-2.5 py-0.5 bg-amber-400 text-amber-950 font-bold rounded-full text-xs flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  تصحيح بنموذج إجابة
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                امتحانات Super Goal 3 الشاملة
              </h1>
              <p className="text-indigo-100 text-sm sm:text-base mt-2 max-w-2xl leading-relaxed">
                نماذج امتحانات تحريرية كاملة بالدرجات ونموذج التصحيح التفصيلي؛ تشمل امتحانات لكل وحدة واختبارات عامة تغطي الكتاب كاملاً وفق المعايير الوزارية الرسمية.
              </p>
            </div>

            {onBackToRoadmap && (
              <button
                id="back-to-roadmap-btn"
                onClick={onBackToRoadmap}
                className="px-4 py-2.5 bg-white/15 hover:bg-white/25 border border-white/20 text-white rounded-xl text-sm font-medium transition flex items-center gap-2"
              >
                العودة للخريطة الدراسية
                <ArrowRight className="w-4 h-4 rotate-180" />
              </button>
            )}
          </div>
        </div>

        {/* Teacher Assigned Exams/Tasks Banner */}
        {teacherAssignments && teacherAssignments.length > 0 && (
          <div className="mb-8 p-4 sm:p-5 rounded-3xl bg-amber-50 border-2 border-amber-300 space-y-3 shadow-xs">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center font-black">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-amber-950">
                    تكليفات واختبارات المعلم المطلوبة منك 📝
                  </h3>
                  <p className="text-xs text-amber-800">
                    أشرف المعلم على وضع مهام محددة لك، يرجى إتمامها قبل الموعد المحدد.
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-200 text-amber-900">
                {teacherAssignments.filter(a => !a.completed).length} مهام نشطة
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {teacherAssignments
                .filter((a) => !a.targetStudentName || a.targetStudentName === studentName)
                .map((assign) => (
                  <div
                    key={assign.id}
                    className={`p-3.5 rounded-2xl border transition-all ${
                      assign.completed
                        ? 'bg-emerald-50/80 border-emerald-300 text-emerald-900'
                        : 'bg-white border-amber-200 shadow-2xs'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-amber-100 text-amber-900">
                        {assign.type === 'monthly_exam' ? 'اختبار شهري' : assign.type === 'weekly_quiz' ? 'اختبار أسبوعي' : 'تكليف إلزامي'}
                      </span>
                      {assign.targetStudentName && (
                        <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded flex items-center gap-1">
                          <User className="w-3 h-3" />
                          <span>خاص بك: {assign.targetStudentName}</span>
                        </span>
                      )}
                      {assign.dueDate && (
                        <span className="text-[10px] font-semibold text-slate-500">
                          ⏰ {assign.dueDate}
                        </span>
                      )}
                    </div>
                    <div className="font-bold text-xs text-slate-900">{assign.titleAr}</div>
                    {assign.description && (
                      <p className="text-[11px] text-slate-600 mt-1">{assign.description}</p>
                    )}
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Exams Grid */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-600" />
              نماذج الاختبارات المتاحة للتدريب
            </h2>
            <span className="text-xs text-slate-500 font-semibold">
              {FULL_MOCK_EXAMS.length} نماذج امتحانات معتمدة
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FULL_MOCK_EXAMS.map((exam) => {
              const isFinal = exam.type === 'final';
              const isMidterm = exam.type === 'midterm';

              return (
                <div
                  key={exam.id}
                  id={`exam-card-${exam.id}`}
                  className={`rounded-2xl border p-6 transition-all duration-200 flex flex-col justify-between relative overflow-hidden bg-white shadow-sm hover:shadow-md ${
                    isFinal
                      ? 'border-amber-300 ring-2 ring-amber-100/80'
                      : isMidterm
                      ? 'border-indigo-200'
                      : 'border-slate-200'
                  }`}
                >
                  {isFinal && (
                    <div className="absolute -top-3 -right-12 bg-amber-500 text-amber-950 font-extrabold text-[10px] tracking-wider uppercase py-1 px-12 rotate-45 shadow-sm">
                      شامل الكتاب
                    </div>
                  )}

                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                          isFinal
                            ? 'bg-amber-100 text-amber-900'
                            : isMidterm
                            ? 'bg-indigo-100 text-indigo-900'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {isFinal
                          ? 'الامتحان النهائي العام'
                          : isMidterm
                          ? 'الامتحان النصفي'
                          : 'امتحان وحدة دراسية'}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-slate-800 line-clamp-2">
                      {exam.titleAr}
                    </h3>
                    <p className="text-xs text-slate-500 font-mono mt-1 line-clamp-1">
                      {exam.title}
                    </p>

                    <p className="text-xs sm:text-sm text-slate-600 mt-3 line-clamp-3 leading-relaxed">
                      {exam.descriptionAr}
                    </p>

                    <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-3 gap-2 text-center">
                      <div className="bg-slate-50 p-2 rounded-xl">
                        <div className="text-[10px] text-slate-400 font-bold uppercase">الزمن</div>
                        <div className="text-xs font-bold text-slate-700 flex items-center justify-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3 text-slate-500" />
                          {exam.timeMinutes} دقيقة
                        </div>
                      </div>
                      <div className="bg-slate-50 p-2 rounded-xl">
                        <div className="text-[10px] text-slate-400 font-bold uppercase">الدرجة</div>
                        <div className="text-xs font-bold text-indigo-700 mt-0.5">
                          {exam.totalMarks} درجة
                        </div>
                      </div>
                      <div className="bg-slate-50 p-2 rounded-xl">
                        <div className="text-[10px] text-slate-400 font-bold uppercase">الأسئلة</div>
                        <div className="text-xs font-bold text-slate-700 mt-0.5">
                          {exam.questions.length} أسئلة
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6">
                    <button
                      id={`start-exam-${exam.id}`}
                      onClick={() => handleStartExam(exam)}
                      className={`w-full py-3 rounded-xl font-bold text-xs sm:text-sm transition flex items-center justify-center gap-2 shadow-sm ${
                        isFinal
                          ? 'bg-amber-600 hover:bg-amber-700 text-white'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                      }`}
                    >
                      <span>بدء الامتحان الآن</span>
                      <ArrowRight className="w-4 h-4 rotate-180" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // 2. EXAM REPORT & CORRECTION SCREEN
  if (examSubmitted) {
    const { totalScore, percentage, passed, sectionScores } = calculateResults();

    return (
      <div id="exam-results-screen" className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        {/* Results Header Card */}
        <div
          className={`rounded-3xl p-6 sm:p-10 text-white text-center shadow-xl relative overflow-hidden ${
            passed
              ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700'
              : 'bg-gradient-to-r from-rose-600 via-pink-600 to-orange-600'
          }`}
        >
          <div className="w-20 h-20 rounded-full bg-white/20 mx-auto flex items-center justify-center mb-4 backdrop-blur-md">
            <Award className="w-10 h-10 text-amber-300" />
          </div>

          <span className="px-3 py-1 bg-white/20 rounded-full text-xs font-bold uppercase tracking-wider">
            {passed ? 'نتيجة رسمية: اجتياز بتفوق' : 'نتيجة رسمية: بحاجة لمراجعة وتدريب إضافي'}
          </span>

          <h2 className="text-3xl sm:text-4xl font-extrabold mt-3">
            {totalScore} / {activeExam.totalMarks}
          </h2>
          <div className="text-lg font-bold text-white/90 mt-1">النسبة المئوية: {percentage}%</div>

          <p className="text-white/80 text-sm max-w-lg mx-auto mt-3 leading-relaxed">
            {passed
              ? `أحسنت صنعاً! لقد أظهرت تمكناً عالياً من مهارات وقواعد ومفردات منهج Super Goal 3 في ${activeExam.titleAr}.`
              : `لقد حاولت جهداً طيباً، يمكنك مراجعة الأسئلة غير الدقيقة أدناه وإعادة الاختبار لرفع درجتك.`}
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
            <button
              id="retake-exam-btn"
              onClick={() => handleStartExam(activeExam)}
              className="px-5 py-2.5 bg-white text-slate-800 rounded-xl text-sm font-bold shadow-md hover:bg-slate-100 transition flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              إعادة الامتحان
            </button>
            <button
              id="choose-another-exam-btn"
              onClick={() => {
                setExamStarted(false);
                setExamSubmitted(false);
              }}
              className="px-5 py-2.5 bg-white/20 hover:bg-white/30 text-white rounded-xl text-sm font-bold backdrop-blur-md transition flex items-center gap-2"
            >
              اختيار نموذج آخر
            </button>
          </div>
        </div>

        {/* Section breakdown */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            تحليل الأداء حسب أقسام الاختبار
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {Object.entries(sectionScores).map(([secKey, secVal]) => {
              const secPct = Math.round((secVal.earned / secVal.total) * 100) || 0;
              const titleMap: Record<string, string> = {
                functions: 'المواقف والأساليب',
                grammar: 'القواعد والتراكيب',
                vocabulary: 'المفردات والكلمات',
                reading: 'فهم المقروء',
                spelling: 'الإملاء والتهجئة',
                writing: 'بناء الجمل',
              };

              return (
                <div key={secKey} className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                  <div className="text-xs text-slate-500 font-bold truncate">
                    {titleMap[secKey] || secKey}
                  </div>
                  <div className="text-base font-extrabold text-slate-800 mt-1">
                    {secVal.earned} / {secVal.total}
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        secPct >= 75 ? 'bg-emerald-500' : secPct >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                      }`}
                      style={{ width: `${secPct}%` }}
                    ></div>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono mt-1">{secPct}%</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Detailed Question By Question Correction Key */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              نموذج التصحيح والحل التفصيلي (Model Answer Key)
            </h3>
            <span className="text-xs text-slate-500 font-semibold">
              {activeExam.questions.length} سؤالاً
            </span>
          </div>

          <div className="space-y-4">
            {activeExam.questions.map((q, idx) => {
              const studentAnswer = userAnswers[q.id];
              const isCorrect = studentAnswer === q.correctAnswer;

              return (
                <div
                  key={q.id}
                  className={`p-4 sm:p-5 rounded-2xl border text-right transition ${
                    isCorrect
                      ? 'border-emerald-200 bg-emerald-50/20'
                      : 'border-rose-200 bg-rose-50/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
                          isCorrect ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-xs font-bold text-slate-500">
                        {q.sectionTitleAr} • ({q.marks} درجات)
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-xs font-bold">
                      {isCorrect ? (
                        <span className="text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          حصلت على {q.marks}/{q.marks}
                        </span>
                      ) : (
                        <span className="text-rose-700 bg-rose-100 px-2.5 py-1 rounded-full flex items-center gap-1">
                          <XCircle className="w-3.5 h-3.5" />
                          لم توفّق (0/{q.marks})
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Reading Passage snippet if present */}
                  {q.passage && (
                    <div className="bg-slate-100/80 p-3 rounded-xl text-xs text-slate-700 mb-3 border border-slate-200 text-left font-sans italic">
                      "{q.passage}"
                    </div>
                  )}

                  <p className="text-sm font-bold text-slate-800 text-left font-sans leading-relaxed">
                    {q.questionText}
                  </p>
                  {q.questionTextAr && (
                    <p className="text-xs text-slate-500 mt-1">{q.questionTextAr}</p>
                  )}

                  {/* Options breakdown */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
                    {q.options.map((opt, optIdx) => {
                      const isModelAnswer = optIdx === q.correctAnswer;
                      const isStudentChosen = studentAnswer === optIdx;

                      let optClasses = 'border-slate-200 bg-slate-50 text-slate-600';
                      if (isModelAnswer) {
                        optClasses =
                          'border-emerald-500 bg-emerald-100 text-emerald-950 font-bold ring-1 ring-emerald-400';
                      } else if (isStudentChosen && !isModelAnswer) {
                        optClasses =
                          'border-rose-400 bg-rose-100 text-rose-950 font-semibold line-through';
                      }

                      return (
                        <div
                          key={optIdx}
                          className={`p-2.5 rounded-xl border text-xs text-left font-sans flex items-center justify-between ${optClasses}`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-bold">{String.fromCharCode(65 + optIdx)}.</span>
                            <span>{opt}</span>
                          </div>
                          {isModelAnswer && (
                            <span className="text-[10px] bg-emerald-600 text-white px-1.5 py-0.5 rounded font-bold">
                              النموذجي
                            </span>
                          )}
                          {isStudentChosen && !isModelAnswer && (
                            <span className="text-[10px] bg-rose-600 text-white px-1.5 py-0.5 rounded font-bold">
                              إجابتك
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Explanation rationale */}
                  <div className="mt-3 p-3 bg-white rounded-xl border border-slate-200 text-xs text-slate-700 leading-relaxed">
                    💡 <strong>توضيح نموذج التصحيح:</strong> {q.explanation}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // 3. ACTIVE EXAM TAKING INTERFACE
  const totalAnswered = Object.keys(userAnswers).length;
  const progressPct = Math.round((totalAnswered / activeExam.questions.length) * 100);

  return (
    <div id="active-exam-room" className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      {/* Fixed Sticky Header for Timer and Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-md sticky top-16 z-30 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className={`px-3 py-1.5 rounded-xl font-mono font-bold text-sm sm:text-base flex items-center gap-2 ${
              timeLeft < 300
                ? 'bg-rose-100 text-rose-700 animate-pulse'
                : 'bg-indigo-50 text-indigo-800'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>الوقت المتبقي: {formatTime(timeLeft)}</span>
          </div>

          <div className="hidden sm:block text-xs font-semibold text-slate-500">
            تمت الإجابة: {totalAnswered} من {activeExam.questions.length} ({progressPct}%)
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="flag-question-btn"
            onClick={() => currentQ && handleToggleFlag(currentQ.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              currentQ && flaggedQuestions[currentQ.id]
                ? 'bg-amber-100 text-amber-800 border border-amber-300'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <span>{currentQ && flaggedQuestions[currentQ.id] ? 'مميّز للمراجعة' : 'تمييز للمراجعة'}</span>
          </button>

          <button
            id="submit-exam-early-btn"
            onClick={handleSubmitExam}
            className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-sm transition"
          >
            تسليم ورقة الامتحان
          </button>
        </div>
      </div>

      {/* Question Palette / Navigator */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            شريط التنقل السريع بين الأسئلة ({activeExam.questions.length} سؤالاً)
          </span>
          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
              تمت الإجابة
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block"></span>
              مميّز
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-200 inline-block"></span>
              لم يُجب
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {activeExam.questions.map((q, idx) => {
            const isAnswered = userAnswers[q.id] !== undefined;
            const isFlagged = flaggedQuestions[q.id];
            const isCurrent = idx === currentQuestionIdx;

            return (
              <button
                key={q.id}
                id={`palette-btn-${idx}`}
                onClick={() => setCurrentQuestionIdx(idx)}
                className={`w-9 h-9 rounded-xl font-bold text-xs transition-all relative ${
                  isCurrent
                    ? 'ring-2 ring-indigo-600 font-extrabold scale-105'
                    : ''
                } ${
                  isAnswered
                    ? 'bg-emerald-600 text-white'
                    : isFlagged
                    ? 'bg-amber-400 text-amber-950 font-bold'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {idx + 1}
                {isFlagged && !isAnswered && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-500 rounded-full"></span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Current Question Card */}
      {currentQ && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <span className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold">
                {currentQ.sectionTitleAr}
              </span>
              <span className="text-xs text-slate-400 mr-2 font-semibold">
                السؤال {currentQuestionIdx + 1} من {activeExam.questions.length} • ({currentQ.marks} درجات)
              </span>
            </div>
            <span className="text-xs font-mono font-bold text-slate-400">
              ID: {currentQ.id}
            </span>
          </div>

          {/* Reading passage container if applicable */}
          {currentQ.passage && (
            <div className="bg-indigo-50/50 rounded-2xl p-5 border border-indigo-100 text-left font-sans">
              <div className="text-xs font-bold text-indigo-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-indigo-600" />
                Reading Passage • اقرأ القطعة بعناية ثم أجب:
              </div>
              <p className="text-sm sm:text-base text-slate-800 leading-relaxed font-serif">
                {currentQ.passage}
              </p>
            </div>
          )}

          {/* Question text */}
          <div className="text-left font-sans">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
              {currentQ.questionText}
            </h3>
            {currentQ.questionTextAr && (
              <p className="text-xs sm:text-sm text-slate-500 mt-1 text-right">
                {currentQ.questionTextAr}
              </p>
            )}
          </div>

          {/* Options */}
          <div className="space-y-3 pt-2">
            {currentQ.options.map((option, optIdx) => {
              const isSelected = userAnswers[currentQ.id] === optIdx;

              return (
                <button
                  key={optIdx}
                  id={`opt-choice-${optIdx}`}
                  onClick={() => handleSelectOption(currentQ.id, optIdx)}
                  className={`w-full text-left p-4 rounded-xl border text-sm sm:text-base font-sans transition flex items-center justify-between ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/80 text-indigo-950 font-bold shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-slate-50/50 text-slate-700 hover:bg-slate-100/70'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-7 h-7 rounded-lg border flex items-center justify-center text-xs font-bold shrink-0 ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-300 text-slate-600 bg-white'
                      }`}
                    >
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <span>{option}</span>
                  </div>
                  {isSelected && <CheckCircle2 className="w-5 h-5 text-indigo-600 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Next / Previous Controls */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <button
              id="prev-question-btn"
              disabled={currentQuestionIdx === 0}
              onClick={() => setCurrentQuestionIdx((prev) => prev - 1)}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs sm:text-sm hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-2"
            >
              <ChevronRight className="w-4 h-4" />
              السؤال السابق
            </button>

            {currentQuestionIdx < activeExam.questions.length - 1 ? (
              <button
                id="next-question-btn"
                onClick={() => setCurrentQuestionIdx((prev) => prev + 1)}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm shadow-sm transition flex items-center gap-2"
              >
                السؤال التالي
                <ChevronLeft className="w-4 h-4" />
              </button>
            ) : (
              <button
                id="finish-exam-btn"
                onClick={handleSubmitExam}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-md transition flex items-center gap-2"
              >
                إنهاء وتسليم الاختبار
                <CheckCircle2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
