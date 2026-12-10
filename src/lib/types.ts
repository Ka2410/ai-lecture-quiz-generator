export type QuestionType = "mcq" | "tf" | "short";
export type ExamQuestionType = QuestionType | "mixed";
export type Difficulty = "easy" | "medium" | "hard";

export type Question = {
  id: number;
  type: QuestionType;
  prompt: string;
  options: string[] | null;
  correctAnswer: string; // mcq: رقم الخيار، tf: true/false، short: إجابة نموذجية
  explanation: string;
  topic: string;
  sourceExcerpt?: string;
  sourceHeading?: string;
};

export type ExamConfig = {
  count: number;
  questionType: ExamQuestionType;
  difficulty: Difficulty;
  minutes: number;
};
export type PartialConfig = Partial<ExamConfig>;

export type Lecture = { title: string; fileName: string; content: string };

export type GradedQuestion = {
  question: Question;
  userAnswer: string;
  points: number; // 0..1
  feedback: string;
};

export type ExamResult = {
  config: ExamConfig;
  graded: GradedQuestion[];
  score: number;
  total: number;
  weakTopics: string[];
  timeUsedSec: number;
};

export type ActiveExam = {
  questions: Question[];
  config: ExamConfig;
  deadline: number; // ms epoch
  startedAt: number;
  answers: Record<number, string>;
  current: number;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  hidden?: boolean; // رسالة داخلية بتتبعت للـ AI ومش بتظهر
  suggestions?: string[];
  resultIndex?: number; // لو الرسالة كارت نتيجة
  attachment?: string; // اسم ملف مرفوع
};
