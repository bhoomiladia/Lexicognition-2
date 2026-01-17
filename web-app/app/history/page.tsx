'use client';

import React, { useEffect, useState } from 'react';
import { useCookies } from 'react-cookie'; // Import useCookies
import { getResults } from '@/lib/api';
import { Results } from '@/types'; // Import Results interface

interface HistoryEntry {
  _id: string;
  userId: string;
  paper_title: string;
  percentage: number;
  total_score: number;
  max_score: number;
  average_score: number;
  questions_and_answers: Results['questions'];
  createdAt: string;
}

export default function HistoryPage() {
  const [sessions, setSessions] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cookies] = useCookies(['auth-token']); // Assuming useCookies is imported

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await fetch('/api/history', {
          headers: {
            'auth-token': cookies['auth-token']
          }
        });
        if (!response.ok) {
          throw new Error('Failed to fetch history');
        }
        const data: HistoryEntry[] = await response.json();
        setSessions(data);
      } catch (err: unknown) { // Explicitly type err as unknown
        console.error('Error fetching history:', err);
        if (err instanceof Error) { // Check if err is an instance of Error
          setError(err.message || 'Failed to load history');
        } else {
          setError('Failed to load history due to an unknown error.');
        }
      } finally {
        setLoading(false);
      }
    };

    if (cookies['auth-token']) {
      fetchHistory();
    } else {
      setLoading(false);
      setError('Please log in to view your history.');
    }
  }, [cookies]);

  return (
    <div className="min-h-screen bg-[#F2E3C3] font-serif pt-32 px-12 pb-12">
      <div className="max-w-6xl mx-auto">
        {/* Header remains unchanged */}
        
        {/* History Grid */}
        <div className="grid grid-cols-1 gap-6">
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

          {!loading && !error && sessions.length === 0 && (
            <div className="text-center text-[#33414E] opacity-60 py-12">
              No viva sessions found in history
            </div>
          )}

          {!loading && !error && sessions.length > 0 && sessions.map((session) => (
            <div 
              key={session._id}
              className="bg-white rounded-[2rem] p-6 flex items-center justify-between shadow-sm border border-black/5 hover:shadow-md transition-shadow cursor-pointer group"
            >
              {/* Left Side */}
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-[#F1D6A7] rounded-2xl flex items-center justify-center text-[#33414E]">
                  {/* Score Circle */}
                  <div className="text-2xl font-bold">
                    {Math.round(session.average_score)}%
                  </div>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#33414E] group-hover:text-blue-900 transition-colors">
                    {session.paper_title}
                  </h3>
                  <div className="flex gap-4 mt-1">
                    <span className="text-xs font-sans font-bold text-[#33414E] opacity-40 uppercase tracking-tighter">
                      Date: {new Date(session.createdAt).toLocaleDateString()}
                    </span>
                    <span className="text-xs font-sans font-bold text-[#33414E] opacity-40 uppercase tracking-tighter">
                      Questions: {session.questions_and_answers.length}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Side */}
              <div className="flex items-center gap-12">
                <div className="text-right">
                  <span className="text-[10px] font-sans font-black uppercase bg-[#B4F49C] px-2 py-0.5 rounded text-[#33414E]">
                    Completed
                  </span>
                </div>
                {/* Chevron remains unchanged */}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}