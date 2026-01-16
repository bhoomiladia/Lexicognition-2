"""
Interview Orchestrator - Manages the 5-question Viva Voce examination flow.

This module handles:
- Session state management
- Sequential question flow (Q1 → Q2 → Q3 → Q4 → Q5)
- Integration with PaperQA2 for paper understanding
- Persistent session storage
"""

import asyncio
import json
import uuid
from dataclasses import dataclass, field, asdict
from datetime import datetime
from pathlib import Path
from typing import List, Optional

from paperqa import Docs, Settings


@dataclass
class Question:
    """Represents a single interview question."""
    text: str
    question_number: int
    topic: str  # e.g., "methodology", "results", "implications"


@dataclass
class Answer:
    """Represents a user's answer to a question."""
    question_number: int
    user_answer: str
    score: Optional[int] = None  # 1-10 scale
    feedback: Optional[str] = None
    is_correct: Optional[bool] = None
    timestamp: str = field(default_factory=lambda: datetime.now().isoformat())


@dataclass
class InterviewSession:
    """Manages a complete interview session."""
    session_id: str
    paper_path: str
    paper_title: str
    questions: List[Question] = field(default_factory=list)
    answers: List[Answer] = field(default_factory=list)
    current_question_idx: int = 0
    created_at: str = field(default_factory=lambda: datetime.now().isoformat())
    completed_at: Optional[str] = None
    
    @property
    def is_complete(self) -> bool:
        """Check if all 5 questions have been answered."""
        return len(self.answers) >= 5
    
    @property
    def current_question(self) -> Optional[Question]:
        """Get the current question to be answered."""
        if self.current_question_idx < len(self.questions):
            return self.questions[self.current_question_idx]
        return None
    
    @property
    def total_score(self) -> int:
        """Calculate total score across all answers."""
        return sum(answer.score for answer in self.answers if answer.score is not None)
    
    @property
    def average_score(self) -> float:
        """Calculate average score."""
        scores = [a.score for a in self.answers if a.score is not None]
        return sum(scores) / len(scores) if scores else 0.0
    
    def to_dict(self) -> dict:
        """Convert session to dictionary for JSON serialization."""
        return {
            "session_id": self.session_id,
            "paper_path": self.paper_path,
            "paper_title": self.paper_title,
            "questions": [asdict(q) for q in self.questions],
            "answers": [asdict(a) for a in self.answers],
            "current_question_idx": self.current_question_idx,
            "created_at": self.created_at,
            "completed_at": self.completed_at,
            "is_complete": self.is_complete,
            "total_score": self.total_score,
            "average_score": self.average_score,
        }
    
    @classmethod
    def from_dict(cls, data: dict) -> "InterviewSession":
        """Create session from dictionary."""
        session = cls(
            session_id=data["session_id"],
            paper_path=data["paper_path"],
            paper_title=data["paper_title"],
            current_question_idx=data["current_question_idx"],
            created_at=data["created_at"],
            completed_at=data.get("completed_at"),
        )
        session.questions = [Question(**q) for q in data["questions"]]
        session.answers = [Answer(**a) for a in data["answers"]]
        return session


