export interface Results {
  sessionId: string;
  paperTitle: string;
  percentage: number;
  totalScore: number;
  maxScore: number;
  averageScore: number;
  questions: {
    question: string;
    answer: string;
    score: number;
    feedback: string;
  }[];
}