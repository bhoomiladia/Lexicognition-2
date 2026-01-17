'use client';
import React, { useState, useEffect } from 'react';
import { Results } from '@/lib/api';
import { useCookies } from 'react-cookie';

interface Props {
  results: Results | null;
  onRestart: () => void;
}

export const ResultView = ({ results, onRestart }: Props) => {
  const [expandedQuestion, setExpandedQuestion] = useState<number | null>(null);
  const [showAllAnswers, setShowAllAnswers] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [cookies] = useCookies(['auth-token']);

  // Auto-save logic to MongoDB History
  useEffect(() => {
    const saveHistory = async () => {
      if (!results) return;
      
      setSaveStatus('saving');
      try {
        const response = await fetch('/api/history/save', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          // Note: The auth-token is usually automatically sent via cookies, 
          // but we ensure it's here if your API expects a header.
          body: JSON.stringify(results)
        });

        if (response.ok) {
          setSaveStatus('saved');
        } else {
          setSaveStatus('error');
        }
      } catch (error) {
        console.error('Failed to save history:', error);
        setSaveStatus('error');
      }
    };

    saveHistory();
  }, [results]); // Only triggers when results object is first received

  if (!results) {
    return (
      <div className="flex-1 w-full flex flex-col items-center justify-center bg-[#F2E3C3] p-4 md:p-8 mt-20 md:mt-24 font-mono">
        <div className="w-12 h-12 border-2 border-[#33414E]/10 border-t-[#33414E] rounded-full animate-spin mb-4" />
        <div className="text-[#33414E] text-xs tracking-[0.3em] animate-pulse">INITIATING_SCORE_PROTOCOL...</div>
      </div>
    );
  }

  const getGradeInfo = (percentage: number) => {
    if (percentage >= 90) return { text: 'Distinction', color: 'text-emerald-500', border: 'border-emerald-500/30' };
    if (percentage >= 80) return { text: 'Excellent', color: 'text-green-500', border: 'border-green-500/30' };
    if (percentage >= 70) return { text: 'Merit', color: 'text-blue-500', border: 'border-blue-500/30' };
    if (percentage >= 60) return { text: 'Pass', color: 'text-yellow-600', border: 'border-yellow-600/30' };
    return { text: 'Developing', color: 'text-orange-600', border: 'border-orange-600/30' };
  };

  const gradeInfo = getGradeInfo(results.percentage);
  const correctAnswers = results.questions_and_answers.filter(qa => qa.is_correct).length;
  const totalQuestions = results.questions_and_answers.length;

  return (
    <div className="flex-1 w-full flex flex-col items-center bg-[#F2E3C3] p-4 md:p-8 pt-24 md:pt-28 animate-in fade-in duration-700 overflow-y-auto">
      <div className="w-full max-w-7xl grid grid-cols-1 xl:grid-cols-[450px_1fr] gap-10">
        
        {/* LEFT COLUMN: Summary Card (Sticky) */}
        <div className="xl:sticky xl:top-28 h-fit">
          <div className="bg-[#33414E] rounded-[2rem] shadow-2xl overflow-hidden border border-white/5 flex flex-col">
            <div className="bg-black/20 p-8 flex flex-col items-center border-b border-white/10 relative">
              {/* Sync Status Badge */}
              <div className="absolute top-4 right-6 flex items-center gap-2">
                 <div className={`w-1.5 h-1.5 rounded-full ${saveStatus === 'saved' ? 'bg-emerald-500' : 'bg-orange-500 animate-pulse'}`} />
                 <span className="text-white/20 font-mono text-[8px] uppercase tracking-widest">
                    {saveStatus === 'saving' ? 'Syncing...' : saveStatus === 'saved' ? 'Cloud_Synced' : 'Sync_Error'}
                 </span>
              </div>

              <div className="absolute top-4 left-6 text-white/10 font-mono text-[10px] tracking-[0.3em] uppercase">Metric_01</div>
              <div className="relative w-40 h-40">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="50%" cy="50%" r="46%" stroke="white" strokeWidth="1" fill="transparent" className="opacity-10" />
                  <circle 
                    cx="50%" cy="50%" r="46%" 
                    stroke="currentColor" 
                    strokeWidth="8" 
                    fill="transparent" 
                    strokeDasharray="290" 
                    strokeDashoffset={290 - (290 * results.percentage) / 100} 
                    strokeLinecap="round"
                    className={`${gradeInfo.color} transition-all duration-1000`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-5xl font-mono text-white tracking-tighter">{Math.round(results.percentage)}</span>
                  <span className="text-white/40 font-mono text-[10px] uppercase">Percent</span>
                </div>
              </div>
              <div className={`mt-6 px-4 py-1 rounded-full border ${gradeInfo.border} ${gradeInfo.color} font-mono text-[10px] uppercase tracking-widest bg-white/5`}>
                {gradeInfo.text}
              </div>
            </div>

            <div className="p-8 space-y-8">
              <div>
                <span className="text-[#F1D6A7]/60 font-mono text-[9px] uppercase tracking-[0.4em] block mb-2">Evaluation Summary</span>
                <h1 className="text-white text-2xl font-mono leading-tight mb-2">{results.paper_title}</h1>
                <p className="text-white/30 font-mono text-[10px] uppercase tracking-widest leading-relaxed">
                  Research Analysis & Technical Audit Complete
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-8">
                <div className="space-y-1 text-center border-r border-white/5">
                  <p className="text-white/30 font-mono text-[8px] uppercase tracking-widest">Points</p>
                  <p className="text-white text-xl font-mono">{results.total_score}</p>
                </div>
                <div className="space-y-1 text-center border-r border-white/5">
                  <p className="text-white/30 font-mono text-[8px] uppercase tracking-widest">Verified</p>
                  <p className="text-white text-xl font-mono">{correctAnswers}</p>
                </div>
                <div className="space-y-1 text-center">
                  <p className="text-white/30 font-mono text-[8px] uppercase tracking-widest">Precision</p>
                  <p className="text-white text-xl font-mono">{results.average_score.toFixed(1)}</p>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button onClick={onRestart} className="flex-1 bg-[#F1D6A7] text-[#33414E] py-3 rounded-xl font-mono text-[10px] font-bold hover:brightness-110 transition-all">
                  NEW_VIVA
                </button>
                <button onClick={() => window.print()} className="px-4 border border-white/10 text-white/60 rounded-xl hover:bg-white/5 transition-all">
                  <span className="font-mono text-[10px]">LOGS</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Detailed Critique */}
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-4">
              <h3 className="text-[#33414E] text-2xl font-mono tracking-tighter">DETAILED_CRITIQUE</h3>
              <span className="bg-[#33414E]/10 text-[#33414E] px-2 py-0.5 rounded text-[9px] font-mono">BETA_V2</span>
            </div>
            <button onClick={() => setShowAllAnswers(!showAllAnswers)} className="text-[#33414E]/40 font-mono text-[10px] hover:text-[#33414E]">
              {showAllAnswers ? '[ Collapse_All ]' : '[ Expand_All ]'}
            </button>
          </div>

          <div className="space-y-4 pb-20">
            {results.questions_and_answers.map((qa, index) => {
              const isExpanded = showAllAnswers || expandedQuestion === index;
              const scoreColor = qa.score >= 8 ? 'bg-emerald-500' : qa.score >= 5 ? 'bg-yellow-500' : 'bg-orange-500';
              
              return (
                <div key={index} className="bg-white/60 backdrop-blur-sm border border-[#33414E]/5 rounded-2xl overflow-hidden hover:border-[#33414E]/20 transition-all">
                  <button onClick={() => setExpandedQuestion(isExpanded ? null : index)} className="w-full p-6 flex items-start gap-6 text-left group">
                    <span className="font-mono text-xl text-[#33414E]/20 pt-1">{String(qa.question_number).padStart(2, '0')}</span>
                    <p className="flex-1 text-[#33414E] font-mono text-sm leading-relaxed">{qa.question}</p>
                    <div className="flex flex-col items-end gap-1">
                      <div className="font-mono text-lg text-[#33414E]">{qa.score}<span className="text-[10px] opacity-30">/10</span></div>
                      <div className="w-8 h-1 bg-[#33414E]/10 rounded-full overflow-hidden">
                        <div className={`h-full ${scoreColor}`} style={{ width: `${qa.score * 10}%` }} />
                      </div>
                    </div>
                  </button>
                  
                  {isExpanded && (
                    <div className="px-6 pb-6 animate-in slide-in-from-top-2">
                      <div className="grid gap-6 pt-6 border-t border-[#33414E]/5">
                        <div className="space-y-2">
                          <label className="font-mono text-[8px] uppercase tracking-widest text-[#33414E]/40">SUBMISSION</label>
                          <div className="text-[#33414E]/70 text-sm p-4 rounded-xl bg-[#33414E]/5 border border-[#33414E]/5">{qa.answer || 'NULL'}</div>
                        </div>
                        <div className="space-y-2">
                          <label className="font-mono text-[8px] uppercase tracking-widest text-[#33414E]/40">LLM_CRITIQUE</label>
                          <div className="text-[#33414E] text-sm italic p-4 rounded-xl bg-white/80 border border-[#33414E]/10 shadow-sm">{qa.feedback}</div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultView;