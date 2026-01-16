# Lexicognition Backend - FastAPI Server

FastAPI backend for the AI-powered research paper examination system.

## Features

- **PDF Processing**: Upload and process research papers using PaperQA2
- **Dynamic Question Generation**: AI-generated questions based on paper content
- **RAG-based Evaluation**: Retrieval-augmented generation for answer evaluation
- **Multi-Model Support**: OpenAI, Groq, Anthropic, and Gemini APIs
- **Session Management**: Track examination sessions and results
- **Offline Fallbacks**: Graceful degradation when APIs are unavailable

## Quick Start

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Configure Environment
```bash
# Copy example environment file
cp .env.example .env

# Edit .env with your API keys
# Add at least one API key (OpenAI, Groq, Anthropic, or Gemini)
```

### 3. Run Server
```bash
python app.py
```

Server will start on: http://localhost:8000

## API Endpoints

### Health Check
```
GET /api/health
```

### Upload Paper
```
POST /api/upload-paper
Content-Type: multipart/form-data
Body: file (PDF)

Response: {
  "session_id": "uuid",
  "paper_title": "string",
  "message": "string"
}
```

### Get Question
```
GET /api/interview/{session_id}/question

Response: {
  "session_id": "uuid",
  "question_number": 1,
  "total_questions": 5,
  "question_text": "string",
  "topic": "string",
  "is_last_question": false
}
```

### Submit Answer
```
POST /api/interview/{session_id}/answer
Content-Type: application/json
Body: {
  "answer": "string"
}

Response: {
  "session_id": "uuid",
  "question_number": 1,
  "score": 8,
  "feedback": "string",
  "is_correct": true,
  "is_complete": false,
  "next_question": {...}
}
```

### Get Results
```
GET /api/interview/{session_id}/results

Response: {
  "session_id": "uuid",
  "paper_title": "string",
  "total_score": 40,
  "average_score": 8.0,
  "max_score": 50,
  "percentage": 80.0,
  "questions_and_answers": [...]
}
```

## Environment Variables

```env
# API Keys (at least one required)
OPENAI_API_KEY=your_key_here
GROQ_API_KEY=your_key_here
ANTHROPIC_API_KEY=your_key_here
GEMINI_API_KEY=your_key_here

# Model Configuration (optional, auto-selected)
OPENAI_MODEL=gpt-4o-mini
GROQ_MODEL=groq/llama-3.3-70b-versatile
ANTHROPIC_MODEL=claude-3-5-haiku-20241022
GEMINI_MODEL=gemini/gemini-2.0-flash-001
```

## Project Structure

```
backend/
├── app.py                     # FastAPI application
├── question_generator.py      # Question generation logic
├── answer_evaluator.py        # Answer evaluation logic
├── interview_orchestrator.py  # Session management
├── model_config.py           # Multi-model configuration
├── offline_*.py              # Offline fallback systems
├── requirements.txt          # Python dependencies
├── .env.example             # Environment template
├── uploads/                 # Uploaded PDFs
└── sessions/                # Session data
```

## Architecture

The backend uses a multi-tier RAG architecture:

1. **Document Ingestion**: PaperQA2 processes PDFs and creates vector embeddings
2. **Question Generation**: AI generates contextual questions based on paper content
3. **Answer Evaluation**: RAG retrieves relevant context and evaluates answers
4. **Session Management**: Tracks progress and stores results

## Development

### Running Tests
```bash
python -m pytest
```

### Offline Mode
The system includes offline fallbacks for development without API keys.

## CORS Configuration

CORS is enabled for all origins in development. For production, update:
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://your-frontend-domain.com"],
    ...
)
```

## Port Configuration

Default port is 8000. If busy, the server automatically tries ports 8001-8003.
