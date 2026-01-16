'use client';

import React from 'react';

// Mock data to match the mobile version for consistency
const VIVA_HISTORY = [
  { id: '1', title: 'Quantum Computing Intro', date: 'Jan 12, 2026', score: 85, duration: '12 mins', status: 'Completed' },
  { id: '2', title: 'Machine Learning Ethics', date: 'Jan 10, 2026', score: 92, duration: '18 mins', status: 'Excellence' },
  { id: '3', title: 'RAG Architecture Deep Dive', date: 'Jan 05, 2026', score: 78, duration: '15 mins', status: 'Completed' },
  { id: '4', title: 'React Native Optimization', date: 'Dec 28, 2025', score: 88, duration: '10 mins', status: 'Completed' },
];

export default function HistoryPage() {
  return (
    <div className="min-h-screen bg-[#F2E3C3] font-serif pt-32 px-12 pb-12">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Section */}
        <header className="mb-12 flex justify-between items-end">
          <div>
            <h1 className="text-5xl font-bold text-[#33414E] mb-2">Viva History</h1>
            <p className="text-[#33414E] opacity-60 font-sans uppercase tracking-widest text-xs font-bold">
              Review your past performance and conceptual growth
            </p>
          </div>
          <button className="bg-[#33414E] text-[#F1D6A7] px-6 py-2 rounded-full font-sans font-bold text-sm hover:scale-105 transition-transform">
            Export Report (PDF)
          </button>
        </header>

        {/* History Grid */}
        <div className="grid grid-cols-1 gap-6">
          {VIVA_HISTORY.map((viva) => (
            <div 
              key={viva.id}
              className="bg-white rounded-[2rem] p-6 flex items-center justify-between shadow-sm border border-black/5 hover:shadow-md transition-shadow cursor-pointer group"
            >
              {/* Left Side: Icon & Title */}
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-[#F1D6A7] rounded-2xl flex items-center justify-center text-[#33414E]">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#33414E] group-hover:text-blue-900 transition-colors">
                    {viva.title}
                  </h3>
                  <div className="flex gap-4 mt-1">
                    <span className="text-xs font-sans font-bold text-[#33414E] opacity-40 uppercase tracking-tighter">
                      Date: {viva.date}
                    </span>
                    <span className="text-xs font-sans font-bold text-[#33414E] opacity-40 uppercase tracking-tighter">
                      Length: {viva.duration}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Side: Score & Action */}
              <div className="flex items-center gap-12">
                <div className="text-right">
                  <div className={`text-3xl font-bold ${viva.score >= 90 ? 'text-green-600' : 'text-[#33414E]'}`}>
                    {viva.score}%
                  </div>
                  <span className="text-[10px] font-sans font-black uppercase bg-[#B4F49C] px-2 py-0.5 rounded text-[#33414E]">
                    {viva.status}
                  </span>
                </div>
                
                <div className="h-12 w-12 rounded-full border border-[#33414E]/10 flex items-center justify-center group-hover:bg-[#33414E] group-hover:text-white transition-all">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State / Footer */}
        <footer className="mt-12 text-center">
          <p className="text-[#33414E] opacity-40 text-sm italic">
            "The goal of education is the advancement of knowledge." — LexiProbe AI
          </p>
        </footer>
      </div>
    </div>
  );
}