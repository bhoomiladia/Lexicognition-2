"""
FastAPI Backend for Viva Voce Interview Bot.

Provides REST API endpoints for:
- PDF upload and paper ingestion
- Interview session management
- Question retrieval
- Answer submission and evaluation
- Results retrieval
"""

import os
import shutil
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# Load environment variables from .env file
load_dotenv()

from paperqa import Settings
from interview_orchestrator import InterviewOrchestrator, Question
from question_generator import QuestionGenerator
from answer_evaluator import AnswerEvaluator


# Initialize FastAPI app
app = FastAPI(
    title="Viva Voce Interview Bot",
    description="AI-powered research paper examination system for Lexicognition 2026",
    version="1.0.0"
)

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create directories
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

# Initialize components with automatic model selection
from model_config import get_model_settings, get_rate_limit_info

# Get settings based on available API keys
try:
    settings = get_model_settings()
    rate_info = get_rate_limit_info()
    print(f"Initialized with {rate_info['provider']} - {rate_info['recommendation']}")
    if rate_info.get('rate_limits'):
        print(f"Rate limits: {rate_info['rate_limits']}")
except ValueError as e:
    print(f"Configuration error: {e}")
    # Fallback to original Gemini configuration
    gemini_model = os.getenv("GEMINI_MODEL", "gemini/gemini-2.0-flash-001")
    gemini_summary_model = os.getenv("GEMINI_SUMMARY_MODEL", "gemini/gemini-2.0-flash-001")
    gemini_embedding = os.getenv("GEMINI_EMBEDDING", "gemini/text-embedding-004")
    
    settings = Settings(
        llm=gemini_model,
        summary_llm=gemini_summary_model,
        embedding=gemini_embedding,
        agent={"agent_llm": gemini_summary_model},
        parsing={
            "use_doc_details": False, 
            "defer_embedding": True,
            "multimodal": False,
        },
    )

orchestrator = InterviewOrchestrator(settings=settings)
question_generator = QuestionGenerator(settings=settings)
answer_evaluator = AnswerEvaluator(settings=settings)


# Pydantic models for request/response
class UploadResponse(BaseModel):
    session_id: str
    paper_title: str
    message: str


class QuestionResponse(BaseModel):
    session_id: str
    question_number: int
    total_questions: int
    question_text: str
    topic: str
    is_last_question: bool


class AnswerRequest(BaseModel):
    answer: str


class AnswerResponse(BaseModel):
    session_id: str
    question_number: int
    score: int
    feedback: str
    is_correct: bool
    is_complete: bool
    next_question: Optional[QuestionResponse] = None


class ResultsResponse(BaseModel):
    session_id: str
    paper_title: str
    total_score: int
    average_score: float
    max_score: int
    percentage: float
    questions_and_answers: list
    completed_at: Optional[str]


@app.get("/")
async def root():
    """Root endpoint - API information."""
    return {
        "name": "Lexicognition Viva Voce API",
        "version": "1.0.0",
        "status": "running",
        "frontend": "http://localhost:3000/viva",
        "docs": "/docs"
    }


@app.get("/api/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "gemini_configured": bool(os.getenv("GEMINI_API_KEY")),
        "version": "1.0.0"
    }


@app.post("/api/upload-paper", response_model=UploadResponse)
async def upload_paper(file: UploadFile = File(...)):
    """
    Upload a research paper PDF and initialize interview session.
    
    This endpoint:
    1. Saves the uploaded PDF
    2. Ingests it into PaperQA2
    3. Generates 5 examination questions
    4. Creates a new interview session
    
    Returns:
        Session ID and paper title
    """
    try:
        # Validate file exists
        if not file or not file.filename:
            raise HTTPException(status_code=400, detail="No file provided")
        
        # Validate file type (allow .txt for testing)
        filename_lower = file.filename.lower()
        if not (filename_lower.endswith('.pdf') or filename_lower.endswith('.txt')):
            raise HTTPException(status_code=400, detail="Only PDF files are supported (or .txt for testing)")
        
        # Validate file size (max 50MB)
        file_content = await file.read()
        file_size = len(file_content)
        max_size = 50 * 1024 * 1024  # 50MB
        
        if file_size == 0:
            raise HTTPException(status_code=400, detail="File is empty")
        
        if file_size > max_size:
            raise HTTPException(status_code=400, detail=f"File too large. Maximum size is 50MB, got {file_size / (1024*1024):.1f}MB")
        
        # Save uploaded file
        file_path = UPLOAD_DIR / file.filename
        with open(file_path, "wb") as buffer:
            buffer.write(file_content)
        
        # Validate PDF is readable (basic check)
        if filename_lower.endswith('.pdf'):
            try:
                # Check if file starts with PDF magic bytes
                if not file_content[:4] == b'%PDF':
                    raise HTTPException(status_code=400, detail="Invalid PDF file format")
            except Exception:
                pass  # Continue anyway, let PaperQA handle it
        
        # Extract paper title from filename (simple approach)
        paper_title = file.filename.replace('.pdf', '').replace('.txt', '').replace('_', ' ').replace('-', ' ').title()
        
        # Limit title length
        if len(paper_title) > 200:
            paper_title = paper_title[:200] + "..."
        
        # Initialize PaperQA2 Docs and load the paper (minimal processing)
        from paperqa import Docs
        docs = Docs()
        
        # Add document with minimal LLM usage - skip summarization
        await docs.aadd(
            str(file_path), 
            settings=settings, 
            use_doc_details=False,
            chunk_chars=2000,  # Larger chunks = fewer LLM calls
            overlap=100        # Minimal overlap
        )
        
        # Generate 5 questions (with offline fallback)
        questions = await question_generator.generate_questions(docs, paper_title, str(file_path))
        
        if not questions or len(questions) == 0:
            raise HTTPException(status_code=500, detail="Failed to generate questions from the paper")
        
        # Create interview session
        session = await orchestrator.create_session(
            paper_path=str(file_path),
            paper_title=paper_title,
            questions=questions
        )
        
        return UploadResponse(
            session_id=session.session_id,
            paper_title=paper_title,
            message=f"Successfully loaded paper. {len(questions)} questions generated."
        )
        
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        error_details = traceback.format_exc()
        print(f"Upload error: {error_details}")
        raise HTTPException(status_code=500, detail=f"Error processing paper: {str(e)}")


