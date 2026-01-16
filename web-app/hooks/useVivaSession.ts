/**
 * Custom hook for managing Viva examination session state
 */

import { useState, useCallback } from 'react';
import { 
  uploadPaper, 
  getCurrentQuestion, 
  submitAnswer, 
  getResults,
  UploadResponse,
  Question,
  AnswerResponse,
  Results,
  ApiError
} from '@/lib/api';

export type SessionStatus = 'idle' | 'uploading' | 'processing' | 'ready' | 'in_progress' | 'completed' | 'error';

export interface VivaSessionState {
  status: SessionStatus;
  sessionId: string | null;
  paperTitle: string | null;
  currentQuestion: Question | null;
  questionHistory: Array<{
    question: Question;
    answer: string;
    response: AnswerResponse;
  }>;
  results: Results | null;
  error: string | null;
}

// File validation constants
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const ALLOWED_EXTENSIONS = ['.pdf', '.txt'];

export function useVivaSession() {
  const [state, setState] = useState<VivaSessionState>({
    status: 'idle',
    sessionId: null,
    paperTitle: null,
    currentQuestion: null,
    questionHistory: [],
    results: null,
    error: null,
  });

  const setError = useCallback((error: string) => {
    setState(prev => ({ ...prev, status: 'error', error }));
  }, []);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, status: 'idle', error: null }));
  }, []);

  const validateFile = useCallback((file: File): string | null => {
    // Check if file exists
    if (!file) {
      return 'No file selected';
    }

    // Check file name
    if (!file.name || file.name.trim() === '') {
      return 'Invalid file name';
    }

    // Check file extension
    const fileName = file.name.toLowerCase();
    const hasValidExtension = ALLOWED_EXTENSIONS.some(ext => fileName.endsWith(ext));
    if (!hasValidExtension) {
      return 'Only PDF files are supported';
    }

    // Check file size
    if (file.size === 0) {
      return 'File is empty';
    }

    if (file.size > MAX_FILE_SIZE) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
      return `File too large (${sizeMB}MB). Maximum size is 50MB`;
    }

    return null; // No error
  }, []);

  const uploadFile = useCallback(async (file: File) => {
    // Validate file before upload
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      throw new Error(validationError);
    }

    try {
      setState(prev => ({ ...prev, status: 'uploading', error: null }));
      
      const uploadResponse: UploadResponse = await uploadPaper(file);
      
      // Validate response
      if (!uploadResponse.session_id) {
        throw new Error('Invalid response from server: missing session ID');
      }
      
      setState(prev => ({ 
        ...prev, 
        status: 'processing',
        sessionId: uploadResponse.session_id,
        paperTitle: uploadResponse.paper_title || file.name
      }));

      // Get the first question with retry
      let firstQuestion: Question | null = null;
      let retries = 2;
      
      while (retries > 0 && !firstQuestion) {
        try {
          firstQuestion = await getCurrentQuestion(uploadResponse.session_id);
        } catch (e) {
          retries--;
          if (retries === 0) throw e;
          await new Promise(resolve => setTimeout(resolve, 300));
        }
      }
      
      if (!firstQuestion) {
        throw new Error('Failed to load first question');
      }
      
      setState(prev => ({
        ...prev,
        status: 'ready',
        currentQuestion: firstQuestion
      }));

      return uploadResponse;
    } catch (error) {
      const message = error instanceof ApiError 
        ? error.message 
        : error instanceof Error
          ? error.message
          : 'Failed to upload file. Please try again.';
      setError(message);
      throw error;
    }
  }, [setError, validateFile]);

  const startViva = useCallback(() => {
    if (state.currentQuestion && state.sessionId) {
      setState(prev => ({ ...prev, status: 'in_progress', error: null }));
    } else {
      setError('Cannot start viva: no question loaded');
    }
  }, [state.currentQuestion, state.sessionId, setError]);

  const submitCurrentAnswer = useCallback(async (answer: string) => {
    if (!state.sessionId) {
      throw new Error('No active session');
    }
    
    if (!state.currentQuestion) {
      throw new Error('No current question');
    }

    // Sanitize answer - trim whitespace, limit length
    const sanitizedAnswer = (answer || '').trim().slice(0, 10000);

    try {
      const response = await submitAnswer(state.sessionId, sanitizedAnswer);
      
      // Validate response
      if (typeof response.score !== 'number') {
        console.warn('Invalid score in response, defaulting to 0');
        response.score = 0;
      }
      
      // Ensure score is in valid range
      response.score = Math.max(0, Math.min(10, response.score));
      
      // Add to history
      const historyEntry = {
        question: state.currentQuestion,
        answer: sanitizedAnswer,
        response
      };

      setState(prev => ({
        ...prev,
        questionHistory: [...prev.questionHistory, historyEntry]
      }));

      // Check if examination is complete
      if (response.is_complete || (response.question_number >= (state.currentQuestion?.total_questions || 5))) {
        // Get final results with retry
        let results: Results | null = null;
        let retries = 2;
        
        while (retries > 0 && !results) {
          try {
            results = await getResults(state.sessionId!);
          } catch (e) {
            retries--;
            if (retries === 0) throw e;
            await new Promise(resolve => setTimeout(resolve, 300));
          }
        }
        
        setState(prev => ({
          ...prev,
          status: 'completed',
          results,
          currentQuestion: null
        }));
      } else if (response.next_question) {
        // Move to next question
        setState(prev => ({
          ...prev,
          currentQuestion: response.next_question || null
        }));
      } else {
        // Fetch next question manually with retry
        let nextQuestion: Question | null = null;
        let retries = 2;
        
        while (retries > 0 && !nextQuestion) {
          try {
            nextQuestion = await getCurrentQuestion(state.sessionId!);
          } catch (e) {
            retries--;
            if (retries === 0) throw e;
            await new Promise(resolve => setTimeout(resolve, 300));
          }
        }
        
        setState(prev => ({
          ...prev,
          currentQuestion: nextQuestion
        }));
      }

      return response;
    } catch (error) {
      const message = error instanceof ApiError 
        ? error.message 
        : error instanceof Error
          ? error.message
          : 'Failed to submit answer. Please try again.';
      setError(message);
      throw error;
    }
  }, [state.sessionId, state.currentQuestion, setError]);

  const resetSession = useCallback(() => {
    setState({
      status: 'idle',
      sessionId: null,
      paperTitle: null,
      currentQuestion: null,
      questionHistory: [],
      results: null,
      error: null,
    });
  }, []);

  const getProgress = useCallback(() => {
    const totalQuestions = state.currentQuestion?.total_questions || 5;
    const completedQuestions = state.questionHistory.length;
    const currentQuestionNumber = state.currentQuestion?.question_number || (completedQuestions + 1);
    
    return {
      current: Math.min(currentQuestionNumber, totalQuestions),
      total: totalQuestions,
      percentage: Math.round((completedQuestions / totalQuestions) * 100)
    };
  }, [state.questionHistory.length, state.currentQuestion]);

  return {
    state,
    uploadFile,
    startViva,
    submitCurrentAnswer,
    resetSession,
    getProgress,
    setError,
    clearError,
  };
}