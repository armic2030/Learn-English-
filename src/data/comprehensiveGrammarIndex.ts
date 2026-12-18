export interface ComprehensiveGrammarTopic {
  id: string;
  unitId: number;
  unitTitle: string;
  title: string;
  titleAr: string;
  badge: string;
  summaryAr: string;
  
  // Section 1: Simplified explanation (اشرح لي القاعدة بأسلوب مبسط)
  simplifiedExplanation: {
    coreIdeaAr: string;
    whyItMattersAr: string;
    goldenRuleAr: string;
    comparisonTitleAr?: string;
    comparisonPairs?: Array<{
      subject: string;
      rule: string;
      exampleEn: string;
      exampleAr: string;
      note?: string;
    }>;
  };

  // Section 2: Deep breakdown (الشرح المتعمق والتفصيلي)
  deepBreakdown: {
    rules: Array<{
      title: string;
      titleAr: string;
      explanationAr: string;
      tag: string;
      formula?: string;
      details?: string[];
      examples: Array<{ en: string; ar: string; highlight?: string }>;
    }>;
  };

  // Section 3: Rich realistic examples (أمثلة واقعية متنوعة وكثيرة)
  realisticExamples: Array<{
    category: string; // e.g. "في المدرسة", "في المنزل", "حقائق علمية", "في السفر"
    items: Array<{
      en: string;
      ar: string;
      context: string;
      tenseHighlight?: string;
    }>;
  }>;

  // Section 4: Negation & Questions (النفي والاستفهام)
  negationAndQuestions?: {
    negationFormula: string;
    negationNotesAr: string;
    negationExamples: Array<{ en: string; ar: string; tip?: string }>;
    questionFormula: string;
    questionNotesAr: string;
    questionExamples: Array<{ q: string; a: string; ar: string }>;
  };

  // Section 5: Common Mistakes (أخطاء شائعة في الاختبارات)
  commonMistakes: Array<{
    wrong: string;
    correct: string;
    reasonAr: string;
  }>;

  // Section 6: Mini Practice Drills
  practiceQuestions: Array<{
    id: number;
    question: string;
    options: string[];
    correct: number;
    explanationAr: string;
  }>;
}

