import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import History from '@/models/History';
import User from '@/models/User';

export async function GET(req: NextRequest) {
  await dbConnect();

  try {
    // Fetch history entries, sort by average_score in descending order, and limit to top 10 (or adjust as needed)
    // Populate the 'userId' field to get user details
    const leaderboardData = await History.find({})
      .sort({ average_score: -1 }) // Sort by average_score descending
      .limit(10) // Get top 10
      .populate('userId', 'email') // Populate userId and select only the email field
      .lean(); // Return plain JavaScript objects

    // Format the data to include username (email) and score
    const formattedLeaderboard = leaderboardData.map((entry: any) => ({
      _id: entry._id,
      paper_title: entry.paper_title,
      percentage: entry.percentage,
      total_score: entry.total_score,
      max_score: entry.max_score,
      average_score: entry.average_score,
      username: entry.userId ? entry.userId.email : 'Unknown User', // Use email as username
      createdAt: entry.createdAt,
    }));

    return NextResponse.json(formattedLeaderboard, { status: 200 });
  } catch (error: any) {
    console.error('Error fetching leaderboard data:', error);
    return NextResponse.json({ message: 'Failed to fetch leaderboard data', error: error.message }, { status: 500 });
  }
}