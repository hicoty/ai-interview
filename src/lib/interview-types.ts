export const DEFAULT_QUESTIONS = 3;
export const MIN_QUESTIONS = 1;
export const MAX_QUESTIONS = 10;

export type Turn = {
  role: "interviewer" | "candidate";
  content: string;
};

export type InterviewRequest = {
  jobDescription: string;
  questionCount: number;
  history: Turn[];
};

export type QuestionFeedback = {
  question: string;
  score: number;
  feedback: string;
  betterAnswer: string;
};

export type Evaluation = {
  overallScore: number;
  summary: string;
  strengths: string[];
  improvements: string[];
  perQuestion: QuestionFeedback[];
};

export type InterviewResponse =
  | { type: "question"; questionNumber: number; message: string }
  | { type: "evaluation"; evaluation: Evaluation };