@app.get("/api/interview/{session_id}/question", response_model=QuestionResponse)
async def get_current_question(session_id: str):
    """
    Get the current question for an interview session.
    
    Args:
        session_id: Interview session identifier
        
    Returns:
        Current question details
    """
    session = orchestrator.get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    current_q = session.current_question
    if not current_q:
        raise HTTPException(status_code=400, detail="No more questions available")
    
    return QuestionResponse(
        session_id=session_id,
        question_number=current_q.question_number,
        total_questions=5,
        question_text=current_q.text,
        topic=current_q.topic,
        is_last_question=(current_q.question_number == 5)
    )


@app.post("/api/interview/{session_id}/answer", response_model=AnswerResponse)
async def submit_answer(session_id: str, answer_request: AnswerRequest):
    """
    Submit an answer to the current question.
    
    This endpoint:
    1. Retrieves the current question
    2. Evaluates the user's answer using RAG-based fact-checking
    3. Assigns a score (0-10)
    4. Moves to the next question
    
    Args:
        session_id: Interview session identifier
        answer_request: User's answer
        
    Returns:
        Evaluation results and next question (if available)
    """
    # Validate session_id
    if not session_id or len(session_id) < 10:
        raise HTTPException(status_code=400, detail="Invalid session ID")
    
    session = orchestrator.get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    # Check if session is already complete
    if session.is_complete:
        raise HTTPException(status_code=400, detail="This examination has already been completed")
    
    current_q = session.current_question
    if not current_q:
        raise HTTPException(status_code=400, detail="No question to answer")
    
    # Validate answer
    answer_text = answer_request.answer if answer_request.answer else ""
    
    # Limit answer length to prevent abuse
    max_answer_length = 10000  # 10k characters max
    if len(answer_text) > max_answer_length:
        answer_text = answer_text[:max_answer_length]
    
    # Get Docs instance for this session
    docs = await orchestrator.get_docs(session_id)
    if not docs:
        raise HTTPException(status_code=500, detail="Failed to load paper data")
    
    # Evaluate the answer
    score, feedback, is_correct = await answer_evaluator.evaluate_answer(
        question=current_q.text,
        user_answer=answer_text,
        docs=docs,
        question_obj=current_q
    )
    
    # Ensure score is within valid range
    score = max(0, min(10, score))
    
    # Submit answer and move to next question
    updated_session = orchestrator.submit_answer(
        session_id=session_id,
        answer_text=answer_text,
        score=score,
        feedback=feedback,
        is_correct=is_correct
    )
    
    # Prepare response
    response = AnswerResponse(
        session_id=session_id,
        question_number=current_q.question_number,
        score=score,
        feedback=feedback,
        is_correct=is_correct,
        is_complete=updated_session.is_complete
    )
    
    # Add next question if available
    if not updated_session.is_complete:
        next_q = updated_session.current_question
        if next_q:
            response.next_question = QuestionResponse(
                session_id=session_id,
                question_number=next_q.question_number,
                total_questions=5,
                question_text=next_q.text,
                topic=next_q.topic,
                is_last_question=(next_q.question_number == 5)
            )
    
    return response


@app.get("/api/interview/{session_id}/results", response_model=ResultsResponse)
async def get_results(session_id: str):
    """
    Get final results for a completed interview.
    
    Args:
        session_id: Interview session identifier
        
    Returns:
        Complete results including all questions, answers, and scores
    """
    results = orchestrator.get_results(session_id)
    if not results:
        raise HTTPException(status_code=404, detail="Session not found")
    
    return ResultsResponse(**results)


if __name__ == "__main__":
    import uvicorn
    
    # Check for API keys
    rate_info = get_rate_limit_info()
    if 'error' in rate_info:
        print("WARNING: No API key configured!")
        print("Please set one of: OPENAI_API_KEY, GROQ_API_KEY, ANTHROPIC_API_KEY, or GEMINI_API_KEY")
    else:
        print(f"Using {rate_info['provider']} - {rate_info['recommendation']}")
    
    # Try different ports if 8000 is busy
    for port in [8000, 8001, 8002, 8003]:
        try:
            print(f"Trying to start server on port {port}...")
            uvicorn.run(app, host="127.0.0.1", port=port)
            break
        except OSError as e:
            if "address already in use" in str(e).lower() or "10048" in str(e):
                print(f"Port {port} is busy, trying next port...")
                continue
            else:
                raise e
