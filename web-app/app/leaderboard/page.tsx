'use client';
import React from 'react';

const MOCK_LEADERS = [
  { id: '1', name: 'Dr. Aris', score: 982, rank: 1 },
  { id: '2', name: 'Bhoomi (You)', score: 945, rank: 2 },
  { id: '3', name: 'Prof. Miller', score: 890, rank: 3 },
  { id: '4', name: 'Sarah J.', score: 850, rank: 4 },
  { id: '5', name: 'Kevin Lee', score: 810, rank: 5 },
];

export default function LeaderboardPage() {
  return (
    /* Force the light background to match the rest of the site */
    <div className="min-h-screen w-full bg-[#F2E3C3] flex flex-col items-center pt-32 pb-12 px-6 animate-in fade-in duration-700">
      
      <div className="w-full max-w-6xl flex flex-col lg:flex-row gap-10 items-start">
        
        {/* Left: Premium Podium Card */}
        <div className="w-full lg:w-[380px] bg-[#33414E] rounded-[3rem] p-10 text-center ">
          <h2 className="text-[#F1D6A7] text-3xl font-serif mb-12">Top Researchers</h2>
          
          <div className="flex items-end justify-center gap-4 h-52">
            {/* 2nd Place */}
            <div className="flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-white/5 border border-[#B4F49C] mb-3 flex items-center justify-center text-[#B4F49C] font-bold">2</div>
              <div className="w-20 bg-[#B4F49C]/20 h-24 rounded-t-2xl flex items-center justify-center">
                <span className="text-[#B4F49C] font-bold text-sm">2nd</span>
              </div>
            </div>
            {/* 1st Place */}
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 rounded-full bg-[#F1D6A7] mb-3 flex items-center justify-center text-[#33414E] text-2xl font-bold shadow-xl border-4 border-[#33414E]">1</div>
              <div className="w-24 bg-[#F1D6A7] h-36 rounded-t-3xl flex items-center justify-center">
                <span className="text-[#33414E] font-extrabold">1st</span>
              </div>
            </div>
            {/* 3rd Place */}
            <div className="flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-white/5 border border-white/20 mb-3 flex items-center justify-center text-white/40 font-bold">3</div>
              <div className="w-20 bg-white/10 h-16 rounded-t-2xl flex items-center justify-center">
                <span className="text-white/30 font-bold text-sm">3rd</span>
              </div>
            </div>
          </div>
          <p className="text-[#F1D6A7] mt-10 italic opacity-70 font-serif leading-relaxed px-4">
            "Knowledge is the only asset that grows when shared."
          </p>
        </div>

        {/* Right: Clean List (Removed Affiliation) */}
        <div className="flex-1 w-full bg-white/40 backdrop-blur-xl rounded-[3rem] p-6 md:p-10 border border-white/30 shadow-xl">
          <table className="w-full text-left border-separate border-spacing-y-4">
            <thead>
              <tr className="text-[#33414E] opacity-40 font-sans text-[10px] uppercase tracking-[0.4em] font-black">
                <th className="px-8 pb-2">Rank</th>
                <th className="px-8 pb-2">Scholar</th>
                <th className="px-8 pb-2 text-right">Mastery Pts</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_LEADERS.map((leader) => {
                const isYou = leader.name.includes('You');
                return (
                  <tr 
                    key={leader.id} 
                    className={`transition-all duration-300 transform hover:scale-[1.01] ${
                      isYou 
                      ? 'bg-[#33414E] text-[#F1D6A7]  scale-[1.02]' 
                      : 'bg-white/60 text-[#33414E] hover:bg-white '
                    }`}
                  >
                    <td className="px-8 py-6 rounded-l-[2rem] font-black font-mono text-lg">
                      #{leader.rank}
                    </td>
                    <td className="px-8 py-6 text-xl font-serif font-bold italic">
                      {leader.name}
                    </td>
                    <td className="px-8 py-6 rounded-r-[2rem] text-right font-mono font-bold text-2xl">
                      <span className={isYou ? 'text-[#B4F49C]' : 'text-[#33414E]/60'}>
                        {leader.score}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}