'use client';
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Question } from '@/lib/api';

interface Props {
  fileName: string;
  currentQuestion: Question | null;
  questionNumber: number;
  totalQuestions: number;
  onSubmitAnswer: (answer: string) => Promise<void>;
  isSubmitting?: boolean;
  lastFeedback?: { score: number; feedback: string; is_correct: boolean } | null;
}

export const VivaRoomView = ({ 
  fileName, 
  currentQuestion, 
  questionNumber, 
  totalQuestions, 
  onSubmitAnswer,
  isSubmitting = false,
  lastFeedback = null
}: Props) => {
  const [answer, setAnswer] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [timer, setTimer] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [confidence, setConfidence] = useState(50);
  const recognitionRef = useRef<any>(null);
  const isRecordingRef = useRef(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Timer effect
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimer(prev => prev + 1);
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentQuestion?.question_number]);

  // Reset timer on new question
  useEffect(() => {
    setTimer(0);
    setShowHint(false);
    setShowFeedback(!!lastFeedback);
  }, [currentQuestion?.question_number, lastFeedback]);

  // Auto-hide feedback after 5 seconds
  useEffect(() => {
    if (showFeedback && lastFeedback) {
      const timeout = setTimeout(() => setShowFeedback(false), 5000);
      return () => clearTimeout(timeout);
    }
  }, [showFeedback, lastFeedback]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSubmit = async () => {
    if (!answer.trim() || isSubmitting) return;
    
    try {
      await onSubmitAnswer(answer);
      setAnswer('');
      setShowFeedback(true);
    } catch (error) {
      console.error('Failed to submit answer:', error);
    }
  };

  const stopRecording = useCallback(() => {
    isRecordingRef.current = false;
    setIsRecording(false);
    setInterimText('');
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
      recognitionRef.current = null;
    }
  }, []);

  const startRecording = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in your browser. Please use Chrome or Edge.');
      return;
    }

    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch (e) {}
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += transcript + ' ';
        } else {
          interim += transcript;
        }
      }

      if (final) {
        setAnswer(prev => prev + final);
        setInterimText('');
      } else {
        setInterimText(interim);
      }
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      if (event.error === 'not-allowed') {
        alert('Microphone access denied. Please allow microphone access and try again.');
      }
      stopRecording();
    };

    recognition.onend = () => {
      if (isRecordingRef.current) {
        try { recognition.start(); } catch (e) { stopRecording(); }
      }
    };

    recognitionRef.current = recognition;
    isRecordingRef.current = true;
    setIsRecording(true);

    try {
      recognition.start();
    } catch (e) {
      console.error('Failed to start recognition:', e);
      stopRecording();
    }
  }, [stopRecording]);

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const getHint = () => {
    const topic = currentQuestion?.topic || 'the topic';
    const hints = [
      `Think about the key concepts related to ${topic}.`,
      `Consider the methodology and approach discussed in the paper.`,
      `What were the main findings or conclusions?`,
      `How does this relate to existing literature?`,
      `What are the practical implications?`
    ];
    return hints[Math.floor(Math.random() * hints.length)];
  };

  const qNum = currentQuestion?.question_number || questionNumber;
  const total = currentQuestion?.total_questions || totalQuestions;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-gradient-to-br from-[#1A1F24] to-[#2D3748] p-4 md:p-8 animate-in fade-in duration-500">
      
      {/* Top Bar */}
      <div className="max-w-5xl mx-auto w-full mb-6">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-4">
            <span className="text-[#F1D6A7] font-mono text-sm tracking-widest uppercase">
              Question {qNum} of {total}
            </span>
            <span className="text-white/40 text-sm">|</span>
            <span className="text-white/60 text-sm truncate max-w-[200px]">{fileName}</span>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Timer */}
            <div className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-full">
              <svg className="w-4 h-4 text-[#F1D6A7]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-white font-mono text-sm">{formatTime(timer)}</span>
            </div>
            
            {isRecording && (
              <span className="text-red-500 font-bold text-xs animate-pulse flex items-center gap-1">
                <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                REC
              </span>
            )}
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-[#B4F49C] to-[#7DD87D] transition-all duration-500 rounded-full" 
            style={{ width: `${(qNum / total) * 100}%` }}
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center max-w-5xl mx-auto w-full overflow-y-auto">
        
        {/* Feedback Toast */}
        {showFeedback && lastFeedback && (
          <div className={`mb-4 p-4 rounded-2xl w-full max-w-2xl animate-in slide-in-from-top duration-300 ${
            lastFeedback.is_correct ? 'bg-green-500/20 border border-green-500/40' : 'bg-orange-500/20 border border-orange-500/40'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className={`font-bold ${lastFeedback.is_correct ? 'text-green-400' : 'text-orange-400'}`}>
                {lastFeedback.is_correct ? '✓ Correct!' : '○ Partial Credit'}
              </span>
              <span className="text-white font-bold">{lastFeedback.score}/10</span>
            </div>
            <p className="text-white/80 text-sm">{lastFeedback.feedback}</p>
          </div>
        )}

        {/* Question Card */}
        <div className="bg-[#33414E]/80 backdrop-blur-sm p-6 md:p-10 rounded-3xl border-l-4 border-[#F1D6A7] shadow-2xl mb-6 w-full">
          <div className="flex items-start justify-between mb-4">
            <span className="bg-[#F1D6A7]/20 text-[#F1D6A7] px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              {currentQuestion?.topic || 'General'}
            </span>
            <button 
              onClick={() => setShowHint(!showHint)}
              className="text-[#F1D6A7]/60 hover:text-[#F1D6A7] transition-colors text-sm flex items-center gap-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              Hint
            </button>
          </div>
          
          <p className="text-[#F1D6A7] text-xl md:text-2xl leading-relaxed font-serif">
            &quot;{currentQuestion?.question_text || 'Loading question...'}&quot;
          </p>
          
          {showHint && (
            <div className="mt-4 p-3 bg-[#F1D6A7]/10 rounded-xl border border-[#F1D6A7]/20 animate-in fade-in duration-300">
              <p className="text-[#F1D6A7]/80 text-sm italic">💡 {getHint()}</p>
            </div>
          )}
        </div>

        {/* Answer Input */}
        <div className="w-full mb-6">
          <div className="relative">
            <textarea
              value={answer + interimText}
              onChange={(e) => !isRecording && setAnswer(e.target.value)}
              placeholder={isRecording ? "🎤 Listening... speak your answer" : "Type your answer here or click the mic to speak..."}
              className={`w-full h-36 bg-[#33414E]/60 backdrop-blur-sm border-2 rounded-2xl p-5 text-[#F1D6A7] placeholder-[#F1D6A7]/40 resize-none focus:outline-none transition-all ${
                isRecording ? 'border-red-500 animate-pulse' : 'border-white/20 focus:border-[#B4F49C]'
              }`}
              disabled={isSubmitting}
              readOnly={isRecording}
            />
            <div className="absolute bottom-3 right-3 text-white/30 text-xs">
              {answer.length} characters
            </div>
          </div>
          {interimText && (
            <p className="text-[#F1D6A7]/50 text-sm mt-2 italic animate-pulse">Hearing: {interimText}</p>
          )}
        </div>

        {/* Confidence Slider */}
        <div className="w-full max-w-md mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-white/60 text-xs uppercase tracking-wider">Confidence Level</span>
            <span className="text-[#F1D6A7] text-sm font-bold">{confidence}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={confidence}
            onChange={(e) => setConfidence(Number(e.target.value))}
            className="w-full h-2 bg-white/10 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-[#F1D6A7] [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer"
          />
          <div className="flex justify-between text-white/40 text-xs mt-1">
            <span>Not Sure</span>
            <span>Very Confident</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col items-center gap-4">
          <div className="flex gap-4 items-center">
            {/* Voice Button */}
            <button 
              onClick={toggleRecording}
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-all shadow-lg ${
                isRecording 
                  ? 'bg-red-500 animate-pulse scale-110' 
                  : 'bg-[#F1D6A7]/20 border-2 border-[#F1D6A7] hover:bg-[#F1D6A7]/30 hover:scale-105'
              }`}
              disabled={isSubmitting}
              title={isRecording ? 'Stop recording' : 'Start voice recording'}
            >
              <svg className="w-6 h-6 text-[#F1D6A7]" fill="currentColor" viewBox="0 0 20 20">
                <path d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4z" />
                <path d="M4 9a1 1 0 112 0v1a4 4 0 008 0V9a1 1 0 112 0v1a6 6 0 11-12 0V9z" />
              </svg>
            </button>

            {/* Submit Button */}
            <button 
              onClick={handleSubmit}
              disabled={!answer.trim() || isSubmitting || isRecording}
              className="px-8 py-4 rounded-full bg-gradient-to-r from-[#B4F49C] to-[#7DD87D] text-[#1A1F24] font-bold flex items-center gap-2 hover:scale-105 active:scale-95 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-[#1A1F24] border-t-transparent rounded-full animate-spin" />
                  Evaluating...
                </>
              ) : (
                <>
                  Submit Answer
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </>
              )}
            </button>

            {/* Skip Button */}
            <button 
              onClick={() => onSubmitAnswer("I don't know")}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-full bg-white/10 text-white/60 text-sm hover:bg-white/20 hover:text-white transition-all disabled:opacity-50"
            >
              Skip
            </button>
          </div>
          
          <p className="text-white/40 text-xs">
            {isRecording ? 'Click mic to stop recording' : qNum < total ? `${total - qNum} questions remaining` : 'Final question'}
          </p>
        </div>
      </div>

      {/* Keyboard Shortcut Hint */}
      <div className="max-w-5xl mx-auto w-full mt-4">
        <p className="text-white/20 text-xs text-center">
          Press Enter to submit • Ctrl+M to toggle mic
        </p>
      </div>
    </div>
  );
};
