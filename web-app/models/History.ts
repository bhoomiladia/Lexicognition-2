import mongoose, { Document, Schema } from 'mongoose';

interface IQuestionAnswer {
  question: string;
  answer: string;
  score: number;
  feedback: string;
}

export interface IHistory extends Document {
  userId: mongoose.Schema.Types.ObjectId;
  paper_title: string;
  percentage: number;
  total_score: number;
  max_score: number;
  average_score: number;
  questions_and_answers: IQuestionAnswer[];
  createdAt: Date;
}

const QuestionAnswerSchema: Schema = new Schema({
  question: { type: String, required: true },
  answer: { type: String, required: true },
  score: { type: Number, required: true },
  feedback: { type: String, required: true },
});

const HistorySchema: Schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  paper_title: { type: String, required: true },
  percentage: { type: Number, required: true },
  total_score: { type: Number, required: true },
  max_score: { type: Number, required: true },
  average_score: { type: Number, required: true },
  questions_and_answers: [QuestionAnswerSchema],
  createdAt: { type: Date, default: Date.now },
});

const History = mongoose.models.History || mongoose.model<IHistory>('History', HistorySchema);

export default History;