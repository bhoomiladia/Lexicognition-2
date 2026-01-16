"""
Model Configuration Helper

Provides easy switching between different LLM providers based on environment variables.
Handles rate limiting and fallback configurations.
"""

import os
from paperqa import Settings


def get_model_settings() -> Settings:
    """
    Get PaperQA Settings based on available environment variables.
    
    Priority order:
    1. OpenAI (if OPENAI_API_KEY is set)
    2. Groq (if GROQ_API_KEY is set) 
    3. Anthropic (if ANTHROPIC_API_KEY is set)
    4. Gemini (fallback, if GEMINI_API_KEY is set)
    
    Returns:
        Settings object configured for the available provider
    """
    
    # Option 1: OpenAI (most reliable, requires payment)
    if os.getenv("OPENAI_API_KEY"):
        print("Using OpenAI models")
        return Settings(
            llm=os.getenv("OPENAI_MODEL", "openai/gpt-4o-mini"),
            summary_llm=os.getenv("OPENAI_SUMMARY_MODEL", "openai/gpt-4o-mini"),
            embedding=os.getenv("OPENAI_EMBEDDING", "openai/text-embedding-3-small"),
            agent={"agent_llm": os.getenv("OPENAI_SUMMARY_MODEL", "openai/gpt-4o-mini")},
            parsing={
                "use_doc_details": False, 
                "defer_embedding": True,
                "multimodal": False,
            },
        )
    
    # Option 2: Groq (free tier with good limits)
    elif os.getenv("GROQ_API_KEY"):
        print("Using Groq models")
        return Settings(
            llm=os.getenv("GROQ_MODEL", "groq/llama-3.3-70b-versatile"),
            summary_llm=os.getenv("GROQ_SUMMARY_MODEL", "groq/llama-3.1-8b-instant"),
            embedding="sparse",  # Groq doesn't have embeddings
            agent={"agent_llm": os.getenv("GROQ_SUMMARY_MODEL", "groq/llama-3.1-8b-instant")},
            parsing={
                "use_doc_details": False, 
                "defer_embedding": True,
                "multimodal": False,
            },
        )
    
    # Option 3: Anthropic Claude
    elif os.getenv("ANTHROPIC_API_KEY"):
        print("Using Anthropic Claude models")
        return Settings(
            llm=os.getenv("ANTHROPIC_MODEL", "anthropic/claude-3-5-haiku-20241022"),
            summary_llm=os.getenv("ANTHROPIC_SUMMARY_MODEL", "anthropic/claude-3-5-haiku-20241022"),
            embedding="sparse",  # Anthropic doesn't have embeddings
            agent={"agent_llm": os.getenv("ANTHROPIC_SUMMARY_MODEL", "anthropic/claude-3-5-haiku-20241022")},
            parsing={
                "use_doc_details": False, 
                "defer_embedding": True,
                "multimodal": False,
            },
        )
    
    # Option 4: Gemini (fallback, has rate limits)
    elif os.getenv("GEMINI_API_KEY"):
        print("Using Gemini models (warning: rate limits may apply)")
        return Settings(
            llm=os.getenv("GEMINI_MODEL", "gemini/gemini-2.5-flash-lite"),
            summary_llm=os.getenv("GEMINI_SUMMARY_MODEL", "gemini/gemini-2.5-flash-lite"),
            embedding=os.getenv("GEMINI_EMBEDDING", "gemini/text-embedding-004"),
            agent={"agent_llm": os.getenv("GEMINI_SUMMARY_MODEL", "gemini/gemini-2.5-flash-lite")},
            parsing={
                "use_doc_details": False, 
                "defer_embedding": True,
                "multimodal": False,
            },
        )
    
    else:
        raise ValueError(
            "No API key found. Please set one of: "
            "OPENAI_API_KEY, GROQ_API_KEY, ANTHROPIC_API_KEY, or GEMINI_API_KEY"
        )


def get_rate_limit_info() -> dict:
    """
    Get rate limit information for the current provider.
    
    Returns:
        Dictionary with rate limit info
    """
    if os.getenv("OPENAI_API_KEY"):
        return {
            "provider": "OpenAI",
            "free_tier": False,
            "rate_limits": "Depends on your plan",
            "recommendation": "Most reliable option"
        }
    elif os.getenv("GROQ_API_KEY"):
        return {
            "provider": "Groq", 
            "free_tier": True,
            "rate_limits": "30 requests/minute, 14,400/day",
            "recommendation": "Good free option"
        }
    elif os.getenv("ANTHROPIC_API_KEY"):
        return {
            "provider": "Anthropic",
            "free_tier": False, 
            "rate_limits": "Depends on your plan",
            "recommendation": "High quality responses"
        }
    elif os.getenv("GEMINI_API_KEY"):
        return {
            "provider": "Gemini",
            "free_tier": True,
            "rate_limits": "20 requests/day (free tier)",
            "recommendation": "Limited free tier - consider alternatives"
        }
    else:
        return {"error": "No API key configured"}