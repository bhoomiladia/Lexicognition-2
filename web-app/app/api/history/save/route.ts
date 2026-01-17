import { dbConnect } from '@/lib/db';
import History from '@/models/History';
import User from '@/models/User';
import type { Results } from '@/types';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  await dbConnect();

  const token = request.headers.get('auth-token');
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = await User.findOne({ token });
  if (!user) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }

  try {
    const body: Results = await request.json();
    
    const existing = await History.findOne({
      userId: user._id,
      sessionId: body.sessionId
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Session already saved' },
        { status: 409 }
      );
    }

    const history = new History({
      userId: user._id,
      paper_title: body.paperTitle,
      percentage: body.percentage,
      total_score: body.totalScore,
      max_score: body.maxScore,
      average_score: body.averageScore,
      // Fix question type in mapping
      questions_and_answers: body.questions.map((q: Results['questions'][0]) => ({
        question: q.question,
        answer: q.answer,
        score: q.score,
        feedback: q.feedback
      }))
    });

    await history.save();
    return NextResponse.json({ success: true });

  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to save history' },
      { status: 500 }
    );
  }
}