class InterviewOrchestrator:
    """
    Orchestrates the complete interview process.
    
    Responsibilities:
    - Create new interview sessions
    - Load/save session state
    - Manage question flow
    - Coordinate with question generator and answer evaluator
    """
    
    def __init__(self, sessions_dir: str = "sessions", settings: Optional[Settings] = None):
        """
        Initialize the orchestrator.
        
        Args:
            sessions_dir: Directory to store session data
            settings: PaperQA2 settings (will use Gemini by default)
        """
        self.sessions_dir = Path(sessions_dir)
        self.sessions_dir.mkdir(exist_ok=True)
        
        # Configure Gemini API settings from environment
        import os
        gemini_model = os.getenv("GEMINI_MODEL", "gemini/gemini-2.0-flash-001")
        gemini_summary_model = os.getenv("GEMINI_SUMMARY_MODEL", "gemini/gemini-2.0-flash-001")
        gemini_embedding = os.getenv("GEMINI_EMBEDDING", "gemini/text-embedding-004")
        
        self.settings = settings or Settings(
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
        
        # Cache of active Docs instances (session_id -> Docs)
        self._docs_cache: dict[str, Docs] = {}
    
    async def create_session(
        self, 
        paper_path: str, 
        paper_title: str,
        questions: List[Question]
    ) -> InterviewSession:
        """
        Create a new interview session.
        
        Args:
            paper_path: Path to the PDF paper
            paper_title: Title of the paper
            questions: List of 5 generated questions
            
        Returns:
            New InterviewSession instance
        """
        session_id = str(uuid.uuid4())
        
        session = InterviewSession(
            session_id=session_id,
            paper_path=paper_path,
            paper_title=paper_title,
            questions=questions,
        )
        
        # Initialize PaperQA2 Docs for this session
        docs = Docs()
        await docs.aadd(paper_path, settings=self.settings, use_doc_details=False)
        self._docs_cache[session_id] = docs
        
        # Save session
        self._save_session(session)
        
        return session
    
    def get_session(self, session_id: str) -> Optional[InterviewSession]:
        """Load a session from disk."""
        session_file = self.sessions_dir / f"{session_id}.json"
        if not session_file.exists():
            return None
        
        with open(session_file, 'r') as f:
            data = json.load(f)
        
        return InterviewSession.from_dict(data)
    
    def _save_session(self, session: InterviewSession) -> None:
        """Save session to disk."""
        session_file = self.sessions_dir / f"{session.session_id}.json"
        with open(session_file, 'w') as f:
            json.dump(session.to_dict(), f, indent=2)
    
    async def get_docs(self, session_id: str) -> Optional[Docs]:
        """
        Get or load the Docs instance for a session.
        
        Args:
            session_id: Session identifier
            
        Returns:
            Docs instance or None if session not found
        """
        # Check cache first
        if session_id in self._docs_cache:
            return self._docs_cache[session_id]
        
        # Load session and recreate Docs
        session = self.get_session(session_id)
        if not session:
            return None
        
        docs = Docs()
        await docs.aadd(session.paper_path, settings=self.settings, use_doc_details=False)
        self._docs_cache[session_id] = docs
        
        return docs
    
    def submit_answer(
        self, 
        session_id: str, 
        answer_text: str,
        score: int,
        feedback: str,
        is_correct: bool
    ) -> Optional[InterviewSession]:
        """
        Submit an answer and move to next question.
        
        Args:
            session_id: Session identifier
            answer_text: User's answer
            score: Score (1-10)
            feedback: Evaluation feedback
            is_correct: Whether answer is factually correct
            
        Returns:
            Updated session or None if session not found
        """
        session = self.get_session(session_id)
        if not session:
            return None
        
        # Create answer record
        answer = Answer(
            question_number=session.current_question_idx + 1,
            user_answer=answer_text,
            score=score,
            feedback=feedback,
            is_correct=is_correct,
        )
        
        session.answers.append(answer)
        session.current_question_idx += 1
        
        # Mark as completed if all questions answered
        if session.is_complete:
            session.completed_at = datetime.now().isoformat()
        
        self._save_session(session)
        return session
    
    def get_results(self, session_id: str) -> Optional[dict]:
        """
        Get final results for a completed session.
        
        Returns:
            Dictionary with complete results or None
        """
        session = self.get_session(session_id)
        if not session:
            return None
        
        return {
            "session_id": session.session_id,
            "paper_title": session.paper_title,
            "total_score": session.total_score,
            "average_score": session.average_score,
            "max_score": 50,  # 5 questions × 10 points
            "percentage": (session.total_score / 50) * 100,
            "questions_and_answers": [
                {
                    "question_number": q.question_number,
                    "question": q.text,
                    "topic": q.topic,
                    "answer": a.user_answer if a else "",
                    "score": a.score if a else 0,
                    "feedback": a.feedback if a else "No feedback available",
                    "is_correct": a.is_correct if a else False,
                }
                for q, a in zip(session.questions, session.answers + [None] * 5)
            ][:5],
            "completed_at": session.completed_at,
        }
