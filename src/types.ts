export interface VocabularyItem {
  word: string;
  partOfSpeech: string;
  meaningAr: string;
  example: string;
  phonetic?: string;
}

export interface GrammarRule {
  title: string;
  titleAr: string;
  explanation: string;
  explanationAr: string;
  examples: Array<{ en: string; ar: string }>;
  keyPatterns: string[];
}

export interface ScrambledSentenceGame {
  id: string;
  words: string[];
  correctSentence: string;
  translationAr: string;
  hint: string;
  grammarFocus: string;
}

export interface PronunciationChallenge {
  id: string;
  targetSentence: string;
  phoneticFocus: string;
  phoneticTipAr: string;
  targetSound: string;
  translationAr: string;
}

export interface ListeningExercise {
  id: string;
  promptAr: string;
  audioText: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  audioSpeed?: number;
}

export interface ReadingPassage {
  id: string;
  title: string;
  titleAr: string;
  content: string;
  translationAr?: string;
  comprehensionQuestions: Array<{
    id: string;
    question: string;
    questionAr?: string;
    options: string[];
    correctAnswer: number;
    explanation: string;
  }>;
}

export interface WritingPrompt {
  id: string;
  title: string;
  titleAr: string;
  instruction: string;
  instructionAr: string;
  sampleAnswer: string;
  targetGrammar: string;
  hints: string[];
}

export interface QuizQuestion {
  id: string;
  skill: 'reading' | 'writing' | 'listening' | 'speaking' | 'grammar' | 'vocabulary';
  question: string;
  questionAr?: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  audioPrompt?: string;
}

export interface LanguageFunctionPractice {
  id: string;
  type: 'mcq' | 'transform' | 'complete';
  prompt: string;
  promptAr?: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  hint?: string;
}

export interface LanguageFunctionTopic {
  id: string;
  title: string;
  titleAr: string;
  category: string;
  badge: string;
  description: string;
  descriptionAr: string;
  formula: string;
  examples: Array<{ en: string; ar: string; note?: string }>;
  commonMistakes?: Array<{ wrong: string; correct: string; explanationAr: string }>;
  dialogues: Array<{
    speakerA: string;
    textA: string;
    speakerB: string;
    textB: string;
    translationAr: string;
  }>;
  practiceQuestions: LanguageFunctionPractice[];
}

export interface FullExamQuestion {
  id: string;
  section: 'functions' | 'grammar' | 'vocabulary' | 'reading' | 'writing' | 'spelling';
  sectionTitleAr: string;
  marks: number;
  passage?: string;
  questionText: string;
  questionTextAr?: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  tipAr?: string;
}

export interface FullExamPaper {
  id: string;
  title: string;
  titleAr: string;
  type: 'unit' | 'midterm' | 'final';
  targetUnits: number[];
  timeMinutes: number;
  totalMarks: number;
  passingMarks: number;
  description: string;
  descriptionAr: string;
  questions: FullExamQuestion[];
}

export interface UnitData {
  id: number;
  slug: string;
  number: number;
  title: string;
  titleAr: string;
  theme: string;
  description: string;
  descriptionAr: string;
  color: string;
  iconName: string;
  grammarRules: GrammarRule[];
  vocabulary: VocabularyItem[];
  sentenceGames: ScrambledSentenceGame[];
  pronunciationDrills: PronunciationChallenge[];
  listeningExercises: ListeningExercise[];
  readingPassage?: ReadingPassage;
  readingPassages?: ReadingPassage[];
  writingPrompts: WritingPrompt[];
  unitQuiz: QuizQuestion[];
  reflectionSkills: string[];
}

export interface StudentRecord {
  id: string;
  name: string;
  phone?: string;
  section?: string;
  registeredAt: string;
  lastActiveDate: string;
  totalXp: number;
  completedUnits: number;
  averageScore: number;
  skillsProgress: {
    reading: number;
    writing: number;
    listening: number;
    speaking: number;
    vocabulary: number;
    grammar: number;
  };
  unitScores: Record<number, number>;
  isLocked?: boolean;
}

export interface TeacherAssignment {
  id: string;
  type: 'monthly_exam' | 'weekly_quiz' | 'vocab_test' | 'mandatory_homework' | 'book_reading_exam';
  title: string;
  titleAr: string;
  description: string;
  dueDate?: string;
  targetStudentName?: string; // "ALL" or specific student name
  unitTarget: number;
  bookPageRange?: string; // e.g., "صفحة 14 إلى 18 من كتاب الطالب"
  readingPassageText?: string;
  questionsCount?: number;
  completed: boolean;
  score?: number;
  assignedDate: string;
}

export interface TeacherSettings {
  mode: 'mastery' | 'open'; // 'mastery' = progressive unlock based on passing score, 'open' = all unlocked
  minPassingScore: number; // default 75 (%)
  manualUnitLocks: Record<number, boolean>; // unitId -> true if locked, false if unlocked
  pin: string; // default "271617" (secret to teacher only)
  isStudentLocked?: boolean; // When true, the student is locked out by teacher
  studentLockReason?: string; // e.g. "تم تعليق حسابك مؤقتاً بواسطة المعلم أحمد رضوان لمراجعة الواجبات."
  assignments?: TeacherAssignment[]; // Active homework, weekly/monthly exams, vocab tests, book reading missions
  studentsList?: StudentRecord[];
}

export interface UserProgress {
  studentName?: string;
  studentPhone?: string;
  role?: 'student' | 'teacher';
  xp: number;
  streak: number;
  lastActiveDate: string;
  level: number;
  unlockedUnitIds: number[];
  completedUnitIds: number[];
  unitScores: Record<number, number>; // unitId -> quiz %
  skillsProgress: {
    reading: number; // 0 - 100
    writing: number;
    listening: number;
    speaking: number;
    vocabulary?: number;
    grammar?: number;
  };
  badges: string[];
  soundEnabled: boolean;
  sentencesBuiltCount?: number;
  vocabularyMastered?: string[];
  teacherSettings?: TeacherSettings;
  studentsList?: StudentRecord[];
  history: Array<{
    date: string;
    action: string;
    xpEarned: number;
  }>;
}

export interface BadgeInfo {
  id: string;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  icon: string;
  requiredXp?: number;
}
