'use client';
import React, { useState } from 'react';
import { Results } from '@/lib/api';

interface Props {
  results: Results | null;
  onRestart: () => void;
}

export const ResultView = ({ results, onRestart }: Props) => {
  const [expandedQuestion, setExpandedQuestion] = useState<number | null>(null);
  const [showAllAnswers, setShowAllAnswers] = useState(false);

  if (!results) {
    return (
      <div className="flex-1 w-full flex flex-col items-center justify-center bg-[#F2E3C3] p-4 md:p-8 mt-20 md:mt-24">
        <div className="w-12 h-12 border-4 border-[#33414E]/30 border-t-[#33414E] rounded-full animate-spin mb-4" />
        <div className="text-[#33414E] text-xl">Loading results...</div>
      </div>
    );
  }

  const getGradeInfo = (percentage: number) => {
    if (percentage >= 90) return { text: 'Exceptional', color: 'text-emerald-500', bg: 'bg-emerald-500', emoji: '🏆' };
    if (percentage >= 80) return { text: 'Excellent', color: 'text-green-500', bg: 'bg-green-500', emoji: '🌟' };
    if (percentage >= 70) return { text: 'Good', color: 'text-blue-500', bg: 'bg-blue-500', emoji: '👍' };
    if (percentage >= 60) return { text: 'Satisfactory', color: 'text-yellow-500', bg: 'bg-yellow-500', emoji: '📚' };
    return { text: 'Needs Improvement', color: 'text-orange-500', bg: 'bg-orange-500', emoji: '💪' };
  };

  const gradeInfo = getGradeInfo(results.percentage);
  const correctAnswers = results.questions_and_answers.filter(qa => qa.is_correct).length;
  const totalQuestions = results.questions_and_answers.length;

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-emerald-400';
    if (score >= 6) return 'text-green-400';
    if (score >= 4) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="flex-1 w-full flex flex-col items-center bg-[#F2E3C3] p-4 md:p-8 pt-24 md:pt-28 animate-in fade-in duration-700 overflow-y-auto">
      
      <div className="w-full max-w-5xl">
        
        {/* Header Card */}
        <div className="bg-[#33414E] rounded-3xl p-6 md:p-10 shadow-2xl mb-6">
          <div className="flex flex-col md:flex-row items-center gap-6 md:gap-10">
            
            {/* Score Circle */}
            <div className="relative w-36 h-36 md:w-44 md:h-44 flex-shrink-0">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="50%" cy="50%" r="45%" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-white/10" />
                <circle 
                  cx="50%" cy="50%" r="45%" 
                  stroke="currentColor" 
                  strokeWidth="8" 
                  fill="transparent" 
                  strokeDasharray="283" 
                  strokeDashoffset={283 - (283 * results.percentage) / 100} 
                  strokeLinecap="round"
                  className={`${gradeInfo.color} transition-all duration-1000 ease-out`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl md:text-5xl font-bold text-white">{Math.round(results.percentage)}%</span>
                <span className="text-xs text-white/60 uppercase tracking-wider">Score</span>
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                <span className="text-3xl">{gradeInfo.emoji}</span>
                <h2 className={`text-2xl md:text-3xl font-bold ${gradeInfo.color}`}>
                  {gradeInfo.text}
                </h2>
              </div>
              <p className="text-[#F1D6A7] text-lg mb-1 font-serif">{results.paper_title}</p>
              <p className="text-white/40 text-sm">Examination Complete</p>
              
              {/* Quick Stats */}
              <div className="flex flex-wrap gap-4 mt-4 justify-center md:justify-start">
                <div className="bg-white/10 px-4 py-2 rounded-full">
                  <span className="text-white font-bold">{results.total_score}</span>
                  <span className="text-white/60">/{results.max_score} points</span>
                </div>
                <div className="bg-white/10 px-4 py-2 rounded-full">
                  <span className="text-white font-bold">{correctAnswers}</span>
                  <span className="text-white/60">/{totalQuestions} correct</span>
                </div>
                <div className="bg-white/10 px-4 py-2 rounded-full">
                  <span className="text-white font-bold">{results.average_score.toFixed(1)}</span>
                  <span className="text-white/60"> avg score</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-5 border border-[#33414E]/10">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-[#33414E]/60 text-xs uppercase tracking-wider">Correct</p>
                <p className="text-[#33414E] text-2xl font-bold">{correctAnswers}</p>
              </div>
            </div>
            <div className="w-full h-2 bg-[#33414E]/10 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(correctAnswers / totalQuestions) * 100}%` }} />
            </div>
          </div>

          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-5 border border-[#33414E]/10">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-[#33414E]/60 text-xs uppercase tracking-wider">Partial</p>
                <p className="text-[#33414E] text-2xl font-bold">{totalQuestions - correctAnswers}</p>
              </div>
            </div>
            <div className="w-full h-2 bg-[#33414E]/10 rounded-full overflow-hidden">
              <div className="h-full bg-orange-500 rounded-full" style={{ width: `${((totalQuestions - correctAnswers) / totalQuestions) * 100}%` }} />
            </div>
          </div>

          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-5 border border-[#33414E]/10">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <div>
                <p className="text-[#33414E]/60 text-xs uppercase tracking-wider">Best Score</p>
                <p className="text-[#33414E] text-2xl font-bold">
                  {Math.max(...results.questions_and_answers.map(qa => qa.score))}/10
                </p>
              </div>
            </div>
            <div className="w-full h-2 bg-[#33414E]/10 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full" style={{ width: `${Math.max(...results.questions_and_answers.map(qa => qa.score)) * 10}%` }} />
            </div>
          </div>
        </div>

        {/* Questions Review */}
        <div className="bg-[#33414E] rounded-3xl p-6 md:p-8 shadow-xl mb-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-[#F1D6A7] font-bold text-xl font-serif">Question Review</h3>
            <button 
              onClick={() => setShowAllAnswers(!showAllAnswers)}
              className="text-[#F1D6A7]/60 hover:text-[#F1D6A7] text-sm transition-colors"
            >
              {showAllAnswers ? 'Collapse All' : 'Expand All'}
            </button>
          </div>
          
          <div className="space-y-4">
            {results.questions_and_answers.map((qa, index) => {
              const isExpanded = showAllAnswers || expandedQuestion === index;
              return (
                <div 
                  key={index} 
                  className={`bg-white/5 border rounded-2xl overflow-hidden transition-all ${
                    qa.is_correct ? 'border-emerald-500/30' : 'border-orange-500/30'
                  }`}
                >
                  {/* Question Header */}
                  <button
                    onClick={() => setExpandedQuestion(isExpanded ? null : index)}
                    className="w-full p-4 flex items-start gap-4 text-left hover:bg-white/5 transition-colors"
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      qa.is_correct ? 'bg-emerald-500/20 text-emerald-400' : 'bg-orange-500/20 text-orange-400'
                    }`}>
                      {qa.is_correct ? '✓' : '○'}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[#F1D6A7] font-bold">Q{qa.question_number}</span>
                        {qa.topic && (
                          <span className="text-[#F1D6A7]/40 text-xs uppercase tracking-wider">• {qa.topic}</span>
                        )}
                      </div>
                      <p className="text-white/80 text-sm line-clamp-2">{qa.question}</p>
                    </div>
                    
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className={`text-lg font-bold ${getScoreColor(qa.score)}`}>
                        {qa.score}/10
                      </span>
                      <svg 
                        className={`w-5 h-5 text-white/40 transition-transform ${isExpanded ? 'rotate-180' : ''}`} 
                        fill="none" stroke="currentColor" viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </button>
                  
                  {/* Expanded Content */}
                  {isExpanded && (
                    <div className="px-4 pb-4 pt-0 border-t border-white/10 animate-in slide-in-from-top duration-200">
                      <div className="ml-12 space-y-4 pt-4">
                        {/* Your Answer */}
                        <div>
                          <p className="text-white/40 text-xs uppercase tracking-wider mb-2">Your Answer</p>
                          <p className="text-white/70 text-sm bg-white/5 p-3 rounded-xl">{qa.answer || 'No answer provided'}</p>
                        </div>
                        
                        {/* Feedback */}
                        <div>
                          <p className="text-white/40 text-xs uppercase tracking-wider mb-2">AI Feedback</p>
                          <p className="text-[#F1D6A7]/80 text-sm bg-[#F1D6A7]/10 p-3 rounded-xl border border-[#F1D6A7]/20">
                            {qa.feedback}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
          <button 
            onClick={onRestart}
            className="px-10 py-4 bg-[#33414E] text-[#F1D6A7] rounded-full font-bold text-lg hover:scale-105 active:scale-95 transition-all shadow-xl flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Start New Examination
          </button>
          
          <button 
            onClick={() => window.print()}
            className="px-10 py-4 bg-white/60 text-[#33414E] border border-[#33414E]/20 rounded-full font-bold text-lg hover:bg-white transition-all flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Print Results
          </button>
        </div>
      </div>
    </div>
  );
};
