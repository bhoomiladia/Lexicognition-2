/**
 * API Integration for Viva Voce Interview Bot Backend
 * Connects Next.js frontend to FastAPI backend
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const REQUEST_TIMEOUT = 60000; // 1 minute for long operations

// Helper function to get the correct API URL
function getApiUrl(endpoint: string): string {
  return `${API_BASE_URL}${endpoint}`;
}

// Helper function to make fetch requests with timeout
async function fetchWithTimeout(url: string, options: RequestInit, timeout: number = REQUEST_TIMEOUT): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

export interface UploadResponse {
  session_id: string;
  paper_title: string;
  message: string;
}

export interface Question {
  session_id: string;
  question_number: number;
  total_questions: number;
  question_text: string;
  topic: string;
  is_last_question: boolean;
}

export interface AnswerResponse {
  session_id: string;
  question_number: number;
  score: number;
  feedback: string;
  is_correct: boolean;
  is_complete: boolean;
  next_question?: Question;
}

export interface Results {
  session_id: string;
  paper_title: string;
  total_score: number;
  average_score: number;
  max_score: number;
  percentage: number;
  questions_and_answers: Array<{
    question_number: number;
    question: string;
    topic: string;
    answer: string;
    score: number;
    feedback: string;
    is_correct: boolean;
  }>;
  completed_at?: string;
}

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Upload a PDF file and start a new examination session
 */
export async function uploadPaper(file: File): Promise<UploadResponse> {
  // Client-side validation
  if (!file) {
    throw new ApiError(400, 'No file provided');
  }
  
  if (file.size === 0) {
    throw new ApiError(400, 'File is empty');
  }
  
  const maxSize = 50 * 1024 * 1024; // 50MB
  if (file.size > maxSize) {
    throw new ApiError(400, `File too large. Maximum size is 50MB`);
  }
  
  const fileName = file.name.toLowerCase();
  if (!fileName.endsWith('.pdf') && !fileName.endsWith('.txt')) {
    throw new ApiError(400, 'Only PDF files are supported');
  }

  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await fetchWithTimeout(getApiUrl('/api/upload-paper'), {
      method: 'POST',
      body: formData,
    }, 90000); // 90 seconds for upload

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Upload failed' }));
      throw new ApiError(response.status, error.detail || 'Upload failed');
    }

    const data = await response.json();
    
    // Validate response
    if (!data.session_id) {
      throw new ApiError(500, 'Invalid response from server');
    }
    
    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError(408, 'Request timed out. Please try again.');
    }
    throw new ApiError(500, 'Network error. Please check your connection.');
  }
}

/**
 * Get the current question for a session
 */
export async function getCurrentQuestion(sessionId: string): Promise<Question> {
  if (!sessionId || sessionId.length < 10) {
    throw new ApiError(400, 'Invalid session ID');
  }

  try {
    const response = await fetchWithTimeout(getApiUrl(`/api/interview/${sessionId}/question`), {
      method: 'GET',
    }, 15000); // 15 seconds

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Failed to get question' }));
      throw new ApiError(response.status, error.detail || 'Failed to get question');
    }

    const data = await response.json();
    
    // Validate response
    if (!data.question_text) {
      throw new ApiError(500, 'Invalid question data received');
    }
    
    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError(408, 'Request timed out. Please try again.');
    }
    throw new ApiError(500, 'Network error. Please check your connection.');
  }
}

/**
 * Submit an answer for the current question
 */
export async function submitAnswer(sessionId: string, answer: string): Promise<AnswerResponse> {
  if (!sessionId || sessionId.length < 10) {
    throw new ApiError(400, 'Invalid session ID');
  }

  // Sanitize answer
  const sanitizedAnswer = (answer || '').slice(0, 10000);

  try {
    const response = await fetchWithTimeout(getApiUrl(`/api/interview/${sessionId}/answer`), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ answer: sanitizedAnswer }),
    }, 30000); // 30 seconds for evaluation

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Failed to submit answer' }));
      throw new ApiError(response.status, error.detail || 'Failed to submit answer');
    }

    const data = await response.json();
    
    // Validate and sanitize response
    if (typeof data.score !== 'number') {
      data.score = 0;
    }
    data.score = Math.max(0, Math.min(10, data.score));
    
    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError(408, 'Request timed out. Please try again.');
    }
    throw new ApiError(500, 'Network error. Please check your connection.');
  }
}

/**
 * Get the final results for a completed session
 */
export async function getResults(sessionId: string): Promise<Results> {
  if (!sessionId || sessionId.length < 10) {
    throw new ApiError(400, 'Invalid session ID');
  }

  try {
    const response = await fetchWithTimeout(getApiUrl(`/api/interview/${sessionId}/results`), {
      method: 'GET',
    }, 15000); // 15 seconds

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Failed to get results' }));
      throw new ApiError(response.status, error.detail || 'Failed to get results');
    }

    const data = await response.json();
    
    // Validate response
    if (typeof data.total_score !== 'number') {
      data.total_score = 0;
    }
    if (typeof data.percentage !== 'number') {
      data.percentage = 0;
    }
    
    // Ensure percentage is valid
    data.percentage = Math.max(0, Math.min(100, data.percentage));
    
    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError(408, 'Request timed out. Please try again.');
    }
    throw new ApiError(500, 'Network error. Please check your connection.');
  }
}

/**
 * Check if the backend is healthy
 */
export async function healthCheck(): Promise<{ status: string; message: string }> {
  try {
    const response = await fetchWithTimeout(getApiUrl('/api/health'), {
      method: 'GET',
    }, 5000); // 5 seconds
    
    if (!response.ok) {
      throw new Error('Health check failed');
    }

    return response.json();
  } catch (error) {
    throw new ApiError(500, 'Backend is not available');
  }
}

export { ApiError };