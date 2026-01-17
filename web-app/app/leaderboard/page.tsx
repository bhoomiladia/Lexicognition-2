'use client';

import React, { useEffect, useState } from 'react';

interface LeaderboardEntry {
  _id: string;
  paper_title: string;
  percentage: number;
  total_score: number;
  max_score: number;
  average_score: number;
  username: string;
  createdAt: string;
}

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const response = await fetch('/api/leaderboard');
        if (!response.ok) {
          throw new Error('Failed to fetch leaderboard data');
        }
        const data: LeaderboardEntry[] = await response.json();
        setLeaderboard(data);
      } catch (err: unknown) {
        console.error('Error fetching leaderboard:', err);
        if (err instanceof Error) {
          setError(err.message || 'Failed to load leaderboard');
        } else {
          setError('Failed to load leaderboard due to an unknown error.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  return (
    <div className="min-h-screen bg-[#F2E3C3] font-serif pt-32 px-12 pb-12">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-5xl font-bold text-[#33414E] mb-12 text-center">Leaderboard</h1>

        {loading && (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#33414E]"></div>
          </div>
        )}

        {error && (
          <div className="text-center text-red-500 py-12">
            {error}
          </div>
        )}

        {!loading && !error && leaderboard.length === 0 && (
          <div className="text-center text-[#33414E] opacity-60 py-12">
            No leaderboard data available yet.
          </div>
        )}

        {!loading && !error && leaderboard.length > 0 && (
          <div className="grid grid-cols-1 gap-6">
            {leaderboard.map((entry, index) => (
              <div
                key={entry._id}
                className="bg-white rounded-[2rem] p-6 flex items-center justify-between shadow-sm border border-black/5 group"
              >
                {/* Left Side */}
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-[#F1D6A7] rounded-2xl flex items-center justify-center text-[#33414E] font-bold text-2xl">
                    #{index + 1}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-[#33414E] group-hover:text-blue-900 transition-colors">
                      {entry.username}
                    </h3>
                    <div className="flex gap-4 mt-1">
                      <span className="text-xs font-sans font-bold text-[#33414E] opacity-40 uppercase tracking-tighter">
                        Paper: {entry.paper_title}
                      </span>
                      <span className="text-xs font-sans font-bold text-[#33414E] opacity-40 uppercase tracking-tighter">
                        Score: {Math.round(entry.average_score)}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Side */}
                <div className="flex items-center gap-12">
                  <div className="text-right">
                    <span className="text-[10px] font-sans font-black uppercase bg-[#B4F49C] px-2 py-0.5 rounded text-[#33414E]">
                      {Math.round(entry.average_score)}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}