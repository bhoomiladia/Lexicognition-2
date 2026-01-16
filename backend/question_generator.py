"""
Question Generator - Generates 5 conceptual questions from research papers.

This module uses PaperQA2 and Gemini to create deep, conceptual questions
that test understanding rather than simple factual recall.

Focus areas:
- Why/How questions (depth requirement)
- Specific to paper content (not generic)
- Cover different aspects: methodology, results, implications
"""

import asyncio
from typing import List

from paperqa import Docs, Settings
from lmi import LiteLLMModel

from interview_orchestrator import Question


QUESTION_GENERATION_PROMPT = """You are an expert examiner conducting a PhD-level viva voce examination.

Based on the research paper provided, generate exactly 5 deep conceptual questions that test true understanding.

REQUIREMENTS:
1. Questions must be SPECIFIC to this paper (not generic questions like "What is the title?")
2. Focus on "Why" and "How" questions that test depth of understanding
3. Cover different aspects:
   - Question 1: Core methodology/approach
   - Question 2: Key innovation or contribution
   - Question 3: Results and their implications
   - Question 4: Limitations or assumptions
   - Question 5: Broader impact or future directions

4. Each question should require a thoughtful answer (not yes/no)
5. Questions should be challenging but fair

PAPER CONTEXT:
Title: {paper_title}

Key Concepts:
{key_concepts}

Paper Summary:
{paper_summary}

Generate exactly 5 questions in this JSON format:
[
  {{
    "question_number": 1,
    "text": "Why did the authors choose...",
    "topic": "methodology"
  }},
  ...
]

Topics should be one of: methodology, innovation, results, limitations, impact
"""


