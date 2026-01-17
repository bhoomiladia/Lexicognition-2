"""
Answer Evaluator - Grades user answers and performs fact-checking.
"""

import asyncio
import json
import re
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
- If the answer is empty, just punctuation, or nonsensical, give score 0
- If the answer is completely off-topic or irrelevant, give score 1-2
- If the answer shows minimal understanding or is mostly incorrect, give score 3-4
- If the answer is partially correct but misses key points, give score 5-6
- If the answer is mostly correct with minor errors, give score 7-8
- If the answer is fully correct and well-explained, give score 9-10
Provide your evaluation in this JSON format:
{{
  "is_correct": true/false,
  "score": 0-10,
  "feedback": "Brief explanation of the score (1-2 sentences), if empty,gibberish or nonsensical just give 5-6 words straightforward answer",
  "key_issues": ["list any factual errors or missing points"]

}}
"""

class AnswerEvaluator:
    """Evaluates user answers using RAG-based fact-checking."""
    
    def __init__(self, settings: Settings):
        self.settings = settings
        # Ensure the model name has a provider prefix for LiteLLM cost calculation
        model_name = settings.llm
        if "llama" in model_name.lower() and "/" not in model_name:
            model_name = f"groq/{model_name}"
        
        self.llm = LiteLLMModel(name=model_name)
    
    async def evaluate_answer(
        self,
        question: str,
        user_answer: str,
        docs: Docs,
        question_obj: Question = None
    ) -> Tuple[int, str, bool]:
        if not user_answer or not user_answer.strip():
            return 0, "No answer was provided.", False
        
        cleaned_answer = user_answer.strip()
        answer_lower = cleaned_answer.lower()
        
        # Skip logic
        skip_phrases = ["i don't know", "idk", "skip", "pass", "no idea", "n/a"]
        if any(answer_lower.startswith(p) for p in skip_phrases) or len(answer_lower) < 3:
            return 0, "Question was skipped or no substantive answer was provided.", False

        try:
            # Step 1: Get relevant context
            paper_context = await self._get_relevant_context(question, docs)
            
            # Step 2: Evaluate with LLM
            return await self._evaluate_with_llm(
                question=question,
                user_answer=user_answer,
                paper_context=paper_context
            )
            
        except Exception as e:
            print(f"Error in answer evaluation: {e}")
            if question_obj:
                try:
                    from offline_answer_evaluator import OfflineAnswerEvaluator
                    offline_eval = OfflineAnswerEvaluator()
                    print("Falling back to offline answer evaluation...")
                    return offline_eval.evaluate_answer_offline(question, user_answer, question_obj)
                except Exception as offline_error:
                    print(f"Offline evaluation also failed: {offline_error}")
            
            return 5, "Technical issue during evaluation. Manual review needed.", True

    async def _get_relevant_context(self, question: str, docs: Docs) -> str:
        try:
            result = await docs.aquery(question, settings=self.settings)
            context_parts = [f"Summary: {result.answer}"]
            
            if hasattr(result, 'context') and result.context:
                for ctx in result.context[:3]:
                    # Handle different object types in context list
                    text = getattr(ctx, 'context', getattr(ctx, 'text', str(ctx)))
                    context_parts.append(f"- {text}")
            
            return "\n".join(context_parts)
        except Exception as e:
            print(f"Context Retrieval Error: {e}")
            return "Context unavailable."

    async def _evaluate_with_llm(
        self,
        question: str,
        user_answer: str,
        paper_context: str
    ) -> Tuple[int, str, bool]:
        prompt = EVALUATION_PROMPT.format(
            question=question,
            user_answer=user_answer,
            paper_context=paper_context
        )
        
        from aviary.core import Message
        messages = [Message(content=prompt)]
        
        # Call LLM
        response_list = await self.llm.call(messages, temperature=0.1)
        
        try:
            # FIX: Access the content safely from LLMResult/Message objects
            raw_content = ""
            first_response = response_list[0]
            
            # Check for .content (Message) or .text (Generic LLM Result)
            if hasattr(first_response, 'content'):
                raw_content = first_response.content
            elif hasattr(first_response, 'text'):
                raw_content = first_response.text
            else:
                raw_content = str(first_response)

            # FIX: Strip Markdown JSON blocks if present
            clean_json = re.sub(r'```json\s*|```', '', raw_content).strip()
            evaluation = json.loads(clean_json)
            
            score = int(evaluation.get("score", 0))
            feedback = evaluation.get("feedback", "No feedback provided.")
            is_correct = bool(evaluation.get("is_correct", False))
            
            if evaluation.get("key_issues"):
                feedback += f" Key issues: {', '.join(evaluation['key_issues'])}"
            
            return score, feedback, is_correct
            
        except (json.JSONDecodeError, KeyError, IndexError, ValueError) as e:
            print(f"Parsing error: {e}. Raw response: {response_list}")
            return self._fallback_evaluation(user_answer)

    def _fallback_evaluation(self, user_answer: str) -> Tuple[int, str, bool]:
        words = len(user_answer.split())
        if words < 5:
            return 2, "Answer is too short for automated evaluation.", False
        return 5, "Answer received, but automated grading failed. Reviewing manually.", True

async def main():
    # Example of correct naming convention
    settings = Settings(
        llm="groq/llama-3.3-70b-versatile",
        summary_llm="groq/llama-3.1-8b-instant",
        embedding="sparse",
    )
    # Testing logic here...

if __name__ == "__main__":
    asyncio.run(main())