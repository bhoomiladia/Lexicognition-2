'use client';
import React from 'react';

export default function AboutPage() {
  return (
    /* Force the light background to match the global theme */
    <div className="min-h-screen w-full bg-[#F2E3C3] flex flex-col items-center pt-32 pb-12 px-6 animate-in fade-in duration-700">
      
      <div className="w-full max-w-4xl">
        {/* Header Section */}
        <div className="text-center mb-16">
          <h2 className="text-sm font-sans font-black text-[#33414E] opacity-30 uppercase tracking-[0.5em] mb-4">
            The Philosophy
          </h2>
          <h1 className="text-5xl md:text-6xl font-bold text-[#33414E] font-serif leading-tight">
            Intellectual Rigor, <br />
            <span className="italic">Automated.</span>
          </h1>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 gap-8">
          
          {/* Main Mission Card */}
          <section className="bg-white/60 backdrop-blur-md p-10 md:p-14 rounded-[3rem] border border-white shadow-xl">
            <h3 className="text-2xl font-serif font-bold text-[#33414E] mb-6 flex items-center gap-3">
              <span className="w-8 h-[2px] bg-[#33414E]" /> Our Mission
            </h3>
            <p className="text-[#33414E] text-xl leading-relaxed font-serif opacity-80">
              LexiProbe was born from a simple observation: reading is passive, but defending is active. 
              By leveraging Large Language Models and Retrieval-Augmented Generation (RAG), 
              we transform static research documents into dynamic interrogators. We believe 
              the true measure of understanding isn't what you can summarize, but what you can defend.
            </p>
          </section>

          {/* Secondary Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-[#33414E] text-[#F1D6A7] p-10 rounded-[2.5rem] shadow-2xl">
              <h4 className="font-bold text-lg mb-4 uppercase tracking-widest text-[#B4F49C]">The AI Inquiry</h4>
              <p className="opacity-80 font-serif leading-relaxed">
                Our system doesn't just scan for keywords. It builds a conceptual map of your research 
                to identify logical gaps and pressure points—exactly like a human thesis committee would.
              </p>
            </div>

            <div className="bg-white/40 border border-[#33414E]/10 p-10 rounded-[2.5rem]">
              <h4 className="font-bold text-[#33414E] text-lg mb-4 uppercase tracking-widest">The Aesthetic</h4>
              <p className="text-[#33414E]/70 font-serif leading-relaxed">
                We believe academic tools should feel timeless. Our interface combines 
                zero-shot intelligence with a classic editorial palette to honor the 
                centuries-old tradition of oral defense.
              </p>
            </div>
          </div>

          {/* Institutional Footer */}
          <div className="mt-12 text-center">
            <div className="inline-block px-8 py-3 bg-[#33414E]/5 rounded-full border border-[#33414E]/10">
              <span className="text-[#33414E] text-[10px] font-black uppercase tracking-[0.3em] opacity-40">
                LexiProbe v1.2 — 2026 Academic Edition
              </span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}