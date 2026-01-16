'use client';
import React from 'react';

export default function ProfilePage() {
  return (
    /* Light background to stay consistent with the global web theme */
    <div className="min-h-screen w-full bg-[#F2E3C3] flex flex-col items-center pt-32 pb-12 px-6 animate-in fade-in duration-700">
      
      <div className="w-full max-w-4xl">
        
        {/* Profile Header: Elegant Light Card */}
        <div className="bg-white/60 backdrop-blur-xl rounded-[3rem] p-8 md:p-12 flex flex-col md:flex-row items-center gap-10 border border-white shadow-xl mb-10">
          {/* Initials Avatar */}
          <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-[#33414E] flex items-center justify-center text-5xl font-serif text-[#F1D6A7] shadow-2xl">
            B
          </div>

          <div className="flex-1 text-center md:text-left">
            <div className="flex flex-col md:flex-row md:items-center gap-4 mb-3">
              <h1 className="text-4xl font-bold text-[#33414E] font-serif">Bhoomi</h1>
              <span className="bg-[#33414E] text-[#B4F49C] px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] self-center">
                Lv. 14 Scholar
              </span>
            </div>
            <p className="text-[#33414E]/60 font-serif italic text-lg mb-8">
              "Advancing the boundaries of Conceptual Defense."
            </p>
            
            {/* Quick Stats Grid */}
            <div className="flex flex-wrap justify-center md:justify-start gap-4">
              <div className="bg-white px-6 py-3 rounded-2xl border border-[#33414E]/5 shadow-sm">
                <span className="block text-[#33414E] text-2xl font-bold">24</span>
                <span className="text-[#33414E]/40 text-[9px] uppercase tracking-widest font-black">Vivas Taken</span>
              </div>
              <div className="bg-white px-6 py-3 rounded-2xl border border-[#33414E]/5 shadow-sm">
                <span className="block text-[#B4F49C] text-2xl font-bold">89%</span>
                <span className="text-[#33414E]/40 text-[9px] uppercase tracking-widest font-black">Avg Mastery</span>
              </div>
            </div>
          </div>
        </div>

        {/* Secondary Info: Achievements & Settings */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Achievements - Light Manuscript Style */}
          <div className="md:col-span-2 bg-white/40 backdrop-blur-md rounded-[2.5rem] p-10 border border-white shadow-lg">
            <h3 className="text-[#33414E] font-black text-xs uppercase tracking-[0.3em] mb-8 opacity-40">
              Scholarly Achievements
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {['Quick Thinker', 'Night Owl', 'Critical Defender', 'Stoic'].map((badge) => (
                <div key={badge} className="flex flex-col items-center">
                  <div className="w-14 h-14 bg-[#33414E] rounded-full mb-3 flex items-center justify-center shadow-lg border-4 border-white">
                    
                  </div>
                  <span className="text-[10px] font-bold text-[#33414E] text-center uppercase tracking-tighter">{badge}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Account Actions */}
          <div className="bg-[#33414E] rounded-[2.5rem] p-10 flex flex-col justify-between shadow-2xl border border-white/10">
            <div>
              <h3 className="text-[#F1D6A7] font-bold mb-2">Institutional Access</h3>
              <p className="text-[#F1D6A7]/50 text-xs font-serif italic">Premium Research Tier</p>
            </div>
            <button className="w-full bg-[#F1D6A7] text-[#33414E] py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-white hover:scale-[1.03] transition-all mt-10">
              Edit Identity
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}