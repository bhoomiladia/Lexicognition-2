'use client';

import React, { useRef, useState, useEffect } from 'react';
import { IngestionView } from '@/components/IngestionView';
import { VivaRoomView } from '@/components/VivaRoomView';
import { ResultView } from '@/components/ResultView';
import { useVivaSession } from '@/hooks/useVivaSession';

export default function LexiProbeWeb() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [lastFeedback, setLastFeedback] = useState<{ score: number; feedback: string; is_correct: boolean } | null>(null);
  const {
    state,
    uploadFile,
    startViva,
    submitCurrentAnswer,
    resetSession,
    getProgress,
    setError,
    clearError
  } = useVivaSession();

  // Clear feedback when question changes
  useEffect(() => {
    const timer = setTimeout(() => setLastFeedback(null), 6000);
    return () => clearTimeout(timer);
  }, [state.currentQuestion?.question_number]);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      try {
        await uploadFile(selectedFile);
      } catch (error) {
        console.error('Upload failed:', error);
        // Error is already handled by the hook
      }
    }
  };

  const handlePickFile = () => {
    fileInputRef.current?.click();
  };

  const handleStartViva = () => {
    clearError();
    startViva();
  };

  const handleSubmitAnswer = async (answer: string) => {
    try {
      const response = await submitCurrentAnswer(answer);
      // Store feedback to show in UI
      setLastFeedback({
        score: response.score,
        feedback: response.feedback,
        is_correct: response.is_correct
      });
    } catch (error) {
      console.error('Failed to submit answer:', error);
      // Error is already handled by the hook
    }
  };

  const handleRestart = () => {
    resetSession();
  };

  const progress = getProgress();

  // Determine current view based on state
  const getCurrentView = () => {
    if (state.status === 'completed' && state.results) {
      return 'result';
    } else if (state.status === 'in_progress' && state.currentQuestion) {
      return 'viva';
    } else {
      return 'upload';
    }
  };

  const currentView = getCurrentView();

  return (
    <div className="h-screen w-full bg-[#F2E3C3] font-serif flex flex-col">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
        accept=".pdf,.txt" 
      />

      {currentView === 'upload' && (
        <div className="flex-1 flex flex-col items-center justify-center px-12">
          <IngestionView 
            file={null} // We'll pass the file info through state
            status={state.status}
            paperTitle={state.paperTitle}
            onPickFile={handlePickFile} 
            onEnterViva={handleStartViva}
            error={state.error}
            onClearError={clearError}
          />
        </div>
      )}

      {currentView === 'viva' && state.currentQuestion && (
        <VivaRoomView 
          fileName={state.paperTitle || "Document"} 
          currentQuestion={state.currentQuestion}
          questionNumber={progress.current}
          totalQuestions={progress.total}
          onSubmitAnswer={handleSubmitAnswer}
          isSubmitting={state.status === 'uploading' || state.status === 'processing'}
          lastFeedback={lastFeedback}
        />
      )}

      {currentView === 'result' && state.results && (
        <ResultView 
          results={state.results}
          onRestart={handleRestart} 
        />
      )}
    </div>
  );
}