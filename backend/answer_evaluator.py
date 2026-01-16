"""
Answer Evaluator - Grades user answers and performs fact-checking.

This module evaluates user answers on a 1-10 scale and verifies factual
correctness by comparing against paper content using RAG.

Evaluation criteria:
- Factual correctness (compared to paper)
- Completeness of answer
- Depth of understanding
- Clarity of explanation
"""

import asyncio
from typing import Tuple

from paperqa import Docs, Settings
from lmi import LiteLLMModel
from interview_orchestrator import Question


EVALUATION_PROMPT = """You are an expert examiner grading a PhD viva voce examination answer.

QUESTION: {question}

USER'S ANSWER:
{user_answer}

GROUND TRUTH FROM PAPER:
{paper_context}

IMPORTANT SCORING RULES:
- If the answer is empty, just punctuation, or nonsensical (like "asdf", "...", "test"), give score 0
- If the answer is completely off-topic or irrelevant, give score 1-2
- If the answer shows no understanding of the question, give score 1-3

Your task is to evaluate the answer on three dimensions:

1. FACTUAL CORRECTNESS: Is the answer factually correct based on the paper?
   - Check if any claims contradict the paper
   - Verify key facts mentioned

2. COMPLETENESS: Does the answer address all aspects of the question?
   - Partial answers get lower scores
   - Complete, comprehensive answers get higher scores

3. DEPTH: Does the answer show deep understanding?
   - Surface-level answers: 4-6
   - Good understanding: 7-8
   - Excellent, insightful answers: 9-10

SCORING SCALE:
- 0: No answer, skipped, or completely nonsensical
- 1-3: Incorrect or completely irrelevant
- 4-5: Partially correct but missing key points or contains errors
- 6-7: Correct but incomplete or lacks depth
- 8-9: Correct, complete, and shows good understanding
- 10: Exceptional answer with deep insights

Provide your evaluation in this JSON format:
{{
  "is_correct": true/false,
  "score": 0-10,
  "feedback": "Brief explanation of the score (2-3 sentences)",
  "key_issues": ["list any factual errors or missing points"]
}}

Be strict but fair. If the user gives a completely wrong answer (e.g., says "CNNs" when the paper uses "Transformers"), mark it as incorrect with a low score.
If the answer is gibberish, off-topic, or shows no effort, give score 0-2.
"""


