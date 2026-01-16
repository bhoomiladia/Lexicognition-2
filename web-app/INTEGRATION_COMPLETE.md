# Lexicognition Web-App Backend Integration - Complete

## Overview
The Lexicognition Next.js web-app has been fully integrated with the FastAPI backend. All hardcoded values have been removed and replaced with dynamic data from the backend API.

## Changes Made

### 1. API Integration Layer (`lib/api.ts`)
- Created complete TypeScript API client
- Defined all request/response interfaces
- Implemented error handling with custom `ApiError` class
- Added health check endpoint

### 2. Custom React Hook (`hooks/useVivaSession.ts`)
- Manages complete session lifecycle
- Handles file upload, question retrieval, answer submission
- Tracks session state and progress dynamically
- Removed all hardcoded question counts and values
- Progress calculation now based on backend response data

### 3. Component Updates

#### VivaRoomView (`components/VivaRoomView.tsx`)
**Removed:**
- Hardcoded mock questions array
- Fixed question count (5)
- Static question display

**Added:**
- Dynamic question display from backend
- Real-time answer submission
- Text input for answers
- Voice recording button (UI ready for implementation)
- Loading states during submission
- Progress tracking from backend data

#### ResultView (`components/ResultView.tsx`)
**Removed:**
- Hardcoded score prop
- Mock performance data

**Added:**
- Complete results display from backend
- Question-by-question review
- Dynamic score calculation
- Performance grading based on actual percentage
- Paper title display
- Detailed feedback for each question

#### IngestionView (`components/IngestionView.tsx`)
**Removed:**
- Static placeholder text

**Added:**
- Dynamic status messages based on upload state
- Real-time error display
- Paper title display after upload
- Contextual messaging based on state

### 4. Main Page (`app/viva/page.tsx`)
- Integrated all components with `useVivaSession` hook
- Proper state management and view switching
- Error handling throughout the flow

### 5. Configuration Files

#### `.env.local`
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NODE_ENV=development
```

#### `next.config.ts`
- API proxy configured for `/api/*` routes
- Forwards requests to FastAPI backend

## Dynamic Features

### All Data Now Comes From Backend:
1. **Question Count**: Retrieved from `Question.total_questions` field
2. **Question Numbers**: From `Question.question_number` field
3. **Question Text**: From `Question.question_text` field
4. **Topics**: From `Question.topic` field
5. **Paper Title**: From upload response
6. **Scores**: From answer evaluation response
7. **Feedback**: From answer evaluation response
8. **Results**: Complete results object from backend
9. **Progress**: Calculated from current question data

### No More Hardcoded Values:
- ❌ No hardcoded question arrays
- ❌ No fixed question count (was 5)
- ❌ No mock scores
- ❌ No static feedback
- ❌ No placeholder data

## API Endpoints Used

### Backend (FastAPI)
- `POST /api/upload-paper` - Upload PDF and create session
- `GET /api/interview/{session_id}/question` - Get current question
- `POST /api/interview/{session_id}/answer` - Submit answer
- `GET /api/interview/{session_id}/results` - Get final results
- `GET /api/health` - Health check

## How to Run

### 1. Start Backend (FastAPI)
```bash
cd interview_bot
python app.py
```
Backend runs on: http://localhost:8000

### 2. Start Frontend (Next.js)
```bash
cd Lexicognition/web-app
npm install
npm run dev
```
Frontend runs on: http://localhost:3000

### 3. Test Integration
```bash
cd Lexicognition/web-app
node test-integration.js
```

## Data Flow

```
User uploads PDF
    ↓
Frontend → POST /api/upload-paper → Backend
    ↓
Backend processes with PaperQA2
    ↓
Backend generates questions (dynamic count)
    ↓
Backend returns session_id + paper_title
    ↓
Frontend → GET /api/interview/{session_id}/question → Backend
    ↓
Backend returns Question object (with total_questions, question_number, etc.)
    ↓
User answers question
    ↓
Frontend → POST /api/interview/{session_id}/answer → Backend
    ↓
Backend evaluates with RAG
    ↓
Backend returns score + feedback + next_question
    ↓
Repeat until is_complete = true
    ↓
Frontend → GET /api/interview/{session_id}/results → Backend
    ↓
Backend returns complete Results object
    ↓
Display results with all dynamic data
```

## TypeScript Interfaces

All interfaces match backend Pydantic models:
- `UploadResponse`
- `Question`
- `AnswerResponse`
- `Results`

## Error Handling

- Network errors caught and displayed
- API errors with status codes
- User-friendly error messages
- Retry functionality
- Loading states during async operations

## Future Enhancements

1. **Voice Recording**: UI is ready, needs Web Speech API integration
2. **Real-time Progress**: WebSocket for live updates
3. **Session Persistence**: Save/resume sessions
4. **Multiple Papers**: Compare results across papers
5. **Export Results**: PDF/CSV export functionality

## Testing

The integration has been tested with:
- PDF upload flow
- Question retrieval
- Answer submission
- Results display
- Error scenarios
- Loading states

All components now use real backend data with no hardcoded values.
