"""
Offline Answer Evaluator - Works without API calls.

Provides basic answer evaluation using simple text analysis when APIs are unavailable.
"""

import re
from typing import Tuple, List
from interview_orchestrator import Question


class OfflineAnswerEvaluator:
    """Evaluates answers using simple text analysis without external API calls."""
    
    def __init__(self):
        """Initialize the offline evaluator."""
        # Keywords that indicate good answers
        self.positive_keywords = {
            'because', 'due to', 'therefore', 'however', 'although', 'furthermore',
            'specifically', 'particularly', 'demonstrates', 'shows', 'indicates',
            'suggests', 'proposes', 'implements', 'achieves', 'improves', 'enhances'
        }
        
        # Keywords that indicate detailed explanations
        self.detail_keywords = {
            'method', 'approach', 'technique', 'algorithm', 'framework', 'model',
            'experiment', 'result', 'finding', 'conclusion', 'analysis', 'evaluation'
        }
    
    def evaluate_answer_offline(
        self, 
        question: str, 
        user_answer: str, 
        question_obj: Question
    ) -> Tuple[int, str, bool]:
        """
        Evaluate an answer using offline text analysis.
        
        Args:
            question: The question text
            user_answer: User's answer
            question_obj: Question object with topic info
            
        Returns:
            Tuple of (score, feedback, is_correct)
        """
        # Handle empty or missing answers
        if not user_answer or not user_answer.strip():
            return 0, "No answer was provided.", False
        
        # Check for skip/don't know responses
        skip_phrases = [
            "i don't know", "i dont know", "idk", "skip", "pass", 
            "no answer", "not sure", "i'm not sure", "im not sure",
            "no idea", "don't know", "dont know"
        ]
        answer_lower = user_answer.strip().lower()
        if answer_lower in skip_phrases:
            return 0, "Question was skipped.", False
        
        if len(user_answer.strip()) < 10:
            return 1, "Answer is too short. Please provide a more detailed response.", False
        
        # Basic scoring based on answer characteristics
        score = self._calculate_base_score(user_answer, question_obj.topic)
        
        # Generate feedback
        feedback = self._generate_feedback(user_answer, score, question_obj.topic)
        
        # Determine if answer seems correct (basic heuristics)
        is_correct = score >= 6
        
        return score, feedback, is_correct
    
    def _calculate_base_score(self, answer: str, topic: str) -> int:
        """Calculate a base score using text analysis."""
        answer_lower = answer.lower()
        words = answer_lower.split()
        
        score = 5  # Start with neutral score
        
        # Length bonus (but not too long)
        word_count = len(words)
        if 20 <= word_count <= 100:
            score += 1
        elif 100 < word_count <= 200:
            score += 0.5
        elif word_count < 10:
            score -= 2
        
        # Check for reasoning indicators
        reasoning_count = sum(1 for keyword in self.positive_keywords if keyword in answer_lower)
        score += min(reasoning_count * 0.5, 2)  # Max 2 points for reasoning
        
        # Check for technical detail
        detail_count = sum(1 for keyword in self.detail_keywords if keyword in answer_lower)
        score += min(detail_count * 0.3, 1.5)  # Max 1.5 points for technical detail
        
        # Topic-specific bonuses
        if topic == "methodology":
            method_words = ['method', 'approach', 'technique', 'algorithm', 'process']
            if any(word in answer_lower for word in method_words):
                score += 1
        elif topic == "results":
            result_words = ['result', 'finding', 'outcome', 'performance', 'accuracy']
            if any(word in answer_lower for word in result_words):
                score += 1
        elif topic == "innovation":
            innovation_words = ['novel', 'new', 'innovative', 'contribution', 'advance']
            if any(word in answer_lower for word in innovation_words):
                score += 1
        elif topic == "limitations":
            limit_words = ['limitation', 'constraint', 'assumption', 'drawback', 'weakness']
            if any(word in answer_lower for word in limit_words):
                score += 1
        elif topic == "impact":
            impact_words = ['impact', 'implication', 'future', 'application', 'significance']
            if any(word in answer_lower for word in impact_words):
                score += 1
        
        # Check for structure (sentences, paragraphs)
        sentences = len([s for s in re.split(r'[.!?]+', answer) if len(s.strip()) > 5])
        if sentences >= 3:
            score += 0.5
        
        # Ensure score is within bounds
        return max(1, min(10, int(score)))
    
    def _generate_feedback(self, answer: str, score: int, topic: str) -> str:
        """Generate feedback based on the answer and score."""
        feedback_parts = []
        
        # Score-based feedback
        if score >= 8:
            feedback_parts.append("Excellent answer! You demonstrate strong understanding.")
        elif score >= 6:
            feedback_parts.append("Good answer with solid understanding.")
        elif score >= 4:
            feedback_parts.append("Adequate answer, but could be more detailed.")
        else:
            feedback_parts.append("Answer needs significant improvement.")
        
        # Length feedback
        word_count = len(answer.split())
        if word_count < 20:
            feedback_parts.append("Consider providing more detail and explanation.")
        elif word_count > 200:
            feedback_parts.append("Good detail, but try to be more concise.")
        
        # Topic-specific feedback
        answer_lower = answer.lower()
        
        if topic == "methodology":
            if not any(word in answer_lower for word in ['method', 'approach', 'technique']):
                feedback_parts.append("Try to explain the specific methods or approaches used.")
        elif topic == "results":
            if not any(word in answer_lower for word in ['result', 'finding', 'data']):
                feedback_parts.append("Focus more on the specific results and findings.")
        elif topic == "innovation":
            if not any(word in answer_lower for word in ['new', 'novel', 'contribution']):
                feedback_parts.append("Highlight what makes this work innovative or novel.")
        elif topic == "limitations":
            if not any(word in answer_lower for word in ['limitation', 'constraint', 'assumption']):
                feedback_parts.append("Discuss specific limitations or assumptions.")
        elif topic == "impact":
            if not any(word in answer_lower for word in ['impact', 'future', 'application']):
                feedback_parts.append("Consider the broader implications and future directions.")
        
        # Reasoning feedback
        reasoning_words = ['because', 'therefore', 'due to', 'since', 'as a result']
        if not any(word in answer_lower for word in reasoning_words):
            feedback_parts.append("Try to explain your reasoning more clearly.")
        
        return " ".join(feedback_parts)


# Test function
def test_offline_evaluator():
    """Test the offline answer evaluator."""
    evaluator = OfflineAnswerEvaluator()
    
    # Create a test question
    question = Question(
        text="What is the main contribution of this paper?",
        question_number=1,
        topic="innovation"
    )
    
    # Test answers
    test_answers = [
        "The paper proposes a new transformer architecture that is more efficient.",
        "Good paper.",
        "The main contribution is the development of a novel attention mechanism that significantly improves performance on machine translation tasks. This approach eliminates the need for recurrent layers, making the model more parallelizable and faster to train. The results demonstrate superior quality while being more computationally efficient than previous methods."
    ]
    
    for i, answer in enumerate(test_answers):
        score, feedback, is_correct = evaluator.evaluate_answer_offline(
            question.text, answer, question
        )
        print(f"\nTest {i+1}:")
        print(f"Answer: {answer}")
        print(f"Score: {score}/10")
        print(f"Correct: {is_correct}")
        print(f"Feedback: {feedback}")


if __name__ == "__main__":
    test_offline_evaluator()