class AnswerEvaluator:
    """Evaluates user answers using RAG-based fact-checking."""
    
    def __init__(self, settings: Settings):
        """
        Initialize the answer evaluator.
        
        Args:
            settings: PaperQA2 settings with Gemini configuration
        """
        self.settings = settings
        self.llm = LiteLLMModel(name=settings.llm)
    
    async def evaluate_answer(
        self,
        question: str,
        user_answer: str,
        docs: Docs,
        question_obj: Question = None
    ) -> Tuple[int, str, bool]:
        """
        Evaluate a user's answer.
        
        Args:
            question: The question that was asked
            user_answer: User's answer text
            docs: PaperQA2 Docs instance with paper loaded
            question_obj: Question object (for offline fallback)
            
        Returns:
            Tuple of (score, feedback, is_correct)
            - score: 1-10 integer score
            - feedback: String explanation of the score
            - is_correct: Boolean indicating factual correctness
        """
        # Handle empty, skipped, or "I don't know" answers
        if not user_answer or not user_answer.strip():
            return 0, "No answer was provided.", False
        
        # Clean the answer
        cleaned_answer = user_answer.strip()
        
        # Check for skip/don't know responses
        skip_phrases = [
            "i don't know", "i dont know", "idk", "skip", "pass", 
            "no answer", "not sure", "i'm not sure", "im not sure",
            "no idea", "don't know", "dont know", "dunno", "no clue",
            "i have no idea", "beats me", "not a clue", "cannot answer",
            "can't answer", "unable to answer", "n/a", "na", "none"
        ]
        answer_lower = cleaned_answer.lower()
        
        # Exact match for skip phrases
        if answer_lower in skip_phrases:
            return 0, "Question was skipped or no substantive answer was provided.", False
        
        # Check if answer starts with skip phrase
        for phrase in skip_phrases:
            if answer_lower.startswith(phrase):
                return 0, "Question was skipped or no substantive answer was provided.", False
        
        # Check for gibberish/nonsense answers
        # Only letters, very short, or repeated characters
        import re
        
        # Remove all non-alphanumeric characters to check content
        alphanumeric_only = re.sub(r'[^a-zA-Z0-9\s]', '', cleaned_answer)
        
        if len(alphanumeric_only.strip()) < 3:
            return 0, "Answer contains no meaningful content.", False
        
        # Check for repeated characters (like "aaaa" or "asdfasdf")
        if len(set(alphanumeric_only.lower().replace(' ', ''))) < 3 and len(alphanumeric_only) > 3:
            return 0, "Answer appears to be gibberish or random characters.", False
        
        # Check for very short answers (less than 2 words)
        words = cleaned_answer.split()
        if len(words) < 2:
            return 1, "Answer is too brief to evaluate. Please provide a more detailed response.", False
        
        # Check for answers that are just the question repeated
        question_words = set(question.lower().split())
        answer_words = set(answer_lower.split())
        if len(answer_words) > 0 and len(answer_words - question_words) < 2:
            return 1, "Answer appears to just repeat the question without providing new information.", False
        
        try:
            # Step 1: Get relevant context from the paper using RAG
            paper_context = await self._get_relevant_context(question, docs)
            
            # Step 2: Use LLM to evaluate the answer
            score, feedback, is_correct = await self._evaluate_with_llm(
                question=question,
                user_answer=user_answer,
                paper_context=paper_context
            )
            
            return score, feedback, is_correct
            
        except Exception as e:
            print(f"Error in answer evaluation: {e}")
            
            # Try offline evaluation if we have the question object
            if question_obj:
                try:
                    from offline_answer_evaluator import OfflineAnswerEvaluator
                    offline_eval = OfflineAnswerEvaluator()
                    print("Falling back to offline answer evaluation...")
                    return offline_eval.evaluate_answer_offline(question, user_answer, question_obj)
                except Exception as offline_error:
                    print(f"Offline evaluation also failed: {offline_error}")
            
            # Final fallback: neutral evaluation
            return 5, f"Unable to evaluate answer due to technical issues. Your answer: '{user_answer[:100]}...'", True
    
    async def _get_relevant_context(self, question: str, docs: Docs) -> str:
        """
        Retrieve relevant context from the paper using PaperQA2.
        
        Args:
            question: The question being answered
            docs: PaperQA2 Docs instance
            
        Returns:
            Relevant context from the paper
        """
        # Use PaperQA2 to get evidence for the question
        # This retrieves the most relevant chunks from the paper
        try:
            result = await docs.aquery(
                question,
                settings=self.settings
            )
            
            # Extract the context from the answer
            # PaperQA2 provides citations and context
            context_parts = []
            
            # Get the answer which contains relevant information
            context_parts.append(f"Answer from paper: {result.answer}")
            
            # Get the context used to generate the answer
            if hasattr(result, 'context') and result.context:
                context_parts.append("\nRelevant excerpts:")
                for ctx in result.context[:3]:  # Top 3 most relevant contexts
                    # Handle different context object types
                    if hasattr(ctx, 'context'):
                        context_parts.append(f"- {ctx.context}")
                    elif hasattr(ctx, 'text'):
                        context_parts.append(f"- {ctx.text}")
                    elif isinstance(ctx, str):
                        context_parts.append(f"- {ctx}")
                    else:
                        context_parts.append(f"- {str(ctx)}")
            
            return "\n".join(context_parts)
            
        except Exception as e:
            print(f"Error getting relevant context: {e}")
            # Return a fallback context
            return f"Unable to retrieve specific context from paper due to technical issues. Question: {question}"
    
    async def _evaluate_with_llm(
        self,
        question: str,
        user_answer: str,
        paper_context: str
    ) -> Tuple[int, str, bool]:
        """
        Evaluate answer using Gemini LLM.
        
        Args:
            question: The question
            user_answer: User's answer
            paper_context: Relevant context from paper
            
        Returns:
            Tuple of (score, feedback, is_correct)
        """
        prompt = EVALUATION_PROMPT.format(
            question=question,
            user_answer=user_answer,
            paper_context=paper_context
        )
        
        # Call LLM to evaluate
        from aviary.core import Message
        messages = [Message(content=prompt)]
        response = await self.llm.call(messages, temperature=0.3)
        
        # Parse JSON response
        import json
        try:
            evaluation = json.loads(response[0].content)
            
            score = int(evaluation["score"])
            feedback = evaluation["feedback"]
            is_correct = bool(evaluation["is_correct"])
            
            # Validate score is in range
            if not (1 <= score <= 10):
                raise ValueError(f"Score {score} out of range")
            
            # Add key issues to feedback if present
            if evaluation.get("key_issues"):
                issues = ", ".join(evaluation["key_issues"])
                feedback += f" Key issues: {issues}"
            
            return score, feedback, is_correct
            
        except (json.JSONDecodeError, KeyError, ValueError) as e:
            # Fallback: Conservative scoring if parsing fails
            print(f"Warning: Failed to parse evaluation response: {e}")
            return self._fallback_evaluation(user_answer)
    
    def _fallback_evaluation(self, user_answer: str) -> Tuple[int, str, bool]:
        """
        Provide fallback evaluation if LLM parsing fails.
        
        Args:
            user_answer: User's answer text
            
        Returns:
            Tuple of (score, feedback, is_correct)
        """
        # Handle empty or very short answers
        if not user_answer or not user_answer.strip():
            return 0, "No answer was provided.", False
        
        # Simple heuristic: longer answers likely have more content
        answer_length = len(user_answer.split())
        
        if answer_length < 5:
            return 1, "Answer is too brief to evaluate properly.", False
        elif answer_length < 10:
            return 3, "Answer is too brief and lacks detail.", False
        elif answer_length < 30:
            return 5, "Answer provides some information but could be more complete.", True
        else:
            return 7, "Answer appears comprehensive. Manual review recommended.", True


async def main():
    """Test the answer evaluator."""
    # Configure Groq settings
    settings = Settings(
        llm="groq/llama-3.3-70b-versatile",  # For evaluation
        summary_llm="groq/llama-3.1-8b-instant",  # For summaries
        embedding="sparse",
    )
    
    # Example test
    # docs = Docs()
    # await docs.aadd("path/to/paper.pdf", settings=settings)
    
    # evaluator = AnswerEvaluator(settings)
    
    # Test with a sample question and answer
    # question = "Why did the authors use multi-head attention?"
    # user_answer = "They used it to allow the model to focus on different positions."
    
    # score, feedback, is_correct = await evaluator.evaluate_answer(
    #     question, user_answer, docs
    # )
    
    # print(f"Score: {score}/10")
    # print(f"Correct: {is_correct}")
    # print(f"Feedback: {feedback}")


if __name__ == "__main__":
    asyncio.run(main())
