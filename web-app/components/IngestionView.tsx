'use client';
import React, { useState, useCallback } from 'react';

type SessionStatus = 'idle' | 'uploading' | 'processing' | 'ready' | 'error';

interface Props {
  file: File | null;
  status: SessionStatus;
  paperTitle: string | null;
  onPickFile: () => void;
  onEnterViva: () => void;
  error: string | null;
  onClearError: () => void;
}

export const IngestionView = ({ 
  file, 
  status, 
  paperTitle, 
  onPickFile, 
  onEnterViva, 
  error, 
  onClearError 
}: Props) => {
  const [isDragging, setIsDragging] = useState(false);
  const [showTips, setShowTips] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    // The actual file handling is done by the parent via onPickFile
    // This is just for visual feedback
  }, []);

  const getStatusText = () => {
    switch (status) {
      case 'idle':
        return "Ready to analyze your research";
      case 'uploading':
        return "Uploading document...";
      case 'processing':
        return "AI is reading and analyzing your paper...";
      case 'ready':
        return "✓ Analysis complete - Ready for examination";
      case 'error':
        return "⚠ Something went wrong";
      default:
        return "Ready to analyze your research";
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'ready': return 'text-[#B4F49C]';
      case 'error': return 'text-red-400';
      case 'processing':
      case 'uploading': return 'text-[#F1D6A7]';
      default: return 'text-white/70';
    }
  };

  const isProcessing = status === 'uploading' || status === 'processing';
  const isReady = status === 'ready';
  const hasError = status === 'error';

  const tips = [
    "Make sure your PDF is text-based, not scanned images",
    "The AI will generate 5 questions based on key concepts",
    "You can answer using voice or text",
    "Each answer is scored from 1-10 with detailed feedback",
    "Take your time - there's no time limit per question"
  ];

  return (
    <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-start px-4">
      {/* Left Side: Branding & Info */}
      <div className="flex flex-col gap-6 pt-8 lg:pt-14">
        <div className="text-left">
          <h2 className="text-3xl lg:text-4xl font-bold text-[#33414E] mb-2 opacity-90">
            Research Examination Portal
          </h2>
          <div className="h-1 w-20 bg-[#33414E] rounded-full opacity-20"></div>
        </div>
        
        {/* Info Card */}
        <div className="relative w-full flex flex-col items-center justify-center border-2 border-dashed border-[#33414E]/20 rounded-3xl bg-white/30 shadow-inner p-6 lg:p-8">
          <p className="text-[#33414E] italic text-center text-lg lg:text-xl leading-relaxed">
            {paperTitle 
              ? `"${paperTitle}" is ready for examination. Proceed when you're prepared.`
              : '"Ready to test your knowledge? Upload your research paper and let\'s begin the oral exam."'
            }
          </p>
          <div className="mt-6 px-4 py-1.5 bg-[#33414E] rounded-full text-[10px] font-sans font-bold text-[#F1D6A7] uppercase tracking-widest">
            AI-Powered Examination System
          </div>
        </div>

        {/* How it Works */}
        <div className="bg-white/40 rounded-2xl p-5 border border-[#33414E]/10">
          <button 
            onClick={() => setShowTips(!showTips)}
            className="w-full flex items-center justify-between text-[#33414E] font-bold"
          >
            <span className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              How it works
            </span>
            <svg className={`w-5 h-5 transition-transform ${showTips ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          
          {showTips && (
            <div className="mt-4 space-y-3 animate-in slide-in-from-top duration-300">
              {tips.map((tip, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#33414E] text-[#F1D6A7] flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {i + 1}
                  </span>
                  <p className="text-[#33414E]/80 text-sm">{tip}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Stats Preview */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white/40 rounded-xl p-4 text-center border border-[#33414E]/10">
            <p className="text-2xl font-bold text-[#33414E]">5</p>
            <p className="text-xs text-[#33414E]/60 uppercase tracking-wider">Questions</p>
          </div>
          <div className="bg-white/40 rounded-xl p-4 text-center border border-[#33414E]/10">
            <p className="text-2xl font-bold text-[#33414E]">50</p>
            <p className="text-xs text-[#33414E]/60 uppercase tracking-wider">Max Score</p>
          </div>
          <div className="bg-white/40 rounded-xl p-4 text-center border border-[#33414E]/10">
            <p className="text-2xl font-bold text-[#33414E]">∞</p>
            <p className="text-xs text-[#33414E]/60 uppercase tracking-wider">Time</p>
          </div>
        </div>
      </div>

      {/* Right Side: Upload Card */}
      <div className="flex flex-col gap-6 w-full pt-8 lg:pt-14">
        {/* Upload Zone */}
        <div 
          onClick={!isProcessing ? onPickFile : undefined}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`bg-[#33414E] rounded-3xl p-8 lg:p-12 flex flex-col items-center justify-center text-center border-4 transition-all duration-300 shadow-2xl min-h-[280px] ${
            isDragging
              ? 'border-[#B4F49C] scale-[1.02] bg-[#33414E]/90'
              : isProcessing 
                ? 'border-[#F1D6A7] cursor-wait' 
                : isReady 
                  ? 'border-[#B4F49C] cursor-pointer hover:scale-[1.02]' 
                  : hasError
                    ? 'border-red-400 cursor-pointer hover:scale-[1.02]'
                    : 'border-transparent hover:border-[#F1D6A7] cursor-pointer hover:scale-[1.02]'
          }`}
        >
          {/* Icon */}
          <div className={`w-16 h-16 mb-6 rounded-full flex items-center justify-center ${
            isReady ? 'bg-[#B4F49C]/20' : hasError ? 'bg-red-400/20' : 'bg-[#F1D6A7]/20'
          }`}>
            <svg className={`w-8 h-8 transition-colors ${
              isReady ? 'text-[#B4F49C]' : hasError ? 'text-red-400' : 'text-[#F1D6A7]'
            }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {hasError ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              ) : isReady ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              )}
            </svg>
          </div>
          
          {/* Title */}
          <p className="text-white mb-2 font-sans text-lg">
            {paperTitle ? (
              <span className="text-[#F1D6A7] font-bold">{paperTitle}</span>
            ) : isDragging ? (
              <span className="text-[#B4F49C]">Drop your file here!</span>
            ) : (
              "Drag & drop your research paper"
            )}
          </p>
          
          <p className="text-white/40 text-sm mb-6">
            Supports PDF files up to 50MB
          </p>
          
          <button 
            className={`px-8 py-3 rounded-full font-bold transition-all ${
              isProcessing 
                ? 'bg-gray-400 text-gray-600 cursor-not-allowed' 
                : 'bg-[#F1D6A7] text-[#33414E] hover:bg-white hover:scale-105'
            }`}
            disabled={isProcessing}
          >
            {paperTitle ? "Change File" : "Browse Files"}
          </button>
        </div>

        {/* Status Card */}
        <div className="bg-[#33414E] rounded-2xl p-6 flex flex-col items-center justify-center min-h-[160px] relative overflow-hidden shadow-xl">
          {/* Progress Bar */}
          {isProcessing && (
            <div className="absolute top-0 left-0 w-full h-1 bg-white/10">
              <div className="h-full bg-[#B4F49C] animate-[loading_2s_ease-in-out_infinite]" 
                style={{ width: status === 'uploading' ? '30%' : '70%' }} 
              />
            </div>
          )}
          
          {/* Status Icon */}
          {isProcessing && (
            <div className="mb-4">
              <div className="w-12 h-12 border-4 border-[#F1D6A7]/30 border-t-[#F1D6A7] rounded-full animate-spin" />
            </div>
          )}
          
          <p className={`text-lg font-sans text-center ${getStatusColor()}`}>
            {getStatusText()}
          </p>

          {/* Processing Details */}
          {status === 'processing' && (
            <p className="text-white/40 text-sm mt-2 text-center">
              Extracting key concepts and generating questions...
            </p>
          )}

          {/* Error Message */}
          {hasError && error && (
            <div className="mt-4 p-4 bg-red-500/20 border border-red-500/40 rounded-xl w-full">
              <p className="text-red-300 text-sm text-center">{error}</p>
              <button 
                onClick={onClearError}
                className="mt-3 w-full py-2 bg-red-500/30 hover:bg-red-500/50 text-red-200 rounded-lg text-sm transition-colors"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Enter Viva Button */}
          {isReady && (
            <button 
              onClick={onEnterViva}
              className="mt-6 w-full bg-gradient-to-r from-[#B4F49C] to-[#7DD87D] text-[#33414E] py-4 rounded-xl font-bold hover:scale-[1.02] active:scale-[0.98] transition-all uppercase tracking-widest text-sm flex items-center justify-center gap-2 shadow-lg"
            >
              <span>Enter Viva Room</span>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>
          )}
        </div>

        {/* Supported Formats */}
        <div className="flex items-center justify-center gap-4 text-[#33414E]/40 text-xs">
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
            </svg>
            PDF
          </span>
          <span>•</span>
          <span>Max 50MB</span>
          <span>•</span>
          <span>Text-based only</span>
        </div>
      </div>
    </main>
  );
};
