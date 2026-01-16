"""
Offline Question Generator - Works without API calls.

Generates questions by analyzing PDF text directly using simple NLP techniques.
This is a fallback when all API providers are unavailable.
"""

import re
from typing import List, Set
from pathlib import Path
import PyPDF2
from interview_orchestrator import Question


class OfflineQuestionGenerator:
    """Generates questions from PDF text without external API calls."""
    
    def __init__(self):
        """Initialize the offline generator."""
        # Common academic keywords that indicate important concepts
        self.method_keywords = {
            'algorithm', 'method', 'approach', 'technique', 'framework', 
            'model', 'system', 'architecture', 'design', 'implementation'
        }
        
        self.result_keywords = {
            'result', 'finding', 'outcome', 'performance', 'accuracy', 
            'improvement', 'evaluation', 'experiment', 'test', 'validation'
        }
        
        self.contribution_keywords = {
            'contribution', 'novel', 'new', 'propose', 'introduce', 
            'present', 'develop', 'advance', 'improve', 'enhance'
        }
    
    def generate_questions_from_pdf(self, pdf_path: str, paper_title: str) -> List[Question]:
        """
        Generate questions by analyzing PDF text directly.
        
        Args:
            pdf_path: Path to the PDF file
            paper_title: Title of the paper
            
        Returns:
            List of 5 Question objects
        """
        try:
            # Extract text from PDF
            text = self._extract_pdf_text(pdf_path)
            
            if not text or len(text) < 100:
                # If PDF extraction fails, use title-based questions
                return self._generate_title_based_questions(paper_title)
            
            # Analyze text to generate questions
            return self._analyze_text_and_generate_questions(text, paper_title)
            
        except Exception as e:
            print(f"Error in offline question generation: {e}")
            return self._generate_title_based_questions(paper_title)
    
    def _extract_pdf_text(self, pdf_path: str) -> str:
        """Extract text from PDF file."""
        try:
            text = ""
            with open(pdf_path, 'rb') as file:
                pdf_reader = PyPDF2.PdfReader(file)
                
                # Extract text from first few pages (abstract, intro, conclusion)
                pages_to_read = min(len(pdf_reader.pages), 5)
                
                for page_num in range(pages_to_read):
                    page = pdf_reader.pages[page_num]
                    text += page.extract_text() + "\n"
            
            return text
            
        except Exception as e:
            print(f"Error extracting PDF text: {e}")
            return ""
    
    def _analyze_text_and_generate_questions(self, text: str, paper_title: str) -> List[Question]:
        """Analyze text content to generate relevant questions."""
        
        # Clean and normalize text
        text = text.lower()
        sentences = re.split(r'[.!?]+', text)
        
        # Find key concepts
        methods = self._find_concepts(sentences, self.method_keywords)
        results = self._find_concepts(sentences, self.result_keywords)
        contributions = self._find_concepts(sentences, self.contribution_keywords)
        
        # Extract key terms from title
        title_terms = self._extract_key_terms(paper_title)
        main_topic = title_terms[0] if title_terms else "this research"
        
        questions = []
        
        # Question 1: Main contribution
        if contributions:
            contrib_text = contributions[0][:100] + "..." if len(contributions[0]) > 100 else contributions[0]
            questions.append(Question(
                text=f"The paper mentions '{contrib_text}'. Can you explain the main contribution and its significance?",
                question_number=1,
                topic="innovation"
            ))
        else:
            questions.append(Question(
                text=f"What is the main contribution of this paper on {main_topic}?",
                question_number=1,
                topic="innovation"
            ))
        
        # Question 2: Methodology
        if methods:
            method_text = methods[0][:100] + "..." if len(methods[0]) > 100 else methods[0]
            questions.append(Question(
                text=f"Regarding the methodology, the paper discusses '{method_text}'. Why was this approach chosen over alternatives?",
                question_number=2,
                topic="methodology"
            ))
        else:
            questions.append(Question(
                text=f"What methodology did the authors use for {main_topic} and why?",
                question_number=2,
                topic="methodology"
            ))
        
        # Question 3: Results
        if results:
            result_text = results[0][:100] + "..." if len(results[0]) > 100 else results[0]
            questions.append(Question(
                text=f"The paper presents results showing '{result_text}'. How do these results validate the proposed approach?",
                question_number=3,
                topic="results"
            ))
        else:
            questions.append(Question(
                text=f"What were the key results and how do they support the {main_topic} approach?",
                question_number=3,
                topic="results"
            ))
        
        # Question 4: Limitations
        limitations = self._find_limitations(sentences)
        if limitations:
            questions.append(Question(
                text=f"What are the main limitations of this {main_topic} approach? How might they be addressed?",
                question_number=4,
                topic="limitations"
            ))
        else:
            questions.append(Question(
                text=f"What assumptions or limitations does the {main_topic} approach have?",
                question_number=4,
                topic="limitations"
            ))
        
        # Question 5: Impact
        questions.append(Question(
            text=f"What are the broader implications of this {main_topic} research for the field? What future directions does it suggest?",
            question_number=5,
            topic="impact"
        ))
        
        return questions
    
    def _find_concepts(self, sentences: List[str], keywords: Set[str]) -> List[str]:
        """Find sentences containing specific keywords."""
        relevant_sentences = []
        
        for sentence in sentences:
            sentence = sentence.strip()
            if len(sentence) > 20:  # Skip very short sentences
                for keyword in keywords:
                    if keyword in sentence:
                        relevant_sentences.append(sentence)
                        break
        
        return relevant_sentences[:3]  # Return top 3 relevant sentences
    
    def _find_limitations(self, sentences: List[str]) -> List[str]:
        """Find sentences discussing limitations."""
        limitation_keywords = {'limitation', 'limit', 'constraint', 'assumption', 'drawback', 'weakness'}
        return self._find_concepts(sentences, limitation_keywords)
    
    def _extract_key_terms(self, title: str) -> List[str]:
        """Extract key terms from paper title."""
        title_words = title.lower().split()
        
        # Remove common words
        stop_words = {
            'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 
            'for', 'of', 'with', 'by', 'using', 'based', 'approach', 'method', 
            'analysis', 'study', 'research', 'paper', 'novel', 'new'
        }
        
        key_terms = [word for word in title_words if word not in stop_words and len(word) > 2]
        return key_terms
    
    def _generate_title_based_questions(self, paper_title: str) -> List[Question]:
        """Generate questions based only on paper title."""
        key_terms = self._extract_key_terms(paper_title)
        main_topic = key_terms[0] if key_terms else "this research"
        
        return [
            Question(
                text=f"What is the main contribution of this paper regarding {main_topic}?",
                question_number=1,
                topic="innovation"
            ),
            Question(
                text=f"What methodology did the authors use for {main_topic} and why was it chosen?",
                question_number=2,
                topic="methodology"
            ),
            Question(
                text=f"What were the key results of the {main_topic} study and how were they validated?",
                question_number=3,
                topic="results"
            ),
            Question(
                text=f"What are the main limitations or assumptions in the {main_topic} approach?",
                question_number=4,
                topic="limitations"
            ),
            Question(
                text=f"What are the broader implications of this {main_topic} research and what future work is suggested?",
                question_number=5,
                topic="impact"
            ),
        ]


# Test function
def test_offline_generator():
    """Test the offline question generator."""
    generator = OfflineQuestionGenerator()
    
    # Test with a sample title
    test_title = "Attention Is All You Need: Transformer Architecture for Neural Machine Translation"
    questions = generator._generate_title_based_questions(test_title)
    
    print("Generated Questions:")
    for q in questions:
        print(f"\nQ{q.question_number} ({q.topic}): {q.text}")


if __name__ == "__main__":
    test_offline_generator()