export const COMPREHENSIVE_GRAMMAR_INDEX: ComprehensiveGrammarTopic[] = [
  // ==========================================
  // UNIT 1: Lifestyles (المضارع البسيط وظروف التكرار)
  // ==========================================
  {
    id: 'u1-present-simple',
    unitId: 1,
    unitTitle: 'الوحدة الأولى: Lifestyles',
    title: 'Simple Present Tense & Frequency',
    titleAr: 'المضارع البسيط: التصريف، قواعد (s/es/ies)، الحقائق، النفي والسؤال',
    badge: 'أساس المنهج - متكرر بالاختبارات',
    summaryAr: 'شرح متكامل لزمن المضارع البسيط: متى نستخدمه للحقائق والعادات، وكيف نصرف الأفعال مع He/She/It، وقواعد إضافة s/es/ies، وصيغ النفي don\'t/doesn\'t والاستفهام.',
    
    simplifiedExplanation: {
      coreIdeaAr: 'المضارع البسيط ليس للحديث عما تفعله "الآن في هذه اللحظة"، بل يعبر عن شيئين أساسيين: (١) حقائق ثابتة لا تتغير (مثل: الشمس تشرق من الشرق)، أو (٢) عادات وروتين يتكرر دائماً أو أحياناً أو أبداً.',
      whyItMattersAr: 'لأنك تستخدمه يومياً للتعبير عن نفسك: أين تسكن، متى تستيقظ، ماذا تحب وماذا تكره، وطبيعة جدولك المدرسي.',
      goldenRuleAr: 'السر في الفاعل! إذا كان الفاعل (I / They / We / You) فالفعل يجلس مستريحاً في المصدر بدون أي إضافات. أما إذا كان الفاعل مفرداً غائباً (He / She / It أو أي اسم مفرد كـ Arthur أو Noura)، فيجب أن نضيف للفعل (s أو es أو ies)!',
      comparisonTitleAr: 'مقارنة مباشرة بين ضمائر الجمع والمتكلم وبين المفرد الغائب:',
      comparisonPairs: [
        {
          subject: 'I (أنا)',
          rule: 'فعل مجرد (المصدر)',
          exampleEn: 'I go to school on Sundays.',
          exampleAr: 'أنا أذهب إلى المدرسة أيام الأحد.',
          note: 'go بدون أي زيادة',
        },
        {
          subject: 'He (هو)',
          rule: 'نضيف es لأن go ينتهي بـ o',
          exampleEn: 'He goes to school by bus.',
          exampleAr: 'هو يذهب إلى المدرسة بالحافلة.',
          note: 'go تحولت إلى goes',
        },
        {
          subject: 'They (هم)',
          rule: 'فعل مجرد (المصدر)',
          exampleEn: 'They play tennis after school.',
          exampleAr: 'هم يلعبون التنس بعد المدرسة.',
          note: 'play في المصدر',
        },
        {
          subject: 'She (هي)',
          rule: 'نضيف s فقط للفعل',
          exampleEn: 'She plays tennis on Saturdays.',
          exampleAr: 'هي تلعب التنس أيام السبت.',
          note: 'أضفنا s',
        },
      ],
    },

    deepBreakdown: {
      rules: [
        {
          title: 'Conjugation with Pronouns',
          titleAr: 'تصريف الفعل مع جميع الضمائر وأسماء العلم',
          explanationAr: 'ينقسم الفاعل في اللغة الإنجليزية إلى مجموعتين لا ثالث لهما في هذا الزمن:',
          tag: 'تصريف الضمائر',
          formula: 'Group 1: [I / You / We / They] + Verb (Base) | Group 2: [He / She / It] + Verb + (s/es/ies)',
          details: [
            'المجموعة الأولى (الجمع والمتكلم): I watch, We watch, They watch, You watch.',
            'المجموعة الثانية (المفرد الغائب): He watches, She watches, It rains, Ahmad studies.',
          ],
          examples: [
            { en: 'We live in Riyadh.', ar: 'نحن نعيش في الرياض.', highlight: 'live (مصدر مجرد)' },
            { en: 'My brother lives in Jeddah.', ar: 'أخي يعيش في جدة.', highlight: 'lives (أضفنا s لأن الفاعل مفرد)' },
          ],
        },
        {
          title: 'Spelling Rules for -s / -es / -ies',
          titleAr: 'قواعد الإملاء الدقيقة عند إضافة (s / es / ies) للمفرد',
          explanationAr: 'لا نضيف حرف s دائماً بشكل عشوائي! هناك 3 قواعد إملائية دقيقة:',
          tag: 'قواعد الإملاء',
          details: [
            '١. الأفعال المنتهية بـ (ss, sh, ch, x, o, z): نضيف (es) لسهولة النطق (go -> goes, wash -> washes, watch -> watches, pass -> passes, fix -> fixes).',
            '٢. الأفعال المنتهية بـ (y) مسبوق بحرف ساكن: نحذف y ونضع (ies) مثل (study -> studies, fly -> flies, carry -> carries).',
            '٣. الأفعال المنتهية بـ (y) مسبوق بحرف متحرك (a, e, i, o, u): يبقى الـ y ونضيف (s) فقط مثل (play -> plays, enjoy -> enjoys, stay -> stays).',
            '٤. باقي الأفعال العادية: نضيف (s) مباشرة مثل (eat -> eats, drink -> drinks, work -> works).',
          ],
          examples: [
            { en: 'He washes his car every Friday.', ar: 'هو يغسل سيارته كل جمعة.', highlight: 'wash + es' },
            { en: 'She studies medicine diligently.', ar: 'هي تدرس الطب باجتهاد.', highlight: 'study -> studies' },
            { en: 'Fahad plays video games on weekends.', ar: 'فهد يلعب ألعاب الفيديو في عطلة الأسبوع.', highlight: 'play + s فقط' },
          ],
        },
        {
          title: 'Usage: Facts vs Habits',
          titleAr: 'الاستخدام الحقيقي: الحقائق الكونية مقابل العادات والروتين',
          explanationAr: 'لا ينحصر المضارع البسيط في الروتين فقط! بل هو الزمن المعتمد علمياً للحقائق الثابتة:',
          tag: 'استخدامات الزمن',
          details: [
            'الحقائق الكونية والعلمية (Scientific & General Facts): الشمس، الكواكب، درجة غليان وتجمد الماء، طبيعة الحيوانات.',
            'العادات اليومية والروتين المتكرر (Habits & Routines): جدول الحصص، الصلوات الخمس، الاستيقاظ، التمارين الرياضية.',
            'الحالات الدائمة (Permanent Situations): مكان السكن، الوظيفة، التفضيلات والمشاعر.',
          ],
          examples: [
            { en: 'The sun rises in the east and sets in the west.', ar: 'الشمس تشرق من الشرق وتغرب في الغرب (حقيقة كونية ثابتة).', highlight: 'rises / sets' },
            { en: 'Water boils at 100 degrees Celsius.', ar: 'الماء يغلي عند 100 درجة مئوية (حقيقة فيزيائية).', highlight: 'boils' },
            { en: 'I pray Fajr at the mosque every day.', ar: 'أنا أصلي الفجر في المسجد كل يوم (عادة وروتين يومي).', highlight: 'pray' },
          ],
        },
        {
          title: 'Adverbs of Frequency',
          titleAr: 'ظروف التكرار وموقعها الدقيق في الجملة',
          explanationAr: 'ظروف التكرار تبين كم مرة يحدث الفعل (always 100%, usually 80%, often 50%, sometimes 20%, rarely 5%, never 0%).',
          tag: 'موقع ظروف التكرار',
          formula: 'Subject + Adverb + Main Verb (قبل الفعل العادي) | Subject + [am/is/are] + Adverb (بعد فعل الكينونة be)',
          details: [
            'توضع دائماً قبل الفعل العادي: He always eats breakfast.',
            'توضع دائماً بعد فعل be (am, is, are): He is always on time.',
          ],
          examples: [
            { en: 'Musa never eats junk food.', ar: 'موسى لا يأكل الوجبات السريعة أبداً.', highlight: 'never قبل الفعل eats' },
            { en: 'They are usually tired after gym.', ar: 'هم عادةً متعبون بعد النادي.', highlight: 'usually بعد are' },
          ],
        },
      ],
    },

    realisticExamples: [
      {
        category: 'أمثلة واقعية: الحياة المدرسية والروتين اليومي',
        items: [
          { en: 'I wake up at 5:30 AM every school day.', ar: 'أستيقظ في الخامسة والنصف صباحاً كل يوم دراسي.', context: 'روتين صباحي شخصي' },
          { en: 'The morning bell rings at 7:15 AM sharp.', ar: 'جرس الصباح يرن في تمام الساعة 7:15 صباحاً.', context: 'جدول مواعيد مدرسي ثابت' },
          { en: 'Our English teacher explains grammar very clearly.', ar: 'معلم اللغة الإنجليزية يشرح القواعد بوضوح شديد.', context: 'حقيقة متكررة في الفصل' },
          { en: 'Sultan always finishes his homework before dinner.', ar: 'سلطان دائماً ينهي واجباته المدرسية قبل العشاء.', context: 'عادة حميدة مكررة' },
          { en: 'We play basketball in the school courtyard every Tuesday.', ar: 'نلعب كرة السلة في فناء المدرسة كل ثلاثاء.', context: 'نشاط رياضي منتظم' },
        ],
      },
      {
        category: 'أمثلة واقعية: حقائق علمية وبيئية',
        items: [
          { en: 'Plants need sunlight and water to produce food.', ar: 'تحتاج النباتات إلى ضوء الشمس والماء لإنتاج الغذاء.', context: 'حقيقة بيولوجية علمية' },
          { en: 'The Earth revolves around the sun once every 365 days.', ar: 'تدور الأرض حول الشمس مرة كل 365 يوماً.', context: 'حقيقة فلكية كونية' },
          { en: 'Pure water freezes at zero degrees Celsius.', ar: 'يتجمد الماء النقي عند درجة الصفر المئوي.', context: 'حقيقة فيزيائية' },
          { en: 'Camels store fat in their humps to survive in the desert.', ar: 'تخزن الإبل الدهون في أسنمتها للبقاء على قيد الحياة في الصحراء.', context: 'حقيقة حيوانية وطبيعية' },
        ],
      },
      {
        category: 'أمثلة واقعية: في المنزل والأسرة',
        items: [
          { en: 'My mother bakes delicious bread on weekends.', ar: 'أمي تخبز خبزاً لذيذاً في عطلات نهاية الأسبوع.', context: 'عادة عائلية' },
          { en: 'My father drives to his office in downtown Riyadh.', ar: 'والدي يقود سيارته إلى مكتبه في وسط مدينة الرياض.', context: 'روتين العمل' },
          { en: 'My little sister watches cartoon films in the afternoon.', ar: 'أختي الصغيرة تشاهد أفلام الكرتون في فترة ما بعد الظهر.', context: 'فعل متكرر (watch + es)' },
        ],
      },
    ],

    negationAndQuestions: {
      negationFormula: "I/They/We/You + don't + Base Verb | He/She/It + doesn't + Base Verb (بدون s!)",
      negationNotesAr: "القاعدة الذهبية الصارمة في النفي: عندما تدخل doesn't على الجملة، تسحب الـ s/es من الفعل مباشرةً، ويعود الفعل إلى مصدره المجرد تماماً! (He doesn't go وليس He doesn't goes ❌).",
      negationExamples: [
        { en: "He doesn't go to school on Fridays.", ar: "هو لا يذهب إلى المدرسة أيام الجمعة.", tip: "go أصلية مجردة لأن doesn't موجودة" },
        { en: "I don't drink tea at night.", ar: "أنا لا أشرب الشاي ليلاً.", tip: "don't مع ضمير المتكلم I" },
        { en: "She doesn't watch horror movies.", ar: "هي لا تشاهد أفلام الرعب.", tip: "watch مجردة بدون es" },
        { en: "They don't live in a big city.", ar: "هم لا يعيشون في مدينة كبيرة.", tip: "don't مع ضمير الجمع they" },
      ],
      questionFormula: "Yes/No: Do / Does + Subject + Base Verb? | Wh-: Wh- + do / does + Subject + Base Verb?",
      questionNotesAr: "في السؤال أيضاً، بعد Do أو Does، الفعل دائماً وأبداً في المصدر المجرد (Base Form).",
      questionExamples: [
        { q: "Do you play tennis on Saturdays?", a: "Yes, I do. / No, I don't.", ar: "هل تلعب التنس أيام السبت؟" },
        { q: "Does he go to the gym every morning?", a: "Yes, he does. / No, he doesn't.", ar: "هل يذهب هو إلى النادي كل صباح؟ (لاحظ go مجردة بعد Does)" },
        { q: "Where does your uncle live?", a: "He lives in Dammam.", ar: "أين يعيش عمك؟" },
        { q: "How often do they study English?", a: "They study English three times a week.", ar: "كم مرة يدرسون الإنجليزية؟" },
      ],
    },

    commonMistakes: [
      {
        wrong: "He doesn't goes to school. ❌",
        correct: "He doesn't go to school. ✅",
        reasonAr: "خطأ فادح: لا تجمع بين doesn't وإضافة (es) للفعل! الفعل بعد doesn't يعود مجرداً.",
      },
      {
        wrong: "He drinks always coffee in the morning. ❌",
        correct: "He always drinks coffee in the morning. ✅",
        reasonAr: "ظرف التكرار (always) يوضع قبل الفعل الرئيسي (drinks)، وليس بعده.",
      },
      {
        wrong: "Water is boiling at 100 degrees Celsius. ❌",
        correct: "Water boils at 100 degrees Celsius. ✅",
        reasonAr: "الحقائق العلمية الثابتة لا تأتي في المضارع المستمر (ing) بل في المضارع البسيط فقط (boils).",
      },
      {
        wrong: "My brother studys hard for exams. ❌",
        correct: "My brother studies hard for exams. ✅",
        reasonAr: "الفعل study ينتهي بـ y مسبوق بحرف ساكن (d)، فيجب حذف y وإضافة (ies).",
      },
    ],

    practiceQuestions: [
      {
        id: 1,
        question: "Arthur _____ to work by bus every single day.",
        options: ["go", "goes", "going", "is go"],
        correct: 1,
        explanationAr: "مع الفاعل المفرد (Arthur = He) والفعل ينتهي بـ (o)، نضيف (es) فيصبح (goes).",
      },
      {
        id: 2,
        question: "He _____ like drinking soda because it is unhealthy.",
        options: ["doesn't", "don't", "isn't", "aren't"],
        correct: 0,
        explanationAr: "مع الفاعل المفرد He نستخدم أداة النفي (doesn't) ويليها الفعل المجرد like.",
      },
      {
        id: 3,
        question: "The Earth _____ around the sun.",
        options: ["revolve", "revolves", "revolving", "is revolve"],
        correct: 1,
        explanationAr: "حقيقة كونية مع الفاعل المفرد (The Earth) تأخذ فعلاً مضافاً له s (revolves).",
      },
      {
        id: 4,
        question: "_____ your brother study English at university?",
        options: ["Do", "Does", "Is", "Are"],
        correct: 1,
        explanationAr: "الفاعل (your brother = he) مفرد، لذا نبدأ سؤال نعم/لا بـ (Does).",
      },
      {
        id: 5,
        question: "They _____ late for the morning assembly.",
        options: ["never are", "are never", "don't never", "never do"],
        correct: 1,
        explanationAr: "مع فعل الكينونة be (am/is/are)، يوضع ظرف التكرار دائماً بعد الفعل (are never).",
      },
    ],
  },

  // ==========================================
  // UNIT 2: Life Stories (الماضي البسيط و Used To)
  // ==========================================
  {
    id: 'u2-past-simple-used-to',
    unitId: 2,
    unitTitle: 'الوحدة الثانية: Life Stories',
    title: 'Past Simple & "Used to" for Past Habits',
    titleAr: 'الماضي البسيط والأفعال الشاذة واعتاد على (Used to)',
    badge: 'سرد القصص والسير الذاتية',
    summaryAr: 'شرح متعمق لزمن الماضي البسيط (Past Simple): الأفعال المنتظمة (ed) والشاذة (irregular)، قاعدة used to للتعبير عن عادات سابقة انقطعت، والنفي بـ didn\'t والسؤال بـ Did.',
    
    simplifiedExplanation: {
      coreIdeaAr: 'نستخدم الماضي البسيط للتحدث عن أحداث بدأت وانتهت تماماً في وقت محدد في الماضي. أما (used to) فتعني حرفياً "كنت متعوداً على فعل شيء في الماضي ولكني الآن لم أعد أفعله".',
      whyItMattersAr: 'لأنه يمكنك من رواية قصة حياتك، أين ولدت ونشأت، والحديث عن طفولتك وتاريخ بلادك وإنجازات أجدادك.',
      goldenRuleAr: 'في الإثبات نستخدم التصريف الثاني (ed أو شاذ مثل went / was). ولكن بمجرد ظهور (did) أو (didn\'t) في النفي أو السؤال، يعود الفعل فوراً إلى المصدر المجرد! وكذلك used to تصبح (didn\'t use to) بدون d!',
      comparisonTitleAr: 'مقارنة بين حدث حصل في الماضي وبين عادة سابقة (Used to):',
      comparisonPairs: [
        {
          subject: 'Past Simple (حدث محدد)',
          rule: 'تصريف ثانٍ محدد بوقت',
          exampleEn: 'Majid went to Dubai last year.',
          exampleAr: 'ماجد ذهب إلى دبي العام الماضي.',
          note: 'حدث تم وانتهى العام الماضي',
        },
        {
          subject: 'Used to (عادة كانت مستمرة وانقطعت)',
          rule: 'used to + مصدر الفعل',
          exampleEn: 'Majid used to live in Abha, but now he lives in Riyadh.',
          exampleAr: 'ماجد كان معتاداً أن يعيش في أبها، لكنه الآن يعيش في الرياض.',
          note: 'عادة سكن سابقة تغيرت في الحاضر',
        },
        {
          subject: 'النفي بـ didn\'t',
          rule: 'didn\'t + مصدر الفعل',
          exampleEn: 'He didn\'t go to school yesterday because he was sick.',
          exampleAr: 'هو لم يذهب للمدرسة بالأمس لأنه كان مريضاً.',
          note: 'go عادت للمصدر بعد didn\'t',
        },
        {
          subject: 'نفي Used to',
          rule: 'didn\'t use to + مصدر',
          exampleEn: 'I didn\'t use to like vegetables when I was seven.',
          exampleAr: 'لم أكن معتاداً على أكل الخضار عندما كان عمري 7 سنوات.',
          note: 'حذفنا حرف d من use',
        },
      ],
    },

    deepBreakdown: {
      rules: [
        {
          title: 'Regular vs Irregular Past Verbs',
          titleAr: 'الأفعال المنتظمة والأفعال الشاذة غير المنتظمة',
          explanationAr: 'الأفعال المنتظمة نضيف لها (ed) مثل (played, visited, worked). أما الأفعال الشاذة فلها أشكال فريدة تحفظ كما هي:',
          tag: 'تصريف الماضي',
          details: [
            'be -> was (مع I, he, she, it) / were (مع you, we, they)',
            'go -> went, have -> had, see -> saw, buy -> bought, come -> came, write -> wrote',
            'grow up -> grew up, win -> won, meet -> met, speak -> spoke',
          ],
          examples: [
            { en: 'King Abdulaziz founded the Kingdom of Saudi Arabia in 1932.', ar: 'أسس الملك عبدالعزيز المملكة العربية السعودية عام 1932.', highlight: 'founded (فعل منتظم)' },
            { en: 'He was born in Riyadh and grew up in Kuwait.', ar: 'ولد في الرياض ونشأ في الكويت.', highlight: 'was born / grew up' },
          ],
        },
        {
          title: 'Deep Rule: "Used to" for Past Habits',
          titleAr: 'قاعدة Used to التفصيلية للعادات السابقة المنقطعة',
          explanationAr: 'تستخدم Used to فقط للحديث عن عادات أو حالات كانت موجودة في الماضي ولم تعد موجودة الآن:',
          tag: 'Used to',
          formula: 'Affirmative: Subject + used to + Base Verb | Negative: Subject + didn\'t use to + Base Verb | Question: Did + Subject + use to + Base Verb?',
          details: [
            'في الإثبات: I used to ride my bike to school. (كنت متعوداً)',
            'في النفي: I didn\'t use to like spicy food. (انتبه: use بدون حرف d)',
            'في السؤال: Did you use to play football in the street? (use بدون حرف d)',
          ],
          examples: [
            { en: 'People used to travel on camels before cars were invented.', ar: 'كان الناس معتادين على السفر على الجمال قبل اختراع السيارات.', highlight: 'used to travel' },
            { en: 'She didn\'t use to wear glasses when she was younger.', ar: 'لم تكن معتادة على ارتداء النظارات عندما كانت أصغر سناً.', highlight: 'didn\'t use to' },
          ],
        },
        {
          title: 'Past Time Expressions',
          titleAr: 'الكلمات الدالة على الماضي وموقعها',
          explanationAr: 'تأتي هذه الكلمات لتؤكد وقوع الحدث في الماضي، وتوضع عادة في بداية أو نهاية الجملة:',
          tag: 'الكلمات الدالة',
          details: [
            'yesterday (أمس), last night / last week / last year (الماضي)',
            'two days ago / three years ago (منذ)',
            'in 2010 / in the 19th century (في سنة ماضية)',
          ],
          examples: [
            { en: 'I saw my best friend two hours ago.', ar: 'رأيت صديقي المفضل منذ ساعتين.', highlight: 'two hours ago' },
          ],
        },
      ],
    },

    realisticExamples: [
      {
        category: 'أمثلة واقعية: الذكريات والطفولة',
        items: [
          { en: 'I used to wake up late on weekends when I was in primary school.', ar: 'كنت معتاداً أن أستيقظ متأخراً في عطلات نهاية الأسبوع عندما كنت في الابتدائية.', context: 'عادة طفولة سابقة' },
          { en: 'My grandfather used to tell us fascinating stories by the campfire.', ar: 'كان جدي معتاداً أن يروي لنا قصصاً مشوقة بجوار نار المخيم.', context: 'ذكريات عائلية دافئة' },
          { en: 'We used to live in a small traditional house in the old village.', ar: 'كنا معتادين على العيش في بيت تقليدي صغير في القرية القديمة.', context: 'مكان سكن سابق' },
        ],
      },
      {
        category: 'أمثلة واقعية: أحداث تاريخية وسير شخصيات',
        items: [
          { en: 'Arthur Conan Doyle created the famous detective Sherlock Holmes in 1887.', ar: 'ابتكر آرثر كونان دويل شخصية المحقق الشهير شيرلوك هولمز عام 1887.', context: 'حدث أدبي تاريخي' },
          { en: 'Saudi Arabia won the Asian Cup football tournament in 1984.', ar: 'فازت المملكة العربية السعودية ببطولة كأس آسيا لكرة القدم عام 1984.', context: 'إنجاز رياضي وطني' },
          { en: 'Archaeologists discovered ancient rock inscriptions in Al-Ula.', ar: 'اكتشف علماء الآثار نقوشاً صخرية قديمة في العلا.', context: 'اكتشاف أثري' },
        ],
      },
      {
        category: 'أمثلة واقعية: المقارنة بين الماضي والحاضر',
        items: [
          { en: 'My father didn\'t use to have a smartphone twenty years ago.', ar: 'لم يكن والدي معتاداً أن يمتلك هاتفاً ذكياً قبل عشرين عاماً.', context: 'تغير تكنولوجي' },
          { en: 'Did you use to walk to school every morning?', ar: 'هل كنت معتاداً أن تمشي إلى المدرسة كل صباح؟', context: 'سؤال عن عادات سابقة' },
        ],
      },
    ],

    negationAndQuestions: {
      negationFormula: "Subject + didn't + Base Verb | Subject + didn't use to + Base Verb",
      negationNotesAr: "تذكر دائماً: didn't تأخذ الماضي، لذلك الفعل بعدها يعود إلى أصله المجرد (didn't go وليس didn't went ❌)، و(didn't use to وليس didn't used to ❌).",
      negationExamples: [
        { en: "He didn't go to school yesterday.", ar: "هو لم يذهب إلى المدرسة بالأمس.", tip: "go مجردة بعد didn't" },
        { en: "I didn't use to like seafood.", ar: "لم أكن معتاداً على حب المأكولات البحرية.", tip: "use بدون d" },
        { en: "They didn't buy the tickets last night.", ar: "هم لم يشتروا التذاكر الليلة الماضية.", tip: "buy في المصدر" },
      ],
      questionFormula: "Did + Subject + Base Verb...? | Did + Subject + use to + Base Verb...?",
      questionNotesAr: "نبدأ السؤال بـ Did، ويأتي الفاعل ثم الفعل المجرد.",
      questionExamples: [
        { q: "Did you visit the museum last Saturday?", a: "Yes, I did. / No, I didn't.", ar: "هل زرت المتحف السبت الماضي؟" },
        { q: "Did he use to live in Medina?", a: "Yes, he did. / No, he didn't.", ar: "هل كان معتاداً أن يعيش في المدينة المنورة؟" },
        { q: "Where were you born?", a: "I was born in Jeddah.", ar: "أين ولدت؟" },
        { q: "When did they arrive at the airport?", a: "They arrived at 9:00 PM.", ar: "متى وصلوا إلى المطار؟" },
      ],
    },

    commonMistakes: [
      {
        wrong: "Did you used to play football? ❌",
        correct: "Did you use to play football? ✅",
        reasonAr: "بعد Did نحذف حرف (d) من used لتصبح use to.",
      },
      {
        wrong: "He didn't went to the market yesterday. ❌",
        correct: "He didn't go to the market yesterday. ✅",
        reasonAr: "بعد didn't نستخدم الفعل في المصدر المجرد (go) وليس الماضي (went).",
      },
      {
        wrong: "I was born in 2010 in Riyadh. / He were born. ❌",
        correct: "He was born in Riyadh. ✅",
        reasonAr: "مع الضمائر المفردة He, She, It, I نستخدم was وليس were.",
      },
    ],

    practiceQuestions: [
      {
        id: 1,
        question: "When he was a young boy, Tariq _____ live in a small mountain village.",
        options: ["used to", "use to", "is used to", "uses to"],
        correct: 0,
        explanationAr: "في الجملة المثبتة عن عادة ماضية نستخدم (used to + المصدر).",
      },
      {
        id: 2,
        question: "Did you _____ have short hair when you were ten?",
        options: ["use to", "used to", "using to", "uses to"],
        correct: 0,
        explanationAr: "بعد أداة السؤال (Did) نحذف حرف d ونستخدم (use to).",
      },
      {
        id: 3,
        question: "Arthur _____ the final match yesterday because he was sick.",
        options: ["didn't play", "didn't played", "wasn't play", "not played"],
        correct: 0,
        explanationAr: "في نفي الماضي البسيط نستخدم (didn't + مصدر الفعل المجرد: didn't play).",
      },
      {
        id: 4,
        question: "My grandfather _____ in a big multinational company thirty years ago.",
        options: ["worked", "works", "is working", "work"],
        correct: 0,
        explanationAr: "وجود (thirty years ago) يدل على حدث منتهٍ في الماضي، فنستخدم التصريف الثاني (worked).",
      },
    ],
  },

  // ==========================================
  // UNIT 3: When Things Go Wrong (الماضي المستمر والروابط When & While)
  // ==========================================
  {
    id: 'u3-past-progressive-when-while',
    unitId: 3,
    unitTitle: 'الوحدة الثالثة: When Things Go Wrong',
    title: 'Past Progressive with When & While',
    titleAr: 'الماضي المستمر ومقاطعة الأحداث بـ (When & While)',
    badge: 'الحوادث والمواقف المفاجئة',
    summaryAr: 'شرح شامل لقاعدة الماضي المستمر (was/were + v-ing) للتعبير عن حدث كان مستمراً في الماضي ثم قاطعه حدث ماضٍ بسيط ومفاجئ، مع الاستخدام الدقيق للروابط While و When.',
    
    simplifiedExplanation: {
      coreIdeaAr: 'تخيل أنك كنت مندمجاً في فعل شيء مستمر في الماضي (مثل: كنت أقود سيارتي 🚗)، وفجأة حدث أمر سريع ومفاجئ قاطعك (مثل: رن هاتفي 📱!). الحدث الطويل المستمر نضعه في الماضي المستمر (was/were + ing)، والحدث السريع القاطع نضعه في الماضي البسيط (past simple).',
      whyItMattersAr: 'لأنك تستخدمها كلما رويت موقفاً مفاجئاً أو حادثاً أو أمراً غير متوقع حدث لك أو لزملائك.',
      goldenRuleAr: 'الرابط (While) يعني "بينما" ويأتي بعده دائماً الحدث الطويل المستمر (was/were + ing). أما الرابط (When) فيعني "عندما" ويأتي بعده غالباً الحدث القاطع في الماضي البسيط (past simple)!',
      comparisonTitleAr: 'مقارنة دقيقة بين الرابطين While و When:',
      comparisonPairs: [
        {
          subject: 'While (بينما)',
          rule: 'While + Past Progressive (was/were + ing)',
          exampleEn: 'While he was driving home, a tire blew out.',
          exampleAr: 'بينما كان يقود سيارته للبيت، انفجر إطار السيارة.',
          note: 'القيادة كانت مستمرة، وانفجار الإطار قاطعها',
        },
        {
          subject: 'When (عندما)',
          rule: 'When + Past Simple (تصريف ثانٍ)',
          exampleEn: 'He was driving home when a tire blew out.',
          exampleAr: 'كان يقود سيارته للبيت عندما انفجر الإطار.',
          note: 'when جاء بعدها الماضي البسيط blew out',
        },
        {
          subject: 'حدثان مستمران معاً',
          rule: 'While + ing, while + ing',
          exampleEn: 'While I was studying, my brother was playing games.',
          exampleAr: 'بينما كنت أنا أدرس، كان أخي يلعب بالألعاب.',
          note: 'حدثان مستمران في نفس التوقيت دون مقاطعة',
        },
      ],
    },

    deepBreakdown: {
      rules: [
        {
          title: 'Formation of Past Progressive',
          titleAr: 'تركيب زمن الماضي المستمر وصياغته',
          explanationAr: 'يتكون الماضي المستمر من فعل الكينونة في الماضي (was/were) متبوعاً بالفعل مضافاً له ing:',
          tag: 'تركيب الزمن',
          formula: 'I / He / She / It + was + Verb-ing | You / We / They + were + Verb-ing',
          details: [
            'was مع المفرد والمتكلم: I was reading, He was sleeping, It was raining.',
            'were مع الجمع والمخاطب: We were walking, They were waiting, You were studying.',
          ],
          examples: [
            { en: 'It was raining heavily at 4:00 PM yesterday.', ar: 'كانت السماء تمطر بغزارة في تمام الرابعة عصراً بالأمس.', highlight: 'was raining' },
            { en: 'They were fixing the water pipe all afternoon.', ar: 'كانوا يصلحون ماسورة المياه طوال فترة بعد الظهر.', highlight: 'were fixing' },
          ],
        },
        {
          title: 'Interrupted Past Actions (When vs While)',
          titleAr: 'قاعدة مقاطعة الأحداث والتفريق الجوهري بين When و While',
          explanationAr: 'عندما يتقاطع حدث طويل مع حدث مفاجئ قصير:',
          tag: 'الربط بين الأزمنة',
          details: [
            'القاعدة ١: While + [was/were + v-ing] , [Past Simple]. مثال: While she was cooking, she burned her hand.',
            'القاعدة ٢: [was/were + v-ing] + when + [Past Simple]. مثال: She was cooking when she burned her hand.',
          ],
          examples: [
            { en: 'While Arthur was cycling in the park, he fell off his bike.', ar: 'بينما كان آرثر يقود دراجته في الحديقة، سقط من عليها.', highlight: 'While was cycling ... fell off' },
            { en: 'I was sleeping peacefully when the fire alarm rang.', ar: 'كنت نائماً بسلام عندما رن جرس إنذار الحريق.', highlight: 'was sleeping ... when rang' },
          ],
        },
      ],
    },

    realisticExamples: [
      {
        category: 'أمثلة واقعية: مواقف طارئة وحوادث مفاجئة',
        items: [
          { en: 'While we were driving on King Fahd Road, our car ran out of fuel.', ar: 'بينما كنا نقود على طريق الملك فهد، نفد الوقود من سيارتنا.', context: 'عطل مفاجئ أثناء القيادة' },
          { en: 'The electricity went out while I was taking an online exam.', ar: 'انقطعت الكهرباء بينما كنت أؤدي اختباراً عبر الإنترنت.', context: 'موقف مفاجئ في المنزل' },
          { en: 'Sultan broke his ankle while he was playing football in the tournament.', ar: 'كسر سلطان كاحله بينما كان يلعب كرة القدم في البطولة.', context: 'إصابة رياضية' },
          { en: 'My mother dropped the glass when she heard the loud noise outside.', ar: 'أسقطت أمي الكأس الزجاجي عندما سمعت الصوت العالي في الخارج.', context: 'ردة فعل مفاجئة' },
        ],
      },
    ],

    negationAndQuestions: {
      negationFormula: "Subject + wasn't / weren't + Verb-ing",
      negationNotesAr: "في النفي نضيف not إلى was أو were مباشرة فتصبح wasn't أو weren't مع بقاء الـ ing.",
      negationExamples: [
        { en: "I wasn't paying attention when the teacher asked the question.", ar: "لم أكن منتبهاً عندما طرح المعلم السؤال.", tip: "wasn't paying" },
        { en: "They weren't speeding when the police officer stopped them.", ar: "لم يكونوا مسرعين عندما أوقفهم ضابط الشرطة.", tip: "weren't speeding" },
      ],
      questionFormula: "Was / Were + Subject + Verb-ing...? | What were you doing when...?",
      questionNotesAr: "نبدأ السؤال بـ Was أو Were، أو بأداة استفهام مثل What were you doing when...?",
      questionExamples: [
        { q: "What were you doing when the earthquake happened?", a: "I was having dinner with my family.", ar: "ماذا كنت تفعل عندما حدث الزلزال؟" },
        { q: "Was he wearing a seatbelt during the collision?", a: "Yes, he was. / No, he wasn't.", ar: "هل كان يرتدي حزام الأمان أثناء الاصطدام؟" },
      ],
    },

    commonMistakes: [
      {
        wrong: "While he drove home, he had an accident. ❌",
        correct: "While he was driving home, he had an accident. ✅",
        reasonAr: "بعد While يجب استخدام الماضي المستمر (was driving) لأن القيادة حدث طويل مستمر.",
      },
      {
        wrong: "I was sleeping when the phone was ringing. ❌",
        correct: "I was sleeping when the phone rang. ✅",
        reasonAr: "رنين الهاتف حدث مفاجئ قاطع النوم، فيوضع في الماضي البسيط (rang) بعد when.",
      },
    ],

    practiceQuestions: [
      {
        id: 1,
        question: "While Nawal _____ dinner in the kitchen, she accidentally cut her finger.",
        options: ["was preparing", "prepared", "is prepare", "prepares"],
        correct: 0,
        explanationAr: "بعد (While) نستخدم الماضي المستمر المفرد (was preparing).",
      },
      {
        id: 2,
        question: "The lights suddenly went out when we _____ the final exam.",
        options: ["were writing", "wrote", "are writing", "write"],
        correct: 0,
        explanationAr: "كتابة الامتحان كانت حدثاً مستمراً قاطعه انقطاع النور المفاجئ: we were writing.",
      },
    ],
  },

  // ==========================================
  // UNIT 4: You Are What You Eat (الأسماء المعدودة وغير المعدودة و Quantifiers والضمائر المنعكسة)
  // ==========================================
  {
    id: 'u4-count-uncount-quantifiers',
    unitId: 4,
    unitTitle: 'الوحدة الرابعة: You Are What You Eat',
    title: 'Countable / Uncountable Nouns & Quantifiers',
    titleAr: 'المعدود وغير المعدود، محددات الكمية (Few/Little)، والضمائر المنعكسة',
    badge: 'الطعام، الوصفات، ومحددات الكميات',
    summaryAr: 'شرح متعمق لكيفية التمييز بين الأسماء المعدودة (Countable) وغير المعدودة (Uncountable)، واستخدام أدوات التعبير عن الكمية (some, any, much, many, a few, a little)، والضمائر المنعكسة (myself, himself...).',
    
    simplifiedExplanation: {
      coreIdeaAr: 'الأسماء في الإنجليزية نوعان: معدود (يمكن عده بالواحدة وله جمع ينتهي بـ s مثل apples, eggs, carrots)، وغير معدود (سوائل، حبوب، مشاعر، مواد لا تعد بالواحدة مثل water, milk, rice, sugar, oil, cheese).',
      whyItMattersAr: 'لأنك تستخدمه عند التسوق، قراءة وصفات الطبخ والوجبات، وطلب الطعام في المطاعم.',
      goldenRuleAr: 'المعدود يأخذ (Many / A few)، وغير المعدود يأخذ (Much / A little). أما (Some) فتأتي في الجمل المثبتة، و (Any) تأتي في النفي والسؤال!',
      comparisonTitleAr: 'جدول المقارنة الذهبي بين المعدود وغير المعدود:',
      comparisonPairs: [
        {
          subject: 'العدد الكثير',
          rule: 'Many (للمعدود) / Much (لغير المعدود)',
          exampleEn: 'How many eggs do we need? / How much milk is left?',
          exampleAr: 'كم بيضة نحتاج؟ / كم كمية الحليب المتبقية؟',
          note: 'eggs معدود جمع، milk غير معدود مفرد',
        },
        {
          subject: 'الكمية القليلة',
          rule: 'A few (للمعدود) / A little (لغير المعدود)',
          exampleEn: 'There are a few apples. / There is a little sugar.',
          exampleAr: 'هناك بضع تفاحات (قليل معدود) / هناك القليل من السكر (غير معدود).',
          note: 'a few + جمع / a little + مفرد غير معدود',
        },
        {
          subject: 'Some (بعض)',
          rule: 'في الجمل المثبتة للنوعين',
          exampleEn: 'We have some fresh bananas and some cheese.',
          exampleAr: 'لدينا بعض الموز الطازج وبعض الجبن.',
          note: 'تأتي مع المعدود وغير المعدود في الإثبات',
        },
        {
          subject: 'Any (أي)',
          rule: 'في النفي والاستفهام',
          exampleEn: 'Is there any milk? / We don\'t have any onions.',
          exampleAr: 'هل يوجد أي حليب؟ / ليس لدينا أي بصل.',
          note: 'حصرياً في السؤال والنفي',
        },
      ],
    },

    deepBreakdown: {
      rules: [
        {
          title: 'Countable vs Uncountable Nouns',
          titleAr: 'التفريق الدقيق بين المعدود وغير المعدود',
          explanationAr: 'الاسم غير المعدود يعامل دائماً معاملة المفرد (يأخذ is / was ولا يضاف له s جمع أبداً):',
          tag: 'تصنيف الأسماء',
          details: [
            'معدود (Countable): apple/apples, tomato/tomatoes, sandwich/sandwiches, bottle/bottles.',
            'غير معدود (Uncountable): water, juice, milk, bread, butter, meat, cheese, rice, flour, salt, soup.',
          ],
          examples: [
            { en: 'Milk is good for your bones and teeth.', ar: 'الحليب مفيد لعظامك وأسنانك (عومل كمفرد: is).', highlight: 'Milk is' },
            { en: 'Apples are rich in vitamins.', ar: 'التفاح غني بالفيتامينات (جمع: are).', highlight: 'Apples are' },
          ],
        },
        {
          title: 'Reflexive Pronouns',
          titleAr: 'الضمائر المنعكسة (Reflexive Pronouns)',
          explanationAr: 'تستخدم عندما يكون الفاعل والمفعول به نفس الشخص، أو للتأكيد على أن الفاعل قام بالعمل بنفسه دون مساعدة:',
          tag: 'الضمائر المنعكسة',
          details: [
            'I -> myself (بنفسي), You -> yourself (بنفسك) / yourselves (بأنفسكم)',
            'He -> himself (بنفسه), She -> herself (بنفسها), It -> itself (بنفسه/ها لغير العاقل)',
            'We -> ourselves (بأنفسنا), They -> themselves (بأنفسهم)',
          ],
          examples: [
            { en: 'Nawal made the fruit salad herself.', ar: 'صنعت نوال سلطة الفواكه بنفسها.', highlight: 'herself' },
            { en: 'The children prepared breakfast themselves.', ar: 'أعد الأطفال طعام الإفطار بأنفسهم.', highlight: 'themselves' },
            { en: 'Be careful! Don\'t burn yourself with the hot oven.', ar: 'كن حذراً! لا تحرق نفسك بالفرن الساخن.', highlight: 'yourself' },
          ],
        },
      ],
    },

    realisticExamples: [
      {
        category: 'أمثلة واقعية: وصفات الطبخ والمطبخ',
        items: [
          { en: 'First, chop two tomatoes and add a little olive oil.', ar: 'أولاً، افرم حبتي طماطم وأضف القليل من زيت الزيتون.', context: 'خطوات إعداد وجبة' },
          { en: 'We only need a few eggs to bake this delicious chocolate cake.', ar: 'نحتاج فقط إلى بضع بيضات لخبز هذه الكعكة اللذيذة.', context: 'مقادير كعكة (معدود قليل)' },
          { en: 'Is there any cheese left in the refrigerator?', ar: 'هل بقي أي جبن في الثلاجة؟', context: 'سؤال عن طعام متوفر' },
          { en: 'There isn\'t any salt in this soup; it tastes very plain.', ar: 'لا يوجد أي ملح في هذا الحساء؛ طعمه خفيف جداً.', context: 'نفي كمية غير معدودة' },
        ],
      },
    ],

    negationAndQuestions: {
      negationFormula: "There isn't any + Uncountable | There aren't any + Plural Countable",
      negationNotesAr: "في النفي نستخدم isn't any مع غير المعدود، و aren't any مع الجمع المعدود.",
      negationExamples: [
        { en: "There isn't any butter on the plate.", ar: "لا توجد أي زبدة على الطبق.", tip: "isn't any مع butter" },
        { en: "There aren't any bananas in the basket.", ar: "لا يوجد أي موز في السلة.", tip: "aren't any مع bananas" },
      ],
      questionFormula: "How much + Uncountable...? | How many + Plural Countable...?",
      questionNotesAr: "للسؤال عن السعر أو الكمية غير المعدودة: How much. وللسؤال عن العدد: How many.",
      questionExamples: [
        { q: "How many sandwiches did you eat?", a: "I ate two sandwiches.", ar: "كم شطيرة أكلت؟" },
        { q: "How much water do you drink a day?", a: "I drink about two liters.", ar: "كم كمية الماء التي تشربها يومياً؟" },
      ],
    },

    commonMistakes: [
      {
        wrong: "There is a few milk in the bottle. ❌",
        correct: "There is a little milk in the bottle. ✅",
        reasonAr: "الحليب (milk) غير معدود، فيأخذ a little وليس a few.",
      },
      {
        wrong: "We don't have some onions. ❌",
        correct: "We don't have any onions. ✅",
        reasonAr: "في الجمل المنفية نستخدم (any) وليس (some).",
      },
      {
        wrong: "He hurt hisself while cooking. ❌",
        correct: "He hurt himself while cooking. ✅",
        reasonAr: "الضمير المنعكس الصحيح من He هو (himself) ولا توجد كلمة hisself في اللغة الإنجليزية.",
      },
    ],

    practiceQuestions: [
      {
        id: 1,
        question: "Could you please buy _____ bread from the local bakery?",
        options: ["some", "any", "many", "a few"],
        correct: 0,
        explanationAr: "في الطلبات المؤدبة والجمل المثبتة مع غير المعدود (bread) نستخدم (some).",
      },
      {
        id: 2,
        question: "How _____ bottles of mineral water do we need for the picnic?",
        options: ["many", "much", "little", "any"],
        correct: 0,
        explanationAr: "كلمة (bottles) جمع معدود، لذا نسأل بـ (How many).",
      },
      {
        id: 3,
        question: "Nawal cut _____ with the sharp kitchen knife.",
        options: ["herself", "himself", "myself", "themselves"],
        correct: 0,
        explanationAr: "الفاعل (Nawal = She) والضمير المنعكس المطابق لها هو (herself).",
      },
    ],
  },

  // ==========================================
  // UNIT 5: Since When? (المضارع التام مع Since & For)
  // ==========================================
  {
    id: 'u5-present-perfect-since-for',
    unitId: 5,
    unitTitle: 'الوحدة الخامسة: Since When?',
    title: 'Present Perfect with Since and For',
    titleAr: 'المضارع التام (have/has + p.p) والتفريق بين Since و For',
    badge: 'الخبرات والتجارب والمدة الزمنية',
    summaryAr: 'شرح متعمق للمضارع التام (Present Perfect): تركيبه، متى نستخدمه لربط الماضي بالحاضر، والتفريق الحاسم بين Since (نقطة بداية الوقت) و For (طول المدة الإجمالية).',
    
    simplifiedExplanation: {
      coreIdeaAr: 'المضارع التام هو الجسر الذي يربط الماضي بالحاضر! نستخدمه لحدث بدأ في الماضي وما زال مستمراً حتى الآن، أو حدث وقع في الماضي ونتائجه واضحة الآن.',
      whyItMattersAr: 'لأنك تستخدمه لقول: "أنا أعيش في هذه المدينة منذ 5 سنوات"، أو "أنا أدرس الإنجليزية منذ عام 2020"، أو "هل سبق لك أن زرت مكة المكرمة؟".',
      goldenRuleAr: 'قاعدة التفريق بين Since و For السحرية: (Since) تعني "منذ" ويأتي بعدها اسم الوقت أو نقطة البداية المحددة (سنة 2018، يوم الاثنين، الساعة 4:00، شهر مايو). أما (For) فتعني "لمدة" ويأتي بعدها عدد محسوب للمدة (خمس سنوات، 3 ساعات، أسبوعين، وقت طويل)!',
      comparisonTitleAr: 'جدول المقارنة الحاسم بين Since و For:',
      comparisonPairs: [
        {
          subject: 'Since (نقطة بداية الزمن)',
          rule: 'Since + سنة / يوم / شهر / حدث محدد',
          exampleEn: 'I have lived here since 2015.',
          exampleAr: 'أنا أعيش هنا منذ عام 2015.',
          note: 'سنة البداية محددة بالضبط',
        },
        {
          subject: 'For (طول المدة المحسوبة)',
          rule: 'For + رقم معدود (سنوات/أيام/ساعات)',
          exampleEn: 'I have lived here for nine years.',
          exampleAr: 'أنا أعيش هنا لمدة تسع سنوات.',
          note: 'مدة زمنية محسوبة مجمعة',
        },
        {
          subject: 'Since (حدث بالماضي)',
          rule: 'Since + Past Simple clause',
          exampleEn: 'He has worked here since he graduated.',
          exampleAr: 'هو يعمل هنا منذ أن تخرج من الجامعة.',
          note: 'جملة ماضية تحدد نقطة البداية',
        },
        {
          subject: 'For (مدة غير محددة برقم)',
          rule: 'For a long time / for ages',
          exampleEn: 'We haven\'t seen Arthur for a long time.',
          exampleAr: 'لم نرَ آرثر لفترة طويلة من الوقت.',
          note: 'طول مدة عامة',
        },
      ],
    },

    deepBreakdown: {
      rules: [
        {
          title: 'Structure of Present Perfect',
          titleAr: 'تركيب وصياغة المضارع التام',
          explanationAr: 'يتكون من الفعل المساعد (have / has) متبوعاً بالتصريف الثالث للفعل (Past Participle - p.p):',
          tag: 'تركيب الزمن',
          formula: 'I / You / We / They + have + p.p | He / She / It + has + p.p',
          details: [
            'الأفعال المنتظمة: التصريف الثالث ينتهي بـ ed مثل (lived, played, visited, worked).',
            'الأفعال الشاذة: تحفظ تصريفاتها الثالثة (be -> been, see -> seen, go -> gone, write -> written, eat -> eaten, drive -> driven).',
          ],
          examples: [
            { en: 'They have built a magnificent new stadium in Riyadh.', ar: 'لقد بنوا ملعباً جديداً رائعاً في الرياض.', highlight: 'have built' },
            { en: 'Dr. Noura has published three scientific research papers.', ar: 'نشرت الدكتورة نورة ثلاث أوراق بحثية علمية.', highlight: 'has published' },
          ],
        },
        {
          title: 'Deep Rule: Since vs For Rules',
          titleAr: 'قائمة كلمات Since و For المتكررة في الامتحانات',
          explanationAr: 'احفظ هذه الثنائيات لضمان الدرجة الكاملة:',
          tag: 'ثنائيات Since و For',
          details: [
            'يأتي مع Since: since yesterday, since 2010, since 7:00 AM, since last Monday, since June, since childhood, since I was a boy.',
            'يأتي مع For: for two hours, for three days, for five months, for ten years, for a long time, for an hour.',
          ],
          examples: [
            { en: 'She has been a teacher since 2012.', ar: 'هي معلمة منذ عام 2012.', highlight: 'since 2012' },
            { en: 'She has been a teacher for over ten years.', ar: 'هي معلمة لأكثر من عشر سنوات.', highlight: 'for over ten years' },
          ],
        },
      ],
    },

    realisticExamples: [
      {
        category: 'أمثلة واقعية: الإنجازات والمدة في السعودية',
        items: [
          { en: 'King Salman has ruled the Kingdom since 2015.', ar: 'يحكم الملك سلمان المملكة منذ عام 2015.', context: 'حقيقة وطنية وتاريخية' },
          { en: 'I have studied at this intermediate school for three years.', ar: 'درست في هذه المدرسة المتوسطة لمدة ثلاث سنوات.', context: 'مسيرة تعليمية شخصية' },
          { en: 'Sultan has owned this laptop since last September.', ar: 'يمتلك سلطان هذا الحاسوب المحمول منذ سبتمبر الماضي.', context: 'ملكية جهاز وممتلكات' },
          { en: 'We have known our neighbours for a very long time.', ar: 'نحن نعرف جيراننا منذ فترة طويلة جداً من الزمن.', context: 'علاقات اجتماعية' },
        ],
      },
    ],

    negationAndQuestions: {
      negationFormula: "Subject + haven't / hasn't + Past Participle (p.p)",
      negationNotesAr: "في النفي نضع not بعد have أو has مباشرة، ويبقى الفعل في التصريف الثالث (p.p).",
      negationExamples: [
        { en: "He hasn't finished his project yet.", ar: "هو لم ينهِ مشروعه حتى الآن.", tip: "hasn't + finished" },
        { en: "We haven't seen him since last Friday.", ar: "نحن لم نره منذ يوم الجمعة الماضي.", tip: "haven't + seen" },
      ],
      questionFormula: "Have / Has + Subject + p.p...? | How long have/has + Subject + p.p...?",
      questionNotesAr: "للسؤال عن المدة الزمنية نبدأ بـ (How long have you...?).",
      questionExamples: [
        { q: "How long have you lived in this city?", a: "I have lived here for seven years.", ar: "منذ متى وأنت تعيش في هذه المدينة؟" },
        { q: "Has he ever visited London?", a: "Yes, he has. / No, he hasn't.", ar: "هل سبق له أن زار لندن؟" },
      ],
    },

    commonMistakes: [
      {
        wrong: "I have lived in Jeddah for 2018. ❌",
        correct: "I have lived in Jeddah since 2018. ✅",
        reasonAr: "عام 2018 نقطة بداية محددة، فيأخذ (since) وليس (for).",
      },
      {
        wrong: "He has been sick since three days. ❌",
        correct: "He has been sick for three days. ✅",
        reasonAr: "ثلاثة أيام (three days) مدة زمنية محسوبة، فتأخذ (for) وليس (since).",
      },
      {
        wrong: "She has already ate lunch. ❌",
        correct: "She has already eaten lunch. ✅",
        reasonAr: "بعد has نستخدم التصريف الثالث (eaten) وليس الماضي البسيط (ate).",
      },
    ],

    practiceQuestions: [
      {
        id: 1,
        question: "Mr. Ahmad has taught English at our school _____ 2016.",
        options: ["since", "for", "in", "ago"],
        correct: 0,
        explanationAr: "السنة المحددة (2016) تأخذ أداة الربط (since).",
      },
      {
        id: 2,
        question: "They have waited at the train station _____ two hours.",
        options: ["for", "since", "from", "at"],
        correct: 0,
        explanationAr: "المدة المحسوبة (two hours) تأخذ حرف الجر (for).",
      },
    ],
  },

  // ==========================================
  // UNIT 6: Do You Know Where It Is? (المقارنة والتفضيل والاتجاهات)
  // ==========================================
  {
    id: 'u6-comparatives-superlatives',
    unitId: 6,
    unitTitle: 'الوحدة السادسة: Do You Know Where It Is?',
    title: 'Comparative and Superlative Adjectives',
    titleAr: 'المقارنة والتفضيل بين الصفات، وحروف جر الأماكن والاتجاهات',
    badge: 'المقارنات، الأماكن، والسياحة',
    summaryAr: 'شرح متعمق لصياغة المقارنة (er / more ... than) والتفضيل (the ... -est / the most) مع الصفات القصيرة والطويلة والشاذة، مع حروف جر الأماكن والاتجاهات.',
    
    simplifiedExplanation: {
      coreIdeaAr: 'عندما تقارن بين شيئين أو شخصين نستخدم المقارنة (Comparative: فلان أطول من فلان). وعندما تفضل شيئاً واحداً على المجموعة كلها نستخدم التفضيل (Superlative: فلان هو الأطول في الفصل).',
      whyItMattersAr: 'لأنك تستخدمها لوصف مدينتك، مقارنة الطقس، اختيار أفضل هاتف أو سيارة، والتحدث عن معالم المملكة مقارنة بدول العالم.',
      goldenRuleAr: 'حجم الصفة هو الحكم! إذا كانت الصفة قصيرة ذات مقطع واحد (tall, fast, hot)، نضيف لها (-er than) في المقارنة، و (the ... -est) في التفضيل. وإذا كانت طويلة ذات مقاطع متعددة (expensive, dangerous, beautiful)، نضع قبلها (more ... than) في المقارنة، و (the most ...) في التفضيل!',
      comparisonTitleAr: 'مقارنة شاملة بين الصفات القصيرة والطويلة:',
      comparisonPairs: [
        {
          subject: 'صفة قصيرة: fast (سريع)',
          rule: 'faster than / the fastest',
          exampleEn: 'A cheetah is faster than a lion. The cheetah is the fastest animal.',
          exampleAr: 'الفهد أسرع من الأسد. الفهد هو أسرع حيوان على الإطلاق.',
          note: 'أضفنا er للمقارنة و est للتفضيل',
        },
        {
          subject: 'صفة طويلة: dangerous (خطير)',
          rule: 'more dangerous than / the most dangerous',
          exampleEn: 'Rock climbing is more dangerous than jogging.',
          exampleAr: 'تسلق الصخور أكثر خطورة من الجري الخفيف.',
          note: 'استخدمنا more لأن الكلمة طويلة',
        },
        {
          subject: 'صفات شاذة: good / bad',
          rule: 'better than / the best | worse than / the worst',
          exampleEn: 'My grade today is better than yesterday. This is the best day ever!',
          exampleAr: 'درجتي اليوم أفضل من الأمس. هذا أفضل يوم على الإطلاق!',
          note: 'good تتحول إلى better و best',
        },
      ],
    },

    deepBreakdown: {
      rules: [
        {
          title: 'Short Adjectives Rules & Spelling',
          titleAr: 'قواعد الصفات القصيرة وتغييرات الإملاء',
          explanationAr: 'الصفات ذات المقطع الواحد تخضع لقواعد إملائية دقيقة:',
          tag: 'الصفات القصيرة',
          details: [
            'إذا انتهت بحرف ساكن قبله متحرك واحد: نضاعف الحرف الأخير (big -> bigger -> the biggest / hot -> hotter -> the hottest).',
            'إذا انتهت بـ e: نضيف r أو st فقط (nice -> nicer -> the nicest / large -> larger -> the largest).',
            'إذا انتهت بـ y: نحذف y ونضع ier أو iest (happy -> happier -> the happiest / easy -> easier -> the easiest).',
          ],
          examples: [
            { en: 'Riyadh is larger than Abha, but Abha is cooler in summer.', ar: 'الرياض أكبر من أبها، ولكن أبها أبرد في الصيف.', highlight: 'larger than / cooler' },
            { en: 'Mount Everest is the highest mountain in the world.', ar: 'جبل إيفرست هو أعلى جبل في العالم.', highlight: 'the highest' },
          ],
        },
        {
          title: 'Prepositions of Place & Directions',
          titleAr: 'حروف جر الأماكن وإعطاء الاتجاهات',
          explanationAr: 'حروف الجر الأساسية لوصف موقع المعالم والأبنية في المدينة:',
          tag: 'الاتجاهات والأماكن',
          details: [
            'next to (بجانب), across from / opposite (في الجهة المقابلة لـ), between ... and (بين كذا وكذا)',
            'on the corner of (على زاوية شارع), turn right (انعطف يميناً), turn left (انعطف يساراً), go straight (امش للأمام مباشرة).',
          ],
          examples: [
            { en: 'The pharmacy is across from the post office.', ar: 'الصيدلية تقع في الجهة المقابلة لمكتب البريد.', highlight: 'across from' },
            { en: 'The bookstore is between the bank and the cafe.', ar: 'المكتبة تقع بين البنك والمقهى.', highlight: 'between ... and' },
          ],
        },
      ],
    },

    realisticExamples: [
      {
        category: 'أمثلة واقعية: مدن ومعالم المملكة العربية السعودية',
        items: [
          { en: 'Kingdom Centre Tower is one of the most famous skyscrapers in Saudi Arabia.', ar: 'برج المملكة هو واحد من أشهر ناطحات السحاب في المملكة العربية السعودية.', context: 'معلم معماري وطني' },
          { en: 'The red sand dunes in the desert are hotter in August than in November.', ar: 'الكثبان الرملية الحمراء في الصحراء أكثر حرارة في أغسطس مقارنة بنوفمبر.', context: 'مقارنة مناخية' },
          { en: 'The high-speed Haramain Train is much faster than driving by car.', ar: 'قطار الحرمين السريع أسرع بكثير من القيادة بالسيارة.', context: 'مقارنة وسائل مواصلات' },
          { en: 'To reach the National Museum, go straight on King Abdulaziz Road and turn left.', ar: 'للوصول إلى المتحف الوطني، امشِ للأمام في طريق الملك عبدالعزيز ثم انعطف يساراً.', context: 'إعطاء اتجاهات واقعية' },
        ],
      },
    ],

    negationAndQuestions: {
      negationFormula: "Subject + isn't / aren't + as [adjective] as...",
      negationNotesAr: "للتعبير عن أن الشيئين غير متساويين في الصفة نستخدم: isn't as tall as (ليس بنفس طول).",
      negationExamples: [
        { en: "Silver isn't as expensive as gold.", ar: "الفضة ليست باهظة الثمن كالذهب.", tip: "not as ... as" },
        { en: "Walking isn't as fast as cycling.", ar: "المشي ليس سريعاً كركوب الدراجة.", tip: "not as fast as" },
      ],
      questionFormula: "Which is + comparative...? | Which is the + superlative...?",
      questionNotesAr: "للسؤال والمقارنة بين أمرين نستخدم Which is taller...?",
      questionExamples: [
        { q: "Which planet is the closest to the sun?", a: "Mercury is the closest planet.", ar: "أي كوكب هو الأقرب إلى الشمس؟" },
        { q: "Is Jeddah bigger than Medina?", a: "Yes, Jeddah is larger in area and population.", ar: "هل جدة أكبر من المدينة المنورة؟" },
      ],
    },

    commonMistakes: [
      {
        wrong: "Riyadh is more hot than Abha. ❌",
        correct: "Riyadh is hotter than Abha. ✅",
        reasonAr: "صفة hot قصيرة، فلا نضع قبلها more بل نضيف er مع مضاعفة الحرف: hotter than.",
      },
      {
        wrong: "He is the most fast runner. ❌",
        correct: "He is the fastest runner. ✅",
        reasonAr: "صفة fast قصيرة، فنضيف لها est مباشرة: the fastest.",
      },
      {
        wrong: "My drawing is more good than his. ❌",
        correct: "My drawing is better than his. ✅",
        reasonAr: "صفة good شاذة، ومقارنتها هي (better than) وليس more good.",
      },
    ],

    practiceQuestions: [
      {
        id: 1,
        question: "The Arabian oryx is one of _____ animals in the desert reserves.",
        options: ["the most beautiful", "more beautiful", "most beautiful", "beautiful than"],
        correct: 0,
        explanationAr: "تفضيل صفة طويلة على جميع الحيوانات: نستخدم (the most beautiful).",
      },
      {
        id: 2,
        question: "Travelling by plane is usually _____ than travelling by train.",
        options: ["faster", "fastest", "more fast", "the faster"],
        correct: 0,
        explanationAr: "وجود كلمة (than) يعني مقارنة بين اثنين، والصفة قصيرة: faster than.",
      },
    ],
  },
];
