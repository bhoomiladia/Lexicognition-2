import { dbConnect } from '@/lib/db';
import History from '@/models/History';
import User from '@/models/User';
import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken'; // Import jsonwebtoken

export async function GET(request: Request) {
  await dbConnect();

  const token = request.headers.get('auth-token');
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // Verify the token and extract the user ID
    // Ensure you have JWT_SECRET defined in your .env.local file
    const decodedToken: any = jwt.verify(token, process.env.JWT_SECRET!); 
    const userId = decodedToken.userId; // Assuming the userId is stored in the token payload

    const user = await User.findById(userId); // Find user by ID
    if (!user) {
      return NextResponse.json({ error: 'Invalid token or user not found' }, { status: 401 });
    }

    const userHistory = await History.find({ userId: user._id }).sort({ createdAt: -1 });

    return NextResponse.json(userHistory);
  } catch (error: any) {
    console.error('Failed to fetch history:', error);
    if (error.name === 'JsonWebTokenError') {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
    return NextResponse.json(
      { error: 'Failed to fetch history' },
      { status: 500 }
    );
  }
}