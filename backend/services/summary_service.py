import json
import logging
import urllib.error
import urllib.request
from typing import Any
from config import settings
from models.schemas import ExplanationItem, TypicalRange

logger: logging.Logger = logging.getLogger(__name__)
GROQ_API_URL: str = "https://api.groq.com/openai/v1/chat/completions"


def build_fallback_summary(
    estimate: float,
    unit: str,
    typical_range: TypicalRange,
) -> str:
    return (
        f"Estimated rice yield is {estimate} {unit}, "
        f"with a typical range of {typical_range.lower} to {typical_range.upper} {unit}."
    )


def generate_summary(
    estimate: float,
    unit: str,
    typical_range: TypicalRange,
    explanation: list[ExplanationItem],
) -> str:
    fallback: str = build_fallback_summary(estimate, unit, typical_range)
    if not settings.GROQ_API_KEY:
        return fallback

    factors_text: str = ", ".join(
        f"{item.field} ({'helped the yield' if item.effect >= 0 else 'lowered the yield'})"
        for item in explanation
    )
    prompt: str = (
        f"Write 2 short, friendly sentences for a farmer summarizing this rice "
        f"yield estimate. Use plain everyday language, mention the estimated "
        f"yield ({estimate} {unit}) and typical range ({typical_range.lower} to "
        f"{typical_range.upper} {unit}), and briefly mention the main factors "
        f"without using any +/- numbers or technical jargon. "
        f"Main factors: {factors_text}."
    )

    body: bytes = json.dumps(
        {
            "model": settings.GROQ_MODEL,
            "messages": [{"role": "user", "content": prompt}],
            "temperature": 0.3,
            "max_tokens": 512,
        }
    ).encode("utf-8")

    request: urllib.request.Request = urllib.request.Request(
        GROQ_API_URL,
        data=body,
        headers={
            "Authorization": f"Bearer {settings.GROQ_API_KEY}",
            "Content-Type": "application/json",
            "User-Agent": "RiceYieldEstimator/1.0",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(request, timeout=5) as response:
            result: dict[str, Any] = json.loads(response.read().decode("utf-8"))
        content: str = result["choices"][0]["message"]["content"].strip()
        return content or fallback
    except (urllib.error.URLError, KeyError, IndexError, json.JSONDecodeError) as exc:
        logger.warning("Groq summary failed, using fallback: %s", exc)
        return fallback