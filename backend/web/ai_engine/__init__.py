"""AI engine: LLM calls and parameterized prompts. Explainability in all responses."""

from web.ai_engine.service import AIEngine
from web.ai_engine.prompts import PROMPT_EVALUATE_ANSWER

__all__ = ["AIEngine", "PROMPT_EVALUATE_ANSWER"]