class QuestionGenerator:
    """Generates examination questions from research papers."""
    
    def __init__(self, settings: Settings):
        """
        Initialize the question generator.
        
        Args:
            settings: PaperQA2 settings with Gemini configuration
        """
        self.settings = settings
        self.llm = LiteLLMModel(name=settings.llm)
    
    async def generate_questions(
        self, 
        docs: Docs, 
        paper_title: str,
        paper_path: str = None
    ) -> List[Question]:
        """
        Generate 5 conceptual questions from a paper.
        
        Args:
            docs: PaperQA2 Docs instance with paper loaded
            paper_title: Title of the paper
            paper_path: Path to the original PDF file (for offline fallback)
            
        Returns:
            List of 5 Question objects
        """
        try:
            # Step 1: Extract key concepts from the paper
            key_concepts = await self._extract_key_concepts(docs)
            
            # Step 2: Get a summary of the paper
            paper_summary = await self._get_paper_summary(docs)
            
            # Step 3: Generate questions using LLM
            questions = await self._generate_questions_with_llm(
                paper_title=paper_title,
                key_concepts=key_concepts,
                paper_summary=paper_summary
            )
            
            return questions
            
        except Exception as e:
            print(f"Error in generate_questions: {e}")
            
            # Try offline generation if we have the PDF path
            if paper_path:
                try:
                    from offline_question_generator import OfflineQuestionGenerator
                    offline_gen = OfflineQuestionGenerator()
                    print("Falling back to offline question generation...")
                    return offline_gen.generate_questions_from_pdf(paper_path, paper_title)
                except Exception as offline_error:
                    print(f"Offline generation also failed: {offline_error}")
            
            # Final fallback: title-based questions
            return self._generate_fallback_questions(paper_title)
    
    async def _extract_key_concepts(self, docs: Docs) -> str:
        """
        Extract key concepts from the paper using PaperQA2.
        
        Args:
            docs: PaperQA2 Docs instance
            
        Returns:
            String with key concepts
        """
        try:
            # Use PaperQA2 to extract key concepts
            result = await docs.aquery(
                "What are the main technical concepts, methods, and contributions in this paper? "
                "List them concisely.",
                settings=self.settings
            )
            return result.answer
        except Exception as e:
            if "429" in str(e) or "quota" in str(e).lower() or "rate limit" in str(e).lower():
                print(f"Rate limit exceeded: {e}")
                # Return a fallback
                return "Rate limit exceeded. Unable to extract detailed concepts at this time."
            else:
                raise e
    
    async def _get_paper_summary(self, docs: Docs) -> str:
        """
        Get a comprehensive summary of the paper.
        
        Args:
            docs: PaperQA2 Docs instance
            
        Returns:
            Paper summary
        """
        try:
            result = await docs.aquery(
                "Provide a comprehensive summary of this paper including: "
                "1) Main problem addressed, "
                "2) Proposed approach/method, "
                "3) Key results, "
                "4) Main contributions.",
                settings=self.settings
            )
            return result.answer
        except Exception as e:
            if "429" in str(e) or "quota" in str(e).lower() or "rate limit" in str(e).lower():
                print(f"Rate limit exceeded: {e}")
                # Return a fallback summary
                return "Rate limit exceeded. Unable to generate detailed summary at this time."
            else:
                raise e
    
    async def _generate_questions_with_llm(
        self,
        paper_title: str,
        key_concepts: str,
        paper_summary: str
    ) -> List[Question]:
        """
        Generate questions using LLM.
        
        Args:
            paper_title: Title of the paper
            key_concepts: Extracted key concepts
            paper_summary: Paper summary
            
        Returns:
            List of 5 Question objects
        """
        prompt = QUESTION_GENERATION_PROMPT.format(
            paper_title=paper_title,
            key_concepts=key_concepts,
            paper_summary=paper_summary
        )
        
        try:
            # Call LLM to generate questions
            from aviary.core import Message
            messages = [Message(content=prompt)]
            response = await self.llm.acompletion(messages, temperature=0.7)
            
            # Handle different response types
            if hasattr(response, 'content'):
                response_content = response.content
            elif hasattr(response, 'choices') and response.choices:
                response_content = response.choices[0].message.content
            elif isinstance(response, list) and len(response) > 0:
                if hasattr(response[0], 'content'):
                    response_content = response[0].content
                else:
                    response_content = str(response[0])
            else:
                response_content = str(response)
            
            # Parse JSON response
            import json
            try:
                questions_data = json.loads(response_content)
                
                # Ensure we have exactly 5 questions
                if len(questions_data) != 5:
                    raise ValueError(f"Expected 5 questions, got {len(questions_data)}")
                
                questions = [
                    Question(
                        text=q["text"],
                        question_number=q["question_number"],
                        topic=q["topic"]
                    )
                    for q in questions_data
                ]
                
                return questions
                
            except (json.JSONDecodeError, KeyError, ValueError) as e:
                # Fallback: Generate generic questions if parsing fails
                print(f"Warning: Failed to parse LLM response: {e}")
                print(f"Response was: {response_content}")
                return self._generate_fallback_questions(paper_title)
                
        except Exception as e:
            if "429" in str(e) or "quota" in str(e).lower() or "rate limit" in str(e).lower():
                print(f"Rate limit exceeded during question generation: {e}")
                # Return fallback questions when rate limited
                return self._generate_fallback_questions(paper_title)
            else:
                # For other errors, still return fallback questions to keep the app working
                print(f"Error during question generation: {e}")
                return self._generate_fallback_questions(paper_title)
    
    def _generate_fallback_questions(self, paper_title: str) -> List[Question]:
        """
        Generate fallback questions if LLM parsing fails.
        
        Args:
            paper_title: Title of the paper
            
        Returns:
            List of 5 generic but valid questions
        """
        # Extract key terms from title for more specific questions
        title_words = paper_title.lower().split()
        
        # Remove common words to get key terms
        stop_words = {'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'using', 'based', 'approach', 'method', 'analysis', 'study', 'research'}
        key_terms = [word for word in title_words if word not in stop_words and len(word) > 2]
        
        # Create more specific questions based on title
        if key_terms:
            main_topic = key_terms[0] if key_terms else "this research"
            
            return [
                Question(
                    text=f"What is the main contribution of this paper regarding {main_topic}?",
                    question_number=1,
                    topic="innovation"
                ),
                Question(
                    text=f"Why did the authors choose their particular approach for {main_topic}? What alternatives were considered?",
                    question_number=2,
                    topic="methodology"
                ),
                Question(
                    text=f"How do the experimental results validate the proposed {main_topic} method? What metrics were used?",
                    question_number=3,
                    topic="results"
                ),
                Question(
                    text=f"What are the key limitations or assumptions in the {main_topic} approach presented?",
                    question_number=4,
                    topic="limitations"
                ),
                Question(
                    text=f"What are the broader implications of this {main_topic} research for the field? What future work is suggested?",
                    question_number=5,
                    topic="impact"
                ),
            ]
        else:
            # Generic fallback if title parsing fails
            return [
                Question(
                    text=f"What is the main contribution of '{paper_title}'?",
                    question_number=1,
                    topic="innovation"
                ),
                Question(
                    text="Why did the authors choose this particular approach over alternatives?",
                    question_number=2,
                    topic="methodology"
                ),
                Question(
                    text="How do the results support the main claims of the paper?",
                    question_number=3,
                    topic="results"
                ),
                Question(
                    text="What are the key limitations or assumptions in this work?",
                    question_number=4,
                    topic="limitations"
                ),
                Question(
                    text="What are the broader implications of this research for the field?",
                    question_number=5,
                    topic="impact"
                ),
            ]


async def main():
    """Test the question generator."""
    # Configure Groq settings
    settings = Settings(
        llm="groq/llama-3.3-70b-versatile",  # For final questions
        summary_llm="groq/llama-3.1-8b-instant",  # For summaries
        embedding="sparse",
    )
    
    # Load a test paper
    docs = Docs()
    # Replace with actual paper path for testing
    # await docs.aadd("path/to/paper.pdf", settings=settings)
    
    # Generate questions
    generator = QuestionGenerator(settings)
    # questions = await generator.generate_questions(docs, "Test Paper Title")
    
    # print("Generated Questions:")
    # for q in questions:
    #     print(f"\nQ{q.question_number} ({q.topic}): {q.text}")


if __name__ == "__main__":
    asyncio.run(main())
