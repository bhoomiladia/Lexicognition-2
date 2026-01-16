'use client';
import React from 'react';
import Link from 'next/link';

export default function HomePage() {
  return (
    /* PT-32 ensures it clears the floating Navbar perfectly */
    <div className="min-h-screen w-full bg-[#F2E3C3] flex flex-col items-center justify-center pt-32 pb-12 px-6 animate-in fade-in duration-1000">
      
      <div className="w-full max-w-5xl flex flex-col items-center text-center">
        
        {/* Academic Badge */}
        <div className="mb-8 px-5 py-1.5 border border-[#33414E]/20 rounded-full">
          <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#33414E] opacity-60">
            Next-Gen Oral Examination
          </span>
        </div>

        {/* Hero Title */}
        <h1 className="text-6xl md:text-8xl font-bold text-[#33414E] font-serif leading-[1.1] mb-8 tracking-tight">
          Defend your <br />
          <span className="italic text-[#33414E]/40">Research.</span>
        </h1>

        {/* Short Subtext */}
        <p className="max-w-xl text-[#33414E] text-lg md:text-xl font-serif opacity-70 mb-12 leading-relaxed">
          Upload your manuscript and face a live AI-driven inquiry. 
          Turn static reading into active conceptual defense.
        </p>

        {/* Primary Action */}
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <Link 
            href="/viva" 
            className="px-12 py-5 bg-[#33414E] text-[#F1D6A7] rounded-full font-bold text-lg shadow-2xl hover:scale-105 active:scale-95 transition-all"
          >
            Start New Viva
          </Link>
          <Link 
            href="/about" 
            className="px-12 py-5 bg-white/40 text-[#33414E] border border-[#33414E]/10 rounded-full font-bold text-lg hover:bg-white transition-all"
          >
            How it works
          </Link>
        </div>


      </div>
    </div>
  );
}