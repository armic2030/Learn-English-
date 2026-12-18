import React, { useState } from 'react';
import {
  Sparkles,
  Volume2,
  CheckCircle2,
  XCircle,
  HelpCircle,
  BookOpen,
  ArrowRight,
  Flame,
  Languages,
  Check,
  Zap,
} from 'lucide-react';
import { speakEnglish, soundEffects } from '../utils/audioUtils';

interface PresentSimpleMasteryGuideProps {
  onEarnXp?: (amount: number, reason: string) => void;
}

export const PresentSimpleMasteryGuide: React.FC<PresentSimpleMasteryGuideProps> = ({
  onEarnXp,
}) => {
  const [activeSection, setActiveSection] = useState<
    'uses' | 'conjugation' | 'spelling' | 'negative' | 'questions' | 'quiz'
  >('conjugation');

  // Mini quiz state
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleSpeak = (text: string) => {
    speakEnglish(text);
  };

  const pronounsList = [
    {
      group: 'ضمائر الجمع والمتكلم والمخاطب (I / They / We / You)',
      rule: 'الفعل يظل في المصدر الأساسي المجرد (Base Form) بدون أي إضافات',
      color: 'border-blue-200 bg-blue-50/50',
      tag: 'Base Verb (No -s)',
      items: [
        { en: 'I go to school on Sundays.', ar: 'أنا أذهب إلى المدرسة أيام الأحد.', verb: 'go' },
        { en: 'They play football after class.', ar: 'هم يلعبون كرة القدم بعد الحصة.', verb: 'play' },
        { en: 'We live in a beautiful city.', ar: 'نحن نعيش في مدينة جميلة.', verb: 'live' },
        { en: 'You drink tea in the morning.', ar: 'أنت تشرب الشاي في الصباح.', verb: 'drink' },
      ],
    },
    {
      group: 'ضمائر المفرد الغائب (He / She / It أو أي اسم مفرد)',
      rule: 'يجب إضافة (s) أو (es) أو (ies) إلى نهاية الفعل في الجملة المثبتة',
      color: 'border-amber-200 bg-amber-50/50',
      tag: 'Verb + (s / es / ies)',
      items: [
        { en: 'He goes to school by bus.', ar: 'هو يذهب إلى المدرسة بالحافلة.', verb: 'goes (go + es)' },
        { en: 'She plays tennis on Saturdays.', ar: 'هي تلعب التنس أيام السبت.', verb: 'plays (play + s)' },
        { en: 'It rains often in winter.', ar: 'إنها تمطر غالباً في فصل الشتاء.', verb: 'rains (rain + s)' },
        { en: 'My brother studies English every day.', ar: 'أخي يدرس الإنجليزية يومياً.', verb: 'studies (study -> studies)' },
      ],
    },
  ];

  const spellingRules = [
    {
      case: 'الأفعال المنتهية بـ: (ss, sh, ch, x, o, z)',
      explanation: 'نضيف لها (es) لسهولة النطق الصوتي وتجنب التقاء الأصوات الساكنة المتشابهة.',
      badge: '+ es',
      badgeColor: 'bg-rose-100 text-rose-800 border-rose-200',
      examples: [
        { base: 'go', withS: 'goes', enEx: 'He goes to the gym.', arEx: 'هو يذهب للنادي.' },
        { base: 'watch', withS: 'watches', enEx: 'She watches documentary films.', arEx: 'هي تشاهد الأفلام الوثائقية.' },
        { base: 'wash', withS: 'washes', enEx: 'Arthur washes his car on Fridays.', arEx: 'آرثر يغسل سيارته يوم الجمعة.' },
        { base: 'pass', withS: 'passes', enEx: 'He passes the ball accurately.', arEx: 'هو يمرر الكرة بدقة.' },
        { base: 'fix', withS: 'fixes', enEx: 'The mechanic fixes the engine.', arEx: 'الميكانيكي يصلح المحرك.' },
        { base: 'buzz', withS: 'buzzes', enEx: 'The bee buzzes around flowers.', arEx: 'النحلة تطن حول الزهور.' },
      ],
    },
    {
      case: 'الأفعال المنتهية بـ حرف (y) مسبوق بحرف ساكن (Consonant + y)',
      explanation: 'نحذف حرف (y) ونضع مكانه (ies).',
      badge: 'y -> ies',
      badgeColor: 'bg-purple-100 text-purple-800 border-purple-200',
      examples: [
        { base: 'study', withS: 'studies', enEx: 'Noura studies medicine diligently.', arEx: 'نورة تدرس الطب باجتهاد.' },
        { base: 'carry', withS: 'carries', enEx: 'He carries a heavy backpack.', arEx: 'هو يحمل حقيبة ظهر ثقيلة.' },
        { base: 'fly', withS: 'flies', enEx: 'The falcon flies high in the sky.', arEx: 'الصقر يطير عالياً في السماء.' },
      ],
    },
    {
      case: 'الأفعال المنتهية بـ حرف (y) مسبوق بحرف متحرك (Vowel + y: a, e, i, o, u)',
      explanation: 'يبقى حرف (y) كما هو دون حذف، ونضيف فقط حرف (s)!',
      badge: 'Vowel + y -> + s فقط',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      examples: [
        { base: 'play', withS: 'plays', enEx: 'Sultan plays video games.', arEx: 'سلطان يلعب ألعاب الفيديو.' },
        { base: 'enjoy', withS: 'enjoys', enEx: 'She enjoys reading short stories.', arEx: 'هي تستمتع بقراءة القصص القصيرة.' },
        { base: 'stay', withS: 'stays', enEx: 'He stays at home on stormy days.', arEx: 'هو يبقى في البيت في الأيام العاصفة.' },
      ],
    },
    {
      case: 'باقي الأفعال العادية في اللغة الإنجليزية (General Regular Verbs)',
      explanation: 'نضيف لها حرف (s) فقط بصورة مباشرة وطبيعية.',
      badge: '+ s فقط',
      badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
      examples: [
        { base: 'eat', withS: 'eats', enEx: 'She eats healthy organic food.', arEx: 'هي تأكل طعاماً صحياً عضوياً.' },
        { base: 'work', withS: 'works', enEx: 'My uncle works in a hospital.', arEx: 'عمي يعمل في مستشفى.' },
        { base: 'drink', withS: 'drinks', enEx: 'He drinks fresh water.', arEx: 'هو يشرب ماءً عذباً.' },
      ],
    },
  ];

  const usesList = [
    {
      title: '١. العادات والروتين اليومي (Habits & Routines)',
      desc: 'الأفعال المتكررة التي نقوم بها بشكل يومي أو أسبوعي أو شهري.',
      examples: [
        { en: 'I wake up at 6:00 AM every morning.', ar: 'أنا أستيقظ في السادسة صباحاً كل يوم.' },
        { en: 'He goes to school by bus five days a week.', ar: 'هو يذهب للمدرسة بالحافلة خمسة أيام أسبوعياً.' },
      ],
    },
    {
      title: '٢. الحقائق العلمية والكونية الثابتة (General & Scientific Facts)',
      desc: 'حقائق الطبيعة والكون والحقائق العامة التي لا تتغير بالزمان.',
      examples: [
        { en: 'The sun rises in the east.', ar: 'الشمس تشرق من الشرق (حقيقة علمية ثابتة).' },
        { en: 'Water boils at 100 degrees Celsius.', ar: 'الماء يغلي عند 100 درجة مئوية.' },
        { en: 'Birds fly in the sky.', ar: 'الطيور تطير في السماء.' },
      ],
    },
    {
      title: '٣. الحالات الدائمة والمشاعر (Permanent States & Feelings)',
      desc: 'مكان السكن الدائم، العمل الدائم، وما نحبه أو نكرهه.',
      examples: [
        { en: 'They live in Saudi Arabia.', ar: 'هم يعيشون في المملكة العربية السعودية (سكن دائم).' },
        { en: 'She likes hot mint tea.', ar: 'هي تحب الشاي الساخن بالنعناع (تفضيل ومشاعر).' },
      ],
    },
  ];

  const negativeExamples = [
    {
      subject: 'I / They / We / You',
      auxiliary: "don't + مصدر الفعل (Base Verb)",
      color: 'bg-blue-50 border-blue-200 text-blue-900',
      examples: [
        {
          en: "I don't go to school on Saturdays.",
          ar: 'أنا لا أذهب إلى المدرسة أيام السبت.',
          note: "استخدمنا don't وجاء بعدها الفعل المجرد go",
        },
        {
          en: "They don't eat junk food.",
          ar: 'هم لا يأكلون الوجبات السريعة.',
          note: "don't + eat",
        },
        {
          en: "We don't watch TV late at night.",
          ar: 'نحن لا نشاهد التلفاز في وقت متأخر من الليل.',
          note: "don't + watch",
        },
      ],
    },
    {
      subject: 'He / She / It',
      auxiliary: "doesn't + مصدر الفعل مجرد بدون s! (Base Verb)",
      color: 'bg-amber-50 border-amber-200 text-amber-900',
      examples: [
        {
          en: "He doesn't go to school on Fridays.",
          ar: 'هو لا يذهب إلى المدرسة أيام الجمعة.',
          note: "لاحظ: حذفنا es من goes وأصبح الفعل مجرداً go لأن doesn't أخذت الإضافة!",
        },
        {
          en: "She doesn't drink coffee in the evening.",
          ar: 'هي لا تشرب القهوة في المساء.',
          note: "doesn't drink (وليس doesn't drinks ❌)",
        },
        {
          en: "Arthur doesn't drive to work; he walks.",
          ar: 'آرثر لا يقود سيارته إلى العمل؛ هو يمشي.',
          note: "doesn't drive (فعل مجرد)",
        },
      ],
    },
  ];

  const questionsTypes = [
    {
      title: '١. أسئلة نعم أو لا (Yes / No Questions)',
      formula: 'Do / Does + Subject + Base Verb (المصدر) + ...?',
      items: [
        {
          q: 'Do you study English every day?',
          ans: 'Yes, I do. / No, I don\'t.',
          ar: 'هل تدرس الإنجليزية كل يوم؟',
        },
        {
          q: 'Does he play tennis on weekends?',
          ans: 'Yes, he does. / No, he doesn\'t.',
          ar: 'هل يلعب هو التنس في عطلة نهاية الأسبوع؟ (لاحظ play مجردة بعد Does)',
        },
      ],
    },
    {
      title: '٢. الأسئلة بأدوات الاستفهام (Wh- Questions)',
      formula: 'Wh- word + do / does + Subject + Base Verb + ...?',
      items: [
        {
          q: 'Where do you live?',
          ans: 'I live in Riyadh.',
          ar: 'أين تعيش أنت؟',
        },
        {
          q: 'What time does the lesson start?',
          ans: 'It starts at 8:00 AM.',
          ar: 'في أي وقت يبدأ الدرس؟ (يبدأ بـ starts في الإجابة المثبتة)',
        },
        {
          q: 'How often does she exercise?',
          ans: 'She exercises three times a week.',
          ar: 'كم مرة تتمرن هي؟',
        },
      ],
    },
  ];

  const quickQuizQuestions = [
    {
      id: 1,
      q: 'The sun _____ in the east every morning.',
      options: ['rise', 'rises', 'rising', 'is rise'],
      correct: 1,
      exp: 'حقيقة كونية مع الفاعل المفرد (The sun) تأخذ الفعل مضافاً له s (rises).',
    },
    {
      id: 2,
      q: 'He _____ his car every Saturday morning.',
      options: ['wash', 'washes', 'washs', 'washing'],
      correct: 1,
      exp: 'الفعل (wash) ينتهي بـ sh، لذا نضيف له (es) مع الفاعل المفرد He.',
    },
    {
      id: 3,
      q: "She _____ go to school on Fridays.",
      options: ["don't", "doesn't", "isn't", "not"],
      correct: 1,
      exp: "مع الفاعل المفرد She نستخدم أداة النفي (doesn't) ويأتي بعدها المصدر go.",
    },
    {
      id: 4,
      q: '_____ they play football after school?',
      options: ['Does', 'Do', 'Are', 'Is'],
      correct: 1,
      exp: 'مع ضمير الجمع they في صيغة الاستفهام نستخدم الفعل المساعد (Do).',
    },
    {
      id: 5,
      q: 'My brother _____ hard before final exams.',
      options: ['studys', 'studies', 'study', 'is study'],
      correct: 1,
      exp: 'الفعل study ينتهي بحرف y مسبوق بحرف ساكن d، لذلك يُحذف الـ y ويتحول إلى (studies).',
    },
  ];

  const handleSelectQuiz = (qId: number, optIdx: number) => {
    if (submitted) return;
    setUserAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const handleSubmitQuiz = () => {
    setSubmitted(true);
    let correctCount = 0;
    quickQuizQuestions.forEach((q) => {
      if (userAnswers[q.id] === q.correct) correctCount++;
    });

    if (correctCount >= 4) {
      soundEffects.playCorrect();
      if (onEarnXp) onEarnXp(50, 'إتقان شرح المضارع البسيط الشامل');
    } else {
      soundEffects.playTap();
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-indigo-800 text-white p-6 sm:p-8 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400 text-indigo-950 text-xs font-black">
              <Sparkles className="w-3.5 h-3.5" />
              <span>دليل الشرح الموسع والمعلم الذكي 👨‍🏫</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black">
              المضارع البسيط بالتفصيل الشامل (Present Simple Masterclass)
            </h2>
            <p className="text-xs sm:text-sm text-indigo-200 max-w-2xl leading-relaxed">
              شرح دقيق وتفصيلي لتصريف الأفعال مع كافة الضمائر، قواعد إضافة (s / es / ies)، استخدامات الحقائق والعادات، النفي بـ (don't / doesn't)، وصيغ الاستفهام مع أمثلة ناطقة.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 text-center shrink-0">
            <div className="text-xs text-indigo-200 font-bold">قاعدة الوحدة الأولى</div>
            <div className="text-lg font-black text-amber-300 font-mono">Super Goal 3</div>
            <div className="text-[11px] text-white/80">الصف الثالث متوسط</div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="px-4 sm:px-8 border-b border-slate-200">
        <div className="flex items-center gap-2 overflow-x-auto pb-3 scrollbar-thin">
          {[
            { id: 'conjugation', label: '١. تصريف الأفعال والضمائر (Conjugation)', icon: BookOpen },
            { id: 'spelling', label: '٢. قواعد إضافة (es / s / ies)', icon: Zap },
            { id: 'uses', label: '٣. الحقائق مقابل العادات (Uses)', icon: Flame },
            { id: 'negative', label: "٤. النفي بـ (don't / doesn't)", icon: XCircle },
            { id: 'questions', label: '٥. تكوين السؤال (Do / Does)', icon: HelpCircle },
            { id: 'quiz', label: '٦. اختبار الفهم السريع 🎯', icon: CheckCircle2 },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  soundEffects.playTap();
                  setActiveSection(tab.id as any);
                }}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/80'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1: Conjugation & Pronouns */}
      {activeSection === 'conjugation' && (
        <div className="p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
          <div className="space-y-1">
            <h3 className="text-lg font-black text-slate-900">
              تصريف الفعل مع جميع الضمائر: الفرق الجوهري بين المفرد والجمع
            </h3>
            <p className="text-xs text-slate-500">
              في اللغة الإنجليزية، يتغير شكل الفعل المضارع البسيط بناءً على فاعل الجملة:
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {pronounsList.map((group, idx) => (
              <div
                key={idx}
                className={`p-6 rounded-2xl border ${group.color} space-y-4 shadow-xs`}
              >
                <div className="flex items-center justify-between gap-2 border-b border-slate-200/60 pb-3">
                  <h4 className="font-black text-sm text-slate-900">{group.group}</h4>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-indigo-700 shadow-2xs">
                    {group.tag}
                  </span>
                </div>

                <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                  {group.rule}
                </p>

                <div className="space-y-2.5">
                  {group.items.map((item, itemIdx) => (
                    <div
                      key={itemIdx}
                      className="p-3 bg-white rounded-xl border border-slate-200/80 flex items-center justify-between gap-3 shadow-2xs hover:border-indigo-300 transition-colors"
                    >
                      <div className="space-y-0.5 text-right">
                        <div className="font-mono text-sm font-bold text-indigo-950 dir-ltr text-left">
                          {item.en}
                        </div>
                        <div className="text-xs text-slate-500">{item.ar}</div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-100 text-indigo-700 font-bold">
                          {item.verb}
                        </span>
                        <button
                          onClick={() => handleSpeak(item.en)}
                          className="p-2 rounded-lg bg-slate-50 hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
                          title="استمع للنطق"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Direct comparison table */}
          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-3">
            <h4 className="font-black text-sm text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>جدول المقارنة السريعة للفعل الواحد (مثال: الفعل go و play و work):</span>
            </h4>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right border-collapse">
                <thead>
                  <tr className="bg-indigo-900 text-white font-bold">
                    <th className="p-2.5 rounded-tr-xl">الضمير (Subject)</th>
                    <th className="p-2.5">الفعل go (يذهب)</th>
                    <th className="p-2.5">الفعل play (يلعب)</th>
                    <th className="p-2.5">الفعل work (يعمل)</th>
                    <th className="p-2.5 rounded-tl-xl">الملاحظة النحوية</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-bold font-mono text-indigo-900">I (أنا)</td>
                    <td className="p-2.5 font-mono">I go</td>
                    <td className="p-2.5 font-mono">I play</td>
                    <td className="p-2.5 font-mono">I work</td>
                    <td className="p-2.5 text-slate-500">فعل مجرد في المصدر</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-bold font-mono text-indigo-900">You (أنت / أنتم)</td>
                    <td className="p-2.5 font-mono">You go</td>
                    <td className="p-2.5 font-mono">You play</td>
                    <td className="p-2.5 font-mono">You work</td>
                    <td className="p-2.5 text-slate-500">فعل مجرد في المصدر</td>
                  </tr>
                  <tr className="bg-amber-50/60 hover:bg-amber-50">
                    <td className="p-2.5 font-bold font-mono text-amber-900">He (هو)</td>
                    <td className="p-2.5 font-mono font-bold text-amber-900">He goes (أضفنا es)</td>
                    <td className="p-2.5 font-mono font-bold text-amber-900">He plays (أضفنا s)</td>
                    <td className="p-2.5 font-mono font-bold text-amber-900">He works (أضفنا s)</td>
                    <td className="p-2.5 text-amber-800 font-semibold">مفرد غائب: يجب إضافة s/es</td>
                  </tr>
                  <tr className="bg-amber-50/60 hover:bg-amber-50">
                    <td className="p-2.5 font-bold font-mono text-amber-900">She (هي)</td>
                    <td className="p-2.5 font-mono font-bold text-amber-900">She goes</td>
                    <td className="p-2.5 font-mono font-bold text-amber-900">She plays</td>
                    <td className="p-2.5 font-mono font-bold text-amber-900">She works</td>
                    <td className="p-2.5 text-amber-800 font-semibold">مفرد غائب: يجب إضافة s/es</td>
                  </tr>
                  <tr className="bg-amber-50/60 hover:bg-amber-50">
                    <td className="p-2.5 font-bold font-mono text-amber-900">It (هو/هي لغير العاقل)</td>
                    <td className="p-2.5 font-mono font-bold text-amber-900">It goes</td>
                    <td className="p-2.5 font-mono font-bold text-amber-900">It plays</td>
                    <td className="p-2.5 font-mono font-bold text-amber-900">It works</td>
                    <td className="p-2.5 text-amber-800 font-semibold">مفرد غائب: يجب إضافة s/es</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-bold font-mono text-indigo-900">We (نحن)</td>
                    <td className="p-2.5 font-mono">We go</td>
                    <td className="p-2.5 font-mono">We play</td>
                    <td className="p-2.5 font-mono">We work</td>
                    <td className="p-2.5 text-slate-500">فعل مجرد في المصدر</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-bold font-mono text-indigo-900">They (هم)</td>
                    <td className="p-2.5 font-mono">They go</td>
                    <td className="p-2.5 font-mono">They play</td>
                    <td className="p-2.5 font-mono">They work</td>
                    <td className="p-2.5 text-slate-500">فعل مجرد في المصدر</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Spelling Rules (s, es, ies) */}
      {activeSection === 'spelling' && (
        <div className="p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
          <div className="space-y-1">
            <h3 className="text-lg font-black text-slate-900">
              قواعد الإملاء الدقيقة لإضافة (s / es / ies) مع الفاعل المفرد (He, She, It)
            </h3>
            <p className="text-xs text-slate-500">
              متى نضيف حرف (s) فقط؟ ومتى نضيف (es)؟ ومتى نحذف حرف (y) ونضع (ies)؟
            </p>
          </div>

          <div className="space-y-4">
            {spellingRules.map((rule, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                      {idx + 1}
                    </span>
                    <h4 className="font-bold text-sm text-slate-900">{rule.case}</h4>
                  </div>
                  <span className={`text-xs font-black px-3 py-1 rounded-full border ${rule.badgeColor}`}>
                    {rule.badge}
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{rule.explanation}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
                  {rule.examples.map((ex, exIdx) => (
                    <div
                      key={exIdx}
                      className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1 hover:bg-indigo-50/30 transition-colors"
                    >
                      <div className="flex items-center justify-between font-mono text-xs">
                        <span className="text-slate-500">{ex.base}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 rotate-180" />
                        <span className="font-black text-indigo-700 bg-white px-2 py-0.5 rounded border border-indigo-200">
                          {ex.withS}
                        </span>
                      </div>
                      <div className="font-mono text-[11px] text-slate-800 font-semibold pt-1 dir-ltr text-left">
                        {ex.enEx}
                      </div>
                      <div className="text-[11px] text-slate-500">{ex.arEx}</div>
                      <button
                        onClick={() => handleSpeak(ex.enEx)}
                        className="text-[10px] text-indigo-600 font-bold flex items-center gap-1 mt-1 cursor-pointer hover:underline"
                      >
                        <Volume2 className="w-3 h-3" />
                        <span>استمع</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Uses (Habits vs Facts) */}
      {activeSection === 'uses' && (
        <div className="p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
          <div className="space-y-1">
            <h3 className="text-lg font-black text-slate-900">
              استخدامات المضارع البسيط: ليس فقط للروتين!
            </h3>
            <p className="text-xs text-slate-500">
              المضارع البسيط يعبر عن الحقائق الدائمة والعادات، ولا يقتصر على الروتين اليومي:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {usesList.map((use, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <h4 className="font-black text-sm text-indigo-950">{use.title}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">{use.desc}</p>
                </div>

                <div className="space-y-2 pt-3 border-t border-slate-200/80">
                  {use.examples.map((ex, exIdx) => (
                    <div
                      key={exIdx}
                      className="p-2.5 bg-white rounded-xl border border-slate-200/80 space-y-1 shadow-2xs"
                    >
                      <div className="font-mono text-xs font-bold text-slate-900 dir-ltr text-left">
                        {ex.en}
                      </div>
                      <div className="text-[11px] text-slate-500">{ex.ar}</div>
                      <button
                        onClick={() => handleSpeak(ex.en)}
                        className="text-[10px] text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 cursor-pointer pt-0.5"
                      >
                        <Volume2 className="w-3 h-3" />
                        <span>نطق</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 leading-relaxed">
              <span className="font-black">ملاحظة مهمة للاختبارات: </span>
              الجمل التي تعبر عن حقائق علمية أو كونية مثل (Water boils at 100°C) أو (The earth revolves around the sun) تأتي دائماً في زمن المضارع البسيط فقط، ولا تستخدم معها صيغ الاستمرار (is boiling / is revolving ❌).
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Negative (don't vs doesn't) */}
      {activeSection === 'negative' && (
        <div className="p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
          <div className="space-y-1">
            <h3 className="text-lg font-black text-slate-900">
              صيغة النفي في المضارع البسيط (Negative Form: don't / doesn't)
            </h3>
            <p className="text-xs text-slate-500">
              كيف ننفي الجملة بشكل صحيح، ومتى يعود الفعل إلى أصله ومصدره؟
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {negativeExamples.map((item, idx) => (
              <div
                key={idx}
                className={`p-6 rounded-2xl border ${item.color} space-y-4 shadow-xs`}
              >
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-600">الفاعل المستهدف:</span>
                  <h4 className="text-base font-black text-slate-900">{item.subject}</h4>
                  <div className="font-mono text-xs font-bold px-3 py-1.5 bg-white rounded-lg border border-slate-200 w-fit text-indigo-900">
                    القاعدة: {item.auxiliary}
                  </div>
                </div>

                <div className="space-y-3">
                  {item.examples.map((ex, exIdx) => (
                    <div
                      key={exIdx}
                      className="p-3.5 bg-white rounded-xl border border-slate-200 space-y-1.5 shadow-2xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-mono text-sm font-black text-rose-950 dir-ltr text-left">
                          {ex.en}
                        </div>
                        <button
                          onClick={() => handleSpeak(ex.en)}
                          className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 cursor-pointer"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="text-xs text-slate-600">{ex.ar}</div>
                      <div className="text-[11px] text-amber-800 font-semibold bg-amber-50/70 p-1.5 rounded-md border border-amber-100">
                        💡 {ex.note}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Golden Rule of Negation Alert */}
          <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-3">
            <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs text-rose-900">
              <span className="font-black text-sm block">القاعدة الذهبية للنفي مع doesn't:</span>
              <p className="leading-relaxed">
                بمجرد دخول (doesn't) على الجملة، يُحذف حرف (s / es) من الفعل تماماً ويعود لمصدره المجرد:
              </p>
              <div className="font-mono text-xs font-bold pt-1">
                • He doesn't goes ❌ &nbsp;&nbsp;➔&nbsp;&nbsp; He doesn't go ✅
              </div>
              <div className="font-mono text-xs font-bold">
                • She doesn't drinks ❌ &nbsp;&nbsp;➔&nbsp;&nbsp; She doesn't drink ✅
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Questions (Do / Does) */}
      {activeSection === 'questions' && (
        <div className="p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
          <div className="space-y-1">
            <h3 className="text-lg font-black text-slate-900">
              صيغة الاستفهام وتكوين الأسئلة (Question Formation in Present Simple)
            </h3>
            <p className="text-xs text-slate-500">
              تكوين أسئلة نعم/لا والأسئلة بأدوات الاستفهام، مع عودة الفعل إلى أصله ومصدره:
            </p>
          </div>

          <div className="space-y-6">
            {questionsTypes.map((type, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                  <h4 className="font-black text-sm text-slate-900">{type.title}</h4>
                  <span className="font-mono text-xs font-bold text-indigo-700 bg-white px-3 py-1 rounded-lg border border-slate-200">
                    {type.formula}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {type.items.map((item, itemIdx) => (
                    <div
                      key={itemIdx}
                      className="p-4 bg-white rounded-xl border border-slate-200 space-y-2 shadow-2xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-mono text-sm font-bold text-indigo-950 dir-ltr text-left">
                          Q: {item.q}
                        </div>
                        <button
                          onClick={() => handleSpeak(item.q)}
                          className="p-1 rounded-md hover:bg-slate-100 text-slate-500 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="font-mono text-xs text-emerald-700 font-bold dir-ltr text-left">
                        A: {item.ans}
                      </div>
                      <div className="text-xs text-slate-500 pt-1 border-t border-slate-100">
                        {item.ar}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 6: Mini Quiz */}
      {activeSection === 'quiz' && (
        <div className="p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
          <div className="space-y-1">
            <h3 className="text-lg font-black text-slate-900">
              اختبار تطبيق القواعد وتثبيت الفهم (5 أسئلة سريعة)
            </h3>
            <p className="text-xs text-slate-500">
              أجب عن الأسئلة التالية لتأكيد استيعابك الكامل لتصريف الأفعال والنفي والاستفهام:
            </p>
          </div>

          <div className="space-y-4">
            {quickQuizQuestions.map((q, idx) => {
              const selectedOpt = userAnswers[q.id];
              const isCorrect = selectedOpt === q.correct;

              return (
                <div
                  key={q.id}
                  className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-xs text-slate-500">سؤال #{idx + 1}</span>
                    {submitted && (
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                          isCorrect
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {isCorrect ? 'إجابة صحيحة! ✓' : 'إجابة خاطئة ✗'}
                      </span>
                    )}
                  </div>

                  <div className="font-mono text-sm sm:text-base font-bold text-slate-900 dir-ltr text-left">
                    {q.q}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                    {q.options.map((opt, optIdx) => {
                      const isChosen = selectedOpt === optIdx;
                      const isOptionTheCorrectOne = optIdx === q.correct;

                      let btnStyle =
                        'bg-white border-slate-200 text-slate-700 hover:border-indigo-300';
                      if (isChosen) {
                        btnStyle = 'bg-indigo-600 text-white border-indigo-600 font-bold';
                      }
                      if (submitted) {
                        if (isOptionTheCorrectOne) {
                          btnStyle =
                            'bg-emerald-600 text-white border-emerald-600 font-bold ring-2 ring-emerald-300';
                        } else if (isChosen && !isCorrect) {
                          btnStyle = 'bg-rose-600 text-white border-rose-600 font-bold';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          disabled={submitted}
                          onClick={() => handleSelectQuiz(q.id, optIdx)}
                          className={`p-2.5 rounded-xl border text-xs font-mono transition-all cursor-pointer ${btnStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {submitted && (
                    <div className="p-3 bg-white rounded-xl border border-slate-200 text-xs text-slate-600 leading-relaxed">
                      <span className="font-bold text-indigo-900">التوضيح النحوي: </span>
                      {q.exp}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-2 flex items-center justify-between">
            {!submitted ? (
              <button
                onClick={handleSubmitQuiz}
                disabled={Object.keys(userAnswers).length < quickQuizQuestions.length}
                className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs transition-all shadow-md cursor-pointer flex items-center gap-2"
              >
                <Check className="w-4 h-4" />
                <span>تصحيح الإجابات ورؤية النتيجة</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  setSubmitted(false);
                  setUserAnswers({});
                }}
                className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-all cursor-pointer"
              >
                إعادة المحاولة
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
