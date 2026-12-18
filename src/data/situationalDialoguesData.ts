export interface SituationalDialogueItem {
  id: string;
  category: string;
  categoryAr: string;
  title: string;
  titleAr: string;
  situationEn: string;
  situationAr: string;
  unitNumber: number;
  grammarFocus: string;
  options: {
    text: string;
    textAr: string;
    isAppropriate: boolean;
    feedback: string;
  }[];
  idealResponse: string;
  idealResponseAr: string;
  dialoguePreview: {
    speaker: string;
    text: string;
    arabic: string;
  }[];
  audioPrompt: string;
}

export const SITUATIONAL_DIALOGUES: SituationalDialogueItem[] = [
  // --- UNIT 1: Lifestyles & Health & Daily Habits ---
  {
    id: 'sit_1',
    unitNumber: 1,
    category: 'Daily Habits & Health',
    categoryAr: 'العادات اليومية والصحة',
    title: 'Inquiring about someone’s workout routine',
    titleAr: 'السؤال عن الروتين الرياضي لشخص ما',
    situationEn: 'You meet a classmate at the sports gym who looks very fit. You want to ask how frequently they practice exercises.',
    situationAr: 'التقيت بزميلك في النادي الرياضي ويبدو في لياقة عالية. وتريد أن تسأله عن مدى تكرار ممارسته للرياضة.',
    grammarFocus: 'How often + Adverbs of Frequency',
    audioPrompt: 'How often do you work out at the gym?',
    idealResponse: 'How often do you work out at the gym?',
    idealResponseAr: 'كم مرة تتدرب في النادي الرياضي؟',
    dialoguePreview: [
      { speaker: 'You', text: 'How often do you work out at the gym?', arabic: 'كم مرة تتدرب في النادي الرياضي؟' },
      { speaker: 'Fahad', text: 'I work out five days a week. I hardly ever skip a session!', arabic: 'أتدرب خمسة أيام أسبوعياً، ونادراً ما أفوّت حصة تدريبية!' }
    ],
    options: [
      {
        text: 'How often do you work out at the gym?',
        textAr: 'كم مرة تتدرب في النادي الرياضي؟',
        isAppropriate: true,
        feedback: 'ممتاز! "How often" هي الصيغة الصحيحة والأكثر تهذيباً للسؤال عن التكرار والمعدل الزمني.'
      },
      {
        text: 'Why are you running so fast right now?',
        textAr: 'لماذا تجري بسرعة الآن؟',
        isAppropriate: false,
        feedback: 'غير مناسب، هذا سؤال عن سبب الجري في اللحظة الراهنة وليس عن الروتين الرياضي.'
      },
      {
        text: 'How much money did you pay for these shoes?',
        textAr: 'كم دفعت من المال مقابل هذا الحذاء؟',
        isAppropriate: false,
        feedback: 'غير مناسب وسؤال شخصي لا يتعلق بممارسة التمارين الرياضية.'
      },
      {
        text: 'Do you eat burgers every day?',
        textAr: 'هل تأكل البرجر كل يوم؟',
        isAppropriate: false,
        feedback: 'لا يسأل هذا السؤال عن عدد مرات ممارسة الرياضة في النادي.'
      }
    ]
  },
  {
    id: 'sit_2',
    unitNumber: 1,
    category: 'Offering & Declining Food',
    categoryAr: 'تقديم الطعام والاعتذار بلباقة',
    title: 'Declining unhealthy food politely',
    titleAr: 'الاعتذار بلباقة عن تناول طعام غير صحي',
    situationEn: 'A friend generously offers you a sugary carbonated soda, but you are trying to cut down on sugar for your health.',
    situationAr: 'عرض عليك صديقك بحسن نية مشروباً غازياً سكرياً، لكنك تحاول تقليل السكر حفاظاً على صحتك.',
    grammarFocus: 'Polite Refusal + Frequency adverbs',
    audioPrompt: 'No, thank you. I hardly ever drink sodas; I prefer water.',
    idealResponse: 'No, thank you. I hardly ever drink sodas; I prefer water.',
    idealResponseAr: 'لا، شكراً لك. أنا نادراً ما أشرب المشروبات الغازية وأفضل الماء.',
    dialoguePreview: [
      { speaker: 'Omar', text: 'Would you like some cold soda?', arabic: 'هل تود بعض المشروب الغازي البارد؟' },
      { speaker: 'You', text: 'No, thank you. I hardly ever drink sodas; I prefer water.', arabic: 'لا شكراً لك، أنا نادراً ما أشرب الغازيات وأفضل الماء.' }
    ],
    options: [
      {
        text: 'No, thank you. I hardly ever drink sodas; I prefer water.',
        textAr: 'لا، شكراً لك. أنا نادراً ما أشرب المشروبات الغازية وأفضل الماء.',
        isAppropriate: true,
        feedback: 'أحسنت! أسلوب راقٍ ومهذب يجمع بين الشكر وتوضيح نمطك الصحي باستخدام hardly ever.'
      },
      {
        text: 'Your drink is very bad and unhealthy!',
        textAr: 'مشروبك سيء جداً وغير صحي!',
        isAppropriate: false,
        feedback: 'غير لائق! الرد فيه فظاظة مع صديقك، الأفضل الاعتذار وشكره بلباقة.'
      },
      {
        text: 'Give me ten cans right now.',
        textAr: 'أعطني عشر علب الآن.',
        isAppropriate: false,
        feedback: 'عكس الموقف المطلوب تماماً!'
      },
      {
        text: 'I always drink soda at midnight.',
        textAr: 'أنا دائماً أشرب الصودا في منتصف الليل.',
        isAppropriate: false,
        feedback: 'لا يعبر عن الاعتذار أو الرغبة في الحفاظ على الصحة.'
      }
    ]
  },

  // --- UNIT 2: Life Stories & Background ---
  {
    id: 'sit_3',
    unitNumber: 2,
    category: 'Biographies & Origins',
    categoryAr: 'السير الذاتية والأصول والنشأة',
    title: 'Asking about someone’s birthplace and childhood',
    titleAr: 'السؤال عن مكان الولادة ونشأة الشخص',
    situationEn: 'You are interviewing a new classmate to introduce them to the school journal. You want to ask where they were born and grew up.',
    situationAr: 'تجري مقابلة صحفية مع زميل جديد لمجلة المدرسة، وتريد سؤاله أين وُلد ونشأ.',
    grammarFocus: 'Past Simple with born / grew up',
    audioPrompt: 'Where were you born, and where did you grow up?',
    idealResponse: 'Where were you born, and where did you grow up?',
    idealResponseAr: 'أين وُلدت، وأين نشأت وترعرعت؟',
    dialoguePreview: [
      { speaker: 'You', text: 'Where were you born, and where did you grow up?', arabic: 'أين وُلدت، وأين نشأت؟' },
      { speaker: 'Tariq', text: 'I was born in Abha, but I grew up in Riyadh.', arabic: 'وُلدت في أبها، لكنني نشأت وترعرعت في الرياض.' }
    ],
    options: [
      {
        text: 'Where were you born, and where did you grow up?',
        textAr: 'أين وُلدت، وأين نشأت وترعرعت؟',
        isAppropriate: true,
        feedback: 'إجابة نموذجية وسليمة 100% وفق منهج Super Goal 3 في السؤال عن السيرة الشخصية.'
      },
      {
        text: 'Where do you go to sleep tonight?',
        textAr: 'أين تذهب لتنام الليلة؟',
        isAppropriate: false,
        feedback: 'سؤال غير ملائم ولا يتعلق بالسيرة الذاتية أو الطفولة.'
      },
      {
        text: 'When will you buy a new bicycle?',
        textAr: 'متى ستشتري دراجة جديدة؟',
        isAppropriate: false,
        feedback: 'لا علاقة له بالمقابلة التعريفية عن مكان النشأة.'
      },
      {
        text: 'Did you forget my name yesterday?',
        textAr: 'هل نسيت اسمي أمس؟',
        isAppropriate: false,
        feedback: 'غير مناسب لسياق المقابلة الرسمية.'
      }
    ]
  },
  {
    id: 'sit_4',
    unitNumber: 2,
    category: 'Past Habits vs Present',
    categoryAr: 'العادات الماضية والحالية',
    title: 'Talking about what you used to do in primary school',
    titleAr: 'الحديث عما اعتدت فعله في المرحلة الابتدائية',
    situationEn: 'Your teacher asks you how your childhood routines were different from now.',
    situationAr: 'سألك المعلم كيف كانت عاداتك في طفولتك مختلفة عما تفعله الآن.',
    grammarFocus: 'used to + infinitive',
    audioPrompt: 'I used to play with toy cars, but now I study computer programming.',
    idealResponse: 'I used to play with toy cars, but now I study computer programming.',
    idealResponseAr: 'كنت معتاداً اللعب بسيارات الألعاب، لكنني الآن أدرس برمجة الحاسوب.',
    dialoguePreview: [
      { speaker: 'Teacher', text: 'How have your hobbies changed since elementary school?', arabic: 'كيف تغيرت هواياتك منذ المرحلة الابتدائية؟' },
      { speaker: 'You', text: 'I used to play with toy cars, but now I study computer programming.', arabic: 'اعتدت اللعب بسيارات الألعاب، والآن أدرس البرمجة.' }
    ],
    options: [
      {
        text: 'I used to play with toy cars, but now I study computer programming.',
        textAr: 'كنت معتاداً اللعب بسيارات الألعاب، لكنني الآن أدرس برمجة الحاسوب.',
        isAppropriate: true,
        feedback: 'ممتاز! استخدام سليم لقاعدة used to للمقارنة بين عادة قديمة والواقع الحالي.'
      },
      {
        text: 'I will buy cars tomorrow.',
        textAr: 'سأشتري سيارات غداً.',
        isAppropriate: false,
        feedback: 'هذه صيغة مستقبلية وليست مقارنة عادات بالماضي.'
      },
      {
        text: 'I don\'t know anyone in school.',
        textAr: 'لا أعرف أي شخص في المدرسة.',
        isAppropriate: false,
        feedback: 'رد سلبي وغير ذي صلة بسؤال المعلم.'
      },
      {
        text: 'Yesterday was Tuesday.',
        textAr: 'كان الأمس يوم الثلاثاء.',
        isAppropriate: false,
        feedback: 'معلومة عامة لا تجيب عن العادات الشخصية.'
      }
    ]
  },

  // --- UNIT 3: Travel & Airports & Future Plans ---
  {
    id: 'sit_5',
    unitNumber: 3,
    category: 'Airport & Travel Services',
    categoryAr: 'المطار وخدمات السفر',
    title: 'Inquiring about departure gate and boarding time',
    titleAr: 'الاستفسار عن بوابة المغادرة ووقت الصعود للطائرة',
    situationEn: 'You are at King Khalid Airport holding your boarding pass. You need to verify which gate your flight departs from.',
    situationAr: 'أنت في مطار الملك خالد وتحمل بطاقة صعود الطائرة، وتريد التحقق من الموظف من أي بوابة تغادر رحلتك.',
    grammarFocus: 'Polite Requests + Departure Information',
    audioPrompt: 'Excuse me, could you tell me which gate Flight SV120 is boarding from?',
    idealResponse: 'Excuse me, could you tell me which gate Flight SV120 is boarding from?',
    idealResponseAr: 'معذرة، هل يمكن أن تخبرني من أي بوابة تصعد الرحلة SV120؟',
    dialoguePreview: [
      { speaker: 'You', text: 'Excuse me, could you tell me which gate Flight SV120 is boarding from?', arabic: 'معذرة، هل تخبرني من أي بوابة تصعد الرحلة؟' },
      { speaker: 'Agent', text: 'Certainly! Your flight departs from Gate 14, and boarding starts at 4:30 PM.', arabic: 'بالتأكيد! رحلتك تغادر من البوابة 14، والصعود يبدأ 4:30 عصراً.' }
    ],
    options: [
      {
        text: 'Excuse me, could you tell me which gate Flight SV120 is boarding from?',
        textAr: 'معذرة، هل يمكن أن تخبرني من أي بوابة تصعد الرحلة SV120؟',
        isAppropriate: true,
        feedback: 'رائع جداً! استفسار غير مباشر ومؤدب باستخدام Excuse me + could you tell me.'
      },
      {
        text: 'Where is my suitcase right now?',
        textAr: 'أين حقيبتي الآن؟',
        isAppropriate: false,
        feedback: 'السؤال عن الحقيبة لا يوضح بوابة المغادرة أو موعد الصعود.'
      },
      {
        text: 'Fly the airplane faster please!',
        textAr: 'قم بالطيران أسرع لو سمحت!',
        isAppropriate: false,
        feedback: 'طلب غير منطقي ومضحك لموظف البوابة.'
      },
      {
        text: 'I want to sleep on the floor.',
        textAr: 'أريد النوم على الأرضية.',
        isAppropriate: false,
        feedback: 'غير مناسب إطلاقاً.'
      }
    ]
  },
  {
    id: 'sit_6',
    unitNumber: 3,
    category: 'Future Arrangements',
    categoryAr: 'الخطط والمواعيد المستقبلية',
    title: 'Confirming your weekend travel plans',
    titleAr: 'تأكيد خطط سفرك في عطلة نهاية الأسبوع',
    situationEn: 'Your cousin calls to ask what your plans are for the upcoming holiday.',
    situationAr: 'اتصل بك ابن عمك ليسألك عن خططك المؤكدة لقضاء إجازة نهاية الأسبوع القادمة.',
    grammarFocus: 'Present Continuous for Future Arrangements',
    audioPrompt: 'I am traveling to Jeddah on Thursday morning to visit our grandparents.',
    idealResponse: 'I am traveling to Jeddah on Thursday morning to visit our grandparents.',
    idealResponseAr: 'أنا مسافر إلى جدة صباح الخميس لزيارة جدينا.',
    dialoguePreview: [
      { speaker: 'Cousin', text: 'What are you doing this weekend?', arabic: 'ماذا ستفعل في عطلة نهاية الأسبوع؟' },
      { speaker: 'You', text: 'I am traveling to Jeddah on Thursday morning to visit our grandparents.', arabic: 'أنا مسافر إلى جدة صباح الخميس لزيارة جدينا.' }
    ],
    options: [
      {
        text: 'I am traveling to Jeddah on Thursday morning to visit our grandparents.',
        textAr: 'أنا مسافر إلى جدة صباح الخميس لزيارة جدينا.',
        isAppropriate: true,
        feedback: 'صحيح ومثالي! استخدام المضارع المستمر للتعبير عن الترتيبات المؤكدة في المستقبل القريب.'
      },
      {
        text: 'I traveled to Jeddah last year.',
        textAr: 'سافرت إلى جدة العام الماضي.',
        isAppropriate: false,
        feedback: 'يتحدث عن الماضي، بينما السؤال عن عطلة نهاية الأسبوع القادمة.'
      },
      {
        text: 'I never travel anywhere.',
        textAr: 'أنا لا أسافر لأي مكان إطلاقاً.',
        isAppropriate: false,
        feedback: 'لا يعكس وجود خطة سفر محددة.'
      },
      {
        text: 'Can I borrow your phone charger?',
        textAr: 'هل يمكنني استعارة شاحن هاتفك؟',
        isAppropriate: false,
        feedback: 'خارج سياق الحديث عن خطط الإجازة.'
      }
    ]
  },

  // --- UNIT 4: Shopping, Cooking & Kitchen Safety ---
  {
    id: 'sit_7',
    unitNumber: 4,
    category: 'Grocery Shopping & Quantities',
    categoryAr: 'تسوق البقالة والكميات والمقادير',
    title: 'Checking ingredients before going to the supermarket',
    titleAr: 'تفقد المقادير والمكونات قبل الذهاب للسوبرماركت',
    situationEn: 'You and your brother are preparing to make homemade pizza. You want to ask if there is any cheese left in the kitchen.',
    situationAr: 'أنت وأخوك تستعدان لصنع بيتزا منزلية، وتريد أن تسأله عما إذا كان هناك أي جبن متبقٍ في المطبخ.',
    grammarFocus: 'Is there any + Uncountable Nouns',
    audioPrompt: 'Do we have any mozzarella cheese in the fridge?',
    idealResponse: 'Do we have any mozzarella cheese in the fridge?',
    idealResponseAr: 'هل لدينا أي جبن موزاريلا في الثلاجة؟',
    dialoguePreview: [
      { speaker: 'You', text: 'Do we have any mozzarella cheese in the fridge?', arabic: 'هل لدينا أي جبن في الثلاجة؟' },
      { speaker: 'Brother', text: 'No, we ran out. We need to buy some from the supermarket.', arabic: 'لا، لقد نفد. نحتاج لشراء البعض من السوبرماركت.' }
    ],
    options: [
      {
        text: 'Do we have any mozzarella cheese in the fridge?',
        textAr: 'هل لدينا أي جبن موزاريلا في الثلاجة؟',
        isAppropriate: true,
        feedback: 'أحسنت! استخدام any في السؤال مع الأسماء غير المعدودة (cheese) دقيق ومناسب.'
      },
      {
        text: 'How many cheese do you eat?',
        textAr: 'كم عدد الجبن الذي تأكله؟',
        isAppropriate: false,
        feedback: 'خطأ نحوي، الجبن اسم لا يُعد ولا يُستخدم معه How many.'
      },
      {
        text: 'I burned the oven yesterday.',
        textAr: 'أحرقت الفرن بالأمس.',
        isAppropriate: false,
        feedback: 'لا يسأل عن توافر المكونات قبل الشراء.'
      },
      {
        text: 'Pizza is delicious.',
        textAr: 'البيتزا لذيذة.',
        isAppropriate: false,
        feedback: 'مجرد رأي عام وليس سؤالاً عن المقادير.'
      }
    ]
  },
  {
    id: 'sit_8',
    unitNumber: 4,
    category: 'Kitchen Safety Warning',
    categoryAr: 'تحذيرات السلامة في المطبخ',
    title: 'Warning a younger sibling about kitchen danger',
    titleAr: 'تحذير أخ أصغر من مخاطر المطبخ والحرارة',
    situationEn: 'You see your younger brother reaching toward a boiling pot of hot soup on the stove.',
    situationAr: 'رأيت أخاك الصغير يمد يده نحو قدر به حساء ساخن يغلي على الموقد.',
    grammarFocus: 'Imperatives + Safety Warnings',
    audioPrompt: 'Stop! Don\'t touch that pot, it\'s boiling hot and you might burn yourself!',
    idealResponse: 'Stop! Don\'t touch that pot, it\'s boiling hot and you might burn yourself!',
    idealResponseAr: 'توقف! لا تلمس ذلك القدر، إنه يغلي بحرارة شديدة وقد تحرق نفسك!',
    dialoguePreview: [
      { speaker: 'You', text: 'Stop! Don\'t touch that pot, it\'s boiling hot!', arabic: 'توقف! لا تلمس ذلك القدر، إنه يغلي بحرارة!' },
      { speaker: 'Brother', text: 'Oh! Thank you for warning me, I didn\'t notice.', arabic: 'أوه! شكراً لتحذيري، لم ألاحظ ذلك.' }
    ],
    options: [
      {
        text: 'Stop! Don\'t touch that pot, it\'s boiling hot and you might burn yourself!',
        textAr: 'توقف! لا تلمس ذلك القدر، إنه يغلي بحرارة شديدة وقد تحرق نفسك!',
        isAppropriate: true,
        feedback: 'تصرف وتحذير فوري سليم باستخدام أسلوب النهي (Don\'t touch) لحمايته من الحروق.'
      },
      {
        text: 'Please drink the boiling water right now.',
        textAr: 'اشرب الماء المغلي الآن لو سمحت.',
        isAppropriate: false,
        feedback: 'خطر جداً ومرفوض تماماً!'
      },
      {
        text: 'How much does this pot cost?',
        textAr: 'كم سعر هذا القدر؟',
        isAppropriate: false,
        feedback: 'سؤال غير مناسب في موقف طارئ يتطلب التدخل السريع لحماية الطفل.'
      },
      {
        text: 'Soup is my favorite food.',
        textAr: 'الحساء هو طعامي المفضل.',
        isAppropriate: false,
        feedback: 'لا يقدم أي تحذير لمنع الحادث.'
      }
    ]
  },

  // --- UNIT 5: Inventions, History & Discoveries ---
  {
    id: 'sit_9',
    unitNumber: 5,
    category: 'Technology & Duration',
    categoryAr: 'التقنية والمدة الزمنية',
    title: 'Asking how long someone has owned a gadget',
    titleAr: 'السؤال منذ متى يمتلك شخص جهازاً إلكترونياً',
    situationEn: 'Your friend is showing off a new smart tablet. You want to ask how long they have had it.',
    situationAr: 'يعرض صديقك جهازه اللوحي الذكي وتريد سؤاله منذ متى وهو يمتلكه.',
    grammarFocus: 'Present Perfect with How long',
    audioPrompt: 'How long have you had this tablet?',
    idealResponse: 'How long have you had this tablet?',
    idealResponseAr: 'منذ متى وأنت تمتلك هذا الجهاز اللوحي؟',
    dialoguePreview: [
      { speaker: 'You', text: 'How long have you had this tablet?', arabic: 'منذ متى وأنت تمتلك هذا الجهاز اللوحي؟' },
      { speaker: 'Friend', text: 'I have had it for about six months. It has been extremely useful.', arabic: 'أمتلكه منذ نحو ستة أشهر، وكان مفيداً للغاية.' }
    ],
    options: [
      {
        text: 'How long have you had this tablet?',
        textAr: 'منذ متى وأنت تمتلك هذا الجهاز اللوحي؟',
        isAppropriate: true,
        feedback: 'صحيح جداً! تركيبة زمن المضارع التام (How long have you had) تسأل بدقة عن المدة المستمرة حتى الحاضر.'
      },
      {
        text: 'When do you break this tablet?',
        textAr: 'متى تكسر هذا الجهاز اللوحي؟',
        isAppropriate: false,
        feedback: 'سؤال غريب وغير منطقي.'
      },
      {
        text: 'Who invented electricity in 1920?',
        textAr: 'من اخترع الكهرباء عام 1920؟',
        isAppropriate: false,
        feedback: 'سؤال تاريخي عام لا علاقة له بجهاز صديقك.'
      },
      {
        text: 'Tablets are made of plastic.',
        textAr: 'الأجهزة اللوحية مصنوعة من البلاستيك.',
        isAppropriate: false,
        feedback: 'معلومة عامة لا تمثل سؤالاً عن مدة الملكية.'
      }
    ]
  },
  {
    id: 'sit_10',
    unitNumber: 5,
    category: 'Expressing Wonder about Inventions',
    categoryAr: 'إبداء الإعجاب بالاختراعات العلمية',
    title: 'Discussing the impact of modern medical discoveries',
    titleAr: 'مناقشة أثر الاكتشافات الطبية الحديثة',
    situationEn: 'During science class, the teacher asks for opinions on how antibiotics transformed our world.',
    situationAr: 'أثناء حصة العلوم، طلب المعلم إبداء الرأي حول كيف غيّر اكتشاف المضادات الحيوية عالمنا.',
    grammarFocus: 'Present Perfect + Passive Impact',
    audioPrompt: 'Antibiotics have saved millions of lives since they were discovered.',
    idealResponse: 'Antibiotics have saved millions of lives since they were discovered.',
    idealResponseAr: 'لقد أنقذت المضادات الحيوية ملايين الأرواح منذ أن تم اكتشافها.',
    dialoguePreview: [
      { speaker: 'Teacher', text: 'Why is penicillin considered such a revolutionary discovery?', arabic: 'لماذا يُعد البنسلين اكتشافاً ثورياً؟' },
      { speaker: 'You', text: 'Antibiotics have saved millions of lives since they were discovered.', arabic: 'لأن المضادات أنقذت ملايين الأرواح منذ اكتشافها.' }
    ],
    options: [
      {
        text: 'Antibiotics have saved millions of lives since they were discovered.',
        textAr: 'لقد أنقذت المضادات الحيوية ملايين الأرواح منذ أن تم اكتشافها.',
        isAppropriate: true,
        feedback: 'إجابة علمية ولغوية بليغة توضح الأثر الإيجابي للاكتشاف الطبي باستخدام since.'
      },
      {
        text: 'I hate taking any medicine.',
        textAr: 'أنا أكره تناول أي دواء.',
        isAppropriate: false,
        feedback: 'رأي شخصي سطحي لا يوضح الأهمية التاريخية للاكتشاف.'
      },
      {
        text: 'Electricity was invented yesterday.',
        textAr: 'الكهرباء تم اختراعها أمس.',
        isAppropriate: false,
        feedback: 'معلومة خاطئة ولا تتعلق بالمضادات الحيوية.'
      },
      {
        text: 'Can I go to the bathroom?',
        textAr: 'هل يمكنني الذهاب لدورة المياه؟',
        isAppropriate: false,
        feedback: 'طلب استئذان خارج سياق النقاش الصفي.'
      }
    ]
  },

  // --- UNIT 6: Asking & Giving Directions in the City ---
  {
    id: 'sit_11',
    unitNumber: 6,
    category: 'City Navigation & Directions',
    categoryAr: 'الملاحة ووصف الاتجاهات في المدينة',
    title: 'Asking a passerby for directions to the national museum',
    titleAr: 'سؤال أحد المارة عن اتجاهات الوصول للمتحف الوطني',
    situationEn: 'You are in a new neighborhood and searching for the National Museum. You politely approach a local resident.',
    situationAr: 'أنت في حي جديد وتبحث عن المتحف الوطني. اقتربت من أحد السكان وسألته بأدب ولطف.',
    grammarFocus: 'Indirect Questions: Excuse me, could you tell me...',
    audioPrompt: 'Excuse me, could you please tell me how to get to the National Museum?',
    idealResponse: 'Excuse me, could you please tell me how to get to the National Museum?',
    idealResponseAr: 'معذرة، هل يمكنك التكرم بإخباري كيف أصل إلى المتحف الوطني؟',
    dialoguePreview: [
      { speaker: 'You', text: 'Excuse me, could you please tell me how to get to the National Museum?', arabic: 'معذرة، هل تخبرني كيف أصل للمتحف الوطني؟' },
      { speaker: 'Resident', text: 'Sure! Go straight for two blocks, then turn left at the traffic light.', arabic: 'بكل سرور! امشِ إلى الأمام لمربعين سكنيين ثم انعطف يساراً عند الإشارة.' }
    ],
    options: [
      {
        text: 'Excuse me, could you please tell me how to get to the National Museum?',
        textAr: 'معذرة، هل يمكنك التكرم بإخباري كيف أصل إلى المتحف الوطني؟',
        isAppropriate: true,
        feedback: 'ممتاز! هذا هو الأسلوب الإنجليزي المعياري والمهذب جداً في السؤال عن الأماكن والاتجاهات.'
      },
      {
        text: 'Where museum now!',
        textAr: 'أين المتحف الآن!',
        isAppropriate: false,
        feedback: 'أسلوب جاف وفاقد للقواعد السليمة والأدب.'
      },
      {
        text: 'Do you live in this big house?',
        textAr: 'هل تسكن في هذا المنزل الكبير؟',
        isAppropriate: false,
        feedback: 'سؤال شخصي لا يوصلك لوجهتك في المتحف.'
      },
      {
        text: 'I want to sell my car.',
        textAr: 'أريد بيع سيارتي.',
        isAppropriate: false,
        feedback: 'لا علاقة له بطلب الاتجاهات.'
      }
    ]
  },
  {
    id: 'sit_12',
    unitNumber: 6,
    category: 'Giving Clear Directions',
    categoryAr: 'تقديم اتجاهات واضحة للمسافر',
    title: 'Guiding a tourist to the nearest subway station',
    titleAr: 'إرشاد سائح أجنبي إلى أقرب محطة قطار مترو',
    situationEn: 'A tourist in Riyadh asks you how to reach the nearest metro station on foot.',
    situationAr: 'سألك سائح في الرياض عن كيفية الوصول سيراً على الأقدام إلى أقرب محطة مترو.',
    grammarFocus: 'Direction Imperatives & Prepositions of Place',
    audioPrompt: 'Walk straight ahead past the library, and the station is right on the corner, across from the park.',
    idealResponse: 'Walk straight ahead past the library, and the station is right on the corner, across from the park.',
    idealResponseAr: 'امشِ للأمام متجاوزاً المكتبة، وستجد المحطة مباشرة على الزاوية مقابل الحديقة.',
    dialoguePreview: [
      { speaker: 'Tourist', text: 'Pardon me, where is the nearest metro station?', arabic: 'عفواً، أين تقع أقرب محطة مترو؟' },
      { speaker: 'You', text: 'Walk straight ahead past the library, and the station is on the corner across from the park.', arabic: 'امشِ للأمام بعد المكتبة، والمحطة على الركن مقابل الحديقة.' }
    ],
    options: [
      {
        text: 'Walk straight ahead past the library, and the station is right on the corner, across from the park.',
        textAr: 'امشِ للأمام متجاوزاً المكتبة، وستجد المحطة مباشرة على الزاوية مقابل الحديقة.',
        isAppropriate: true,
        feedback: 'رائع ومتقن! يتضمن مفردات منهج Super Goal 3 بدقة: walk straight, on the corner, across from.'
      },
      {
        text: 'Trains are very fast in our city.',
        textAr: 'القطارات سريعة جداً في مدينتنا.',
        isAppropriate: false,
        feedback: 'معلومة عامة لا تقدم للسائح أي إرشادات جغرافية للوصول للمحطة.'
      },
      {
        text: 'I am not interested in speaking to you.',
        textAr: 'لست مهتماً بالحديث معك.',
        isAppropriate: false,
        feedback: 'رد غير مهذب مع ضيف زائر للبلاد.'
      },
      {
        text: 'Don\'t buy train tickets today.',
        textAr: 'لا تشترِ تذاكر قطار اليوم.',
        isAppropriate: false,
        feedback: 'لا يرشده إلى موقع المحطة المطلوب.'
      }
    ]
  },

  // --- EXTRA UNIT 1 SITUATION ---
  {
    id: 'sit_13',
    unitNumber: 1,
    category: 'Healthy Food Choices',
    categoryAr: 'اختيار الأطعمة الصحية في المطعم',
    title: 'Politely declining dessert to maintain a healthy diet',
    titleAr: 'الاعتذار بلباقة عن تناول الحلوى للحفاظ على الحمية الصحية',
    situationEn: 'At a dinner party, a friend offers you a large slice of chocolate cake, but you are trying to cut down on sugar.',
    situationAr: 'في مأدبة عشاء، عرض عليك صديق قطعة كبيرة من كعكة الشوكولاتة، وأنت تحاول تقليل السكر في نظامك الغذائي.',
    grammarFocus: 'Polite Refusal & Dietary Habits',
    audioPrompt: 'It looks delicious, but no thank you, I am trying to cut down on sweets.',
    idealResponse: 'It looks delicious, but no thank you, I am trying to cut down on sweets.',
    idealResponseAr: 'تبدو لذيذة للغاية، لكن لا شكراً لك، أنا أحاول تقليل تناول الحلويات.',
    dialoguePreview: [
      { speaker: 'Friend', text: 'Would you like some rich chocolate cake for dessert?', arabic: 'هل تود بعض كعكة الشوكولاتة الغنية للحلوى؟' },
      { speaker: 'You', text: 'It looks delicious, but no thank you, I am trying to cut down on sweets.', arabic: 'تبدو لذيذة، لكن لا شكراً لك، أحاول تقليل الحلويات.' }
    ],
    options: [
      {
        text: 'It looks delicious, but no thank you, I am trying to cut down on sweets.',
        textAr: 'تبدو لذيذة للغاية، لكن لا شكراً لك، أنا أحاول تقليل تناول الحلويات.',
        isAppropriate: true,
        feedback: 'أسلوب إنجليزي اجتماعي مهذب جداً يجمع بين الشكر وتوضيح العذر الصحي.'
      },
      {
        text: 'This cake is disgusting and poisonous.',
        textAr: 'هذه الكعكة مقززة وسامة.',
        isAppropriate: false,
        feedback: 'رد جارح وغير مهذب مع المضيف.'
      },
      {
        text: 'Give me ten pieces immediately.',
        textAr: 'أعطني عشر قطع فوراً.',
        isAppropriate: false,
        feedback: 'يتعارض مع رغبتك في تقليل السكر.'
      },
      {
        text: 'What time is the flight?',
        textAr: 'ما موعد الرحلة؟',
        isAppropriate: false,
        feedback: 'خارج سياق مأدبة العشاء تماماً.'
      }
    ]
  },

  // --- EXTRA UNIT 2 SITUATION ---
  {
    id: 'sit_14',
    unitNumber: 2,
    category: 'Expressing Ambition & Future Goals',
    categoryAr: 'التعبير عن الطموح والأهداف المستقبلية',
    title: 'Discussing your future career dreams during a school interview',
    titleAr: 'الحديث عن طموحاتك المهنية في مقابلة مدرسية',
    situationEn: 'Your academic counselor asks what field you plan to study when you graduate from high school.',
    situationAr: 'سألك المرشد الطلابي عن التخصص الذي تطمح لدراسته بعد تخرجك من المرحلة الثانوية.',
    grammarFocus: 'Past vs Future Aspirations: I want to be / I plan to study',
    audioPrompt: 'I plan to study artificial intelligence and aeronautical engineering at university.',
    idealResponse: 'I plan to study artificial intelligence and aeronautical engineering at university.',
    idealResponseAr: 'أخطط لدراسة الذكاء الاصطناعي وهندسة الطيران في الجامعة.',
    dialoguePreview: [
      { speaker: 'Counselor', text: 'What are your future career goals after secondary school?', arabic: 'ما هي أهدافك المهنية المستقبلية بعد الثانوية؟' },
      { speaker: 'You', text: 'I plan to study artificial intelligence and aeronautical engineering at university.', arabic: 'أخطط لدراسة الذكاء الاصطناعي وهندسة الطيران بالجامعة.' }
    ],
    options: [
      {
        text: 'I plan to study artificial intelligence and aeronautical engineering at university.',
        textAr: 'أخطط لدراسة الذكاء الاصطناعي وهندسة الطيران في الجامعة.',
        isAppropriate: true,
        feedback: 'صياغة طموحة وواضحة تناسب المقابلة الأكاديمية تماماً.'
      },
      {
        text: 'I don\'t know and I don\'t care.',
        textAr: 'لا أعلم ولا أهتم.',
        isAppropriate: false,
        feedback: 'إجابة سلبية تظهر عدم المبالاة.'
      },
      {
        text: 'I was born in 2010.',
        textAr: 'لقد وُلدت عام 2010.',
        isAppropriate: false,
        feedback: 'معلومة عن الماضي بينما السؤال عن المستقبل.'
      },
      {
        text: 'Can I have some French fries?',
        textAr: 'هل يمكنني تناول بعض البطاطس المقلية؟',
        isAppropriate: false,
        feedback: 'لا علاقة له بالمقابلة الأكاديمية.'
      }
    ]
  },

  // --- EXTRA UNIT 3 SITUATION ---
  {
    id: 'sit_15',
    unitNumber: 3,
    category: 'Hotel & Travel Check-in',
    categoryAr: 'تسجيل الوصول في الفندق وطلب الخدمات',
    title: 'Asking the hotel receptionist for a quiet room with Wi-Fi',
    titleAr: 'سؤال موظف استقبال الفندق عن غرفة هادئة مزودة بإنترنت سريع',
    situationEn: 'You arrive at a hotel in London. You want to make sure your room has a stable internet connection and is quiet.',
    situationAr: 'وصلت إلى فندق في لندن، وتريد التأكد من أن غرفتك هادئة ومزودة باتصال إنترنت ثابت.',
    grammarFocus: 'Polite Requests with Could / Would',
    audioPrompt: 'Could I please have a quiet room on an upper floor with high-speed Wi-Fi?',
    idealResponse: 'Could I please have a quiet room on an upper floor with high-speed Wi-Fi?',
    idealResponseAr: 'هل يمكنني من فضلك الحصول على غرفة هادئة في طابق علوي مع إنترنت سريع؟',
    dialoguePreview: [
      { speaker: 'Receptionist', text: 'Welcome to the Grand Hotel! How can I assist your check-in?', arabic: 'مرحباً بك في فندق جراند! كيف أساعدك في تسجيل الوصول؟' },
      { speaker: 'You', text: 'Could I please have a quiet room on an upper floor with high-speed Wi-Fi?', arabic: 'هل يمكنني التكرم بغرفة هادئة في طابق علوي مع واي فاي سريع؟' }
    ],
    options: [
      {
        text: 'Could I please have a quiet room on an upper floor with high-speed Wi-Fi?',
        textAr: 'هل يمكنني من فضلك الحصول على غرفة هادئة في طابق علوي مع إنترنت سريع؟',
        isAppropriate: true,
        feedback: 'أسلوب راقٍ ومثالي للتعامل مع الفنادق العالمية بطلب محدد ومهذب.'
      },
      {
        text: 'Give me room now or I leave.',
        textAr: 'أعطني غرفة الآن أو سأغادر.',
        isAppropriate: false,
        feedback: 'أسلوب هجومي وغير لائق.'
      },
      {
        text: 'Where is the departure gate for Flight 202?',
        textAr: 'أين بوابة المغادرة للرحلة 202؟',
        isAppropriate: false,
        feedback: 'سؤال خاص بالمطار وليس الفندق.'
      },
      {
        text: 'I cooked pizza yesterday.',
        textAr: 'لقد طبخت بيتزا أمس.',
        isAppropriate: false,
        feedback: 'حديث عشوائي خارج الموقف.'
      }
    ]
  },

  // --- EXTRA UNIT 4 SITUATION ---
  {
    id: 'sit_16',
    unitNumber: 4,
    category: 'Restaurant Table Etiquette',
    categoryAr: 'طلب الحساب والفاتورة في المطعم',
    title: 'Asking the waiter for the bill politely after a pleasant meal',
    titleAr: 'طلب الفاتورة بلباقة من النادل بعد انتهاء الوجبة',
    situationEn: 'You and your family have finished dinner at an Italian restaurant and you want to pay the check.',
    situationAr: 'أنهيت أنت وعائلتك وجبة العشاء في مطعم إيطالي وتريد دفع الفاتورة.',
    grammarFocus: 'Could we please have the check?',
    audioPrompt: 'Excuse me, could we please have the bill? Everything was delicious.',
    idealResponse: 'Excuse me, could we please have the bill? Everything was delicious.',
    idealResponseAr: 'معذرة، هل يمكننا الحصول على الفاتورة من فضلك؟ كل شيء كان لذيذاً.',
    dialoguePreview: [
      { speaker: 'You', text: 'Excuse me, could we please have the bill? Everything was delicious.', arabic: 'عفواً، هل نحصل على الفاتورة؟ كان كل شيء شهياً.' },
      { speaker: 'Waiter', text: 'Certainly! I will bring it right away. Thank you for dining with us.', arabic: 'بكل تأكيد! سأحضرها حالاً. شكراً لتناولكم الطعام معنا.' }
    ],
    options: [
      {
        text: 'Excuse me, could we please have the bill? Everything was delicious.',
        textAr: 'معذرة، هل يمكننا الحصول على الفاتورة من فضلك؟ كل شيء كان لذيذاً.',
        isAppropriate: true,
        feedback: 'ممتاز! عبارة تجمع بين الأدب والثناء على الخدمة وطلب الفاتورة.'
      },
      {
        text: 'Hey you, bring money now!',
        textAr: 'يا هذا، أحضر النقود الآن!',
        isAppropriate: false,
        feedback: 'غير مهذب وخاطئ في المعنى.'
      },
      {
        text: 'We are never coming here again.',
        textAr: 'لن نأتي هنا ثانية أبداً.',
        isAppropriate: false,
        feedback: 'رد فظ بينما الوجبة كانت ممتعة.'
      },
      {
        text: 'How much for the chair?',
        textAr: 'بكم هذا الكرسي؟',
        isAppropriate: false,
        feedback: 'أثاث المطعم ليس للبيع.'
      }
    ]
  },

  // --- EXTRA UNIT 5 SITUATION ---
  {
    id: 'sit_17',
    unitNumber: 5,
    category: 'Science & Inventions Inquiry',
    categoryAr: 'الاستفسار العلمي عن طريقة عمل الأجهزة',
    title: 'Asking how a solar energy panel works',
    titleAr: 'السؤال عن كيفية عمل ألواح الطاقة الشمسية وتوليد الكهرباء',
    situationEn: 'During a science fair exhibition, you ask an engineer how solar panels convert sunlight into usable electricity.',
    situationAr: 'أثناء معرض العلوم، تسأل مهندساً عن كيفية تحويل الألواح الشمسية لضوء الشمس إلى طاقة كهربائية.',
    grammarFocus: 'Passive Voice & Explanations: How is electricity generated?',
    audioPrompt: 'Could you explain how solar energy is converted into clean electricity?',
    idealResponse: 'Could you explain how solar energy is converted into clean electricity?',
    idealResponseAr: 'هل يمكنك التكرم بشرح كيف يتم تحويل الطاقة الشمسية إلى كهرباء نظيفة؟',
    dialoguePreview: [
      { speaker: 'You', text: 'Could you explain how solar energy is converted into clean electricity?', arabic: 'هل تشرح لي كيف تُحول الطاقة الشمسية لكهرباء نظيفة؟' },
      { speaker: 'Engineer', text: 'Photovoltaic cells absorb photons from sunlight and generate an electrical current.', arabic: 'تمتص الخلايا الكهروضوئية الفوتونات من الضوء وتولد تياراً كهربائياً.' }
    ],
    options: [
      {
        text: 'Could you explain how solar energy is converted into clean electricity?',
        textAr: 'هل يمكنك التكرم بشرح كيف يتم تحويل الطاقة الشمسية إلى كهرباء نظيفة؟',
        isAppropriate: true,
        feedback: 'صياغة علمية متقنة تستخدم صيغة المبني للمجهول (is converted) بدقة.'
      },
      {
        text: 'The sun is very hot outside.',
        textAr: 'الشمس حارة جداً في الخارج.',
        isAppropriate: false,
        feedback: 'ملاحظة بديهية لا تطرح أي تساؤل علمي.'
      },
      {
        text: 'Electricity was invented by my brother.',
        textAr: 'الكهرباء اخترعها أخي.',
        isAppropriate: false,
        feedback: 'ادعاء غير حقيقي.'
      },
      {
        text: 'Turn off the lights please.',
        textAr: 'أطفئ الأنوار رجاءً.',
        isAppropriate: false,
        feedback: 'طلب أمر شخصي لا يستفسر عن التقنية.'
      }
    ]
  },

  // --- EXTRA UNIT 6 SITUATION ---
  {
    id: 'sit_18',
    unitNumber: 6,
    category: 'Clarifying Directions & Distances',
    categoryAr: 'تأكيد الاتجاهات والمسافة بدقة',
    title: 'Asking if a destination is within walking distance or requires a taxi',
    titleAr: 'سؤال ما إذا كانت الوجهة قريبة سيراً أم تحتاج إلى سيارة أجرة',
    situationEn: 'You are visiting Riyadh Boulevard and want to know whether you can walk to the shopping mall or need to take a cab.',
    situationAr: 'أنت في بوليفارد الرياض وتريد معرفة ما إذا كان مجمع التسوق قريباً سيراً على الأقدام أم يستلزم سيارة أجرة.',
    grammarFocus: 'Is it within walking distance? / How far is it?',
    audioPrompt: 'Excuse me, is the shopping mall within walking distance from here, or should I call a taxi?',
    idealResponse: 'Excuse me, is the shopping mall within walking distance from here, or should I call a taxi?',
    idealResponseAr: 'عفواً، هل مجمع التسوق يقع على مسافة قريبة سيراً من هنا، أم يُفضل أن أطلب سيارة أجرة؟',
    dialoguePreview: [
      { speaker: 'You', text: 'Excuse me, is the shopping mall within walking distance, or should I call a taxi?', arabic: 'عفواً، هل المول قريب سيراً أم أطلب تاكسي؟' },
      { speaker: 'Resident', text: 'It is only a five-minute walk straight ahead. You do not need a taxi!', arabic: 'إنه على بعد 5 دقائق سيراً للأمام فقط، لا تحتاج لتاكسي!' }
    ],
    options: [
      {
        text: 'Excuse me, is the shopping mall within walking distance from here, or should I call a taxi?',
        textAr: 'عفواً، هل مجمع التسوق يقع على مسافة قريبة سيراً من هنا، أم يُفضل أن أطلب سيارة أجرة؟',
        isAppropriate: true,
        feedback: 'استخدام رائع وتعبيرات أصيلة مثل "within walking distance" وفق المنهج.'
      },
      {
        text: 'I want to buy a new telephone.',
        textAr: 'أريد شراء هاتف جديد.',
        isAppropriate: false,
        feedback: 'لا يسأل عن المسافة أو وسيلة النقل.'
      },
      {
        text: 'Walking is illegal in this city.',
        textAr: 'المشي غير قانوني في هذه المدينة.',
        isAppropriate: false,
        feedback: 'معلومة خاطئة وغير منطقية.'
      },
      {
        text: 'What is your favorite food?',
        textAr: 'ما هو طعامك المفضل؟',
        isAppropriate: false,
        feedback: 'سؤال شخصي لا يفيدك في معرفة الطريق.'
      }
    ]
  }
];
