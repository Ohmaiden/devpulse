"""Snippet explainer.

Uses OpenAI if OPENAI_API_KEY is set in the environment, otherwise falls back
to a deterministic heuristic explainer so the feature always works offline
with zero configuration.
"""
import os
import re

_KEYWORD_HINTS = {
    "def ": "defines a function",
    "class ": "defines a class",
    "for ": "iterates over a sequence",
    "while ": "loops while a condition holds",
    "if ": "branches on a condition",
    "try:": "handles exceptions",
    "import ": "imports a module or dependency",
    "async ": "runs asynchronously",
    "return ": "returns a value to the caller",
    "lambda": "defines an inline anonymous function",
    "=>": "defines an arrow function",
    "function ": "defines a function",
    "const ": "declares a constant binding",
    "useState": "manages local component state (React hook)",
    "useEffect": "runs a side effect (React hook)",
    "SELECT": "queries data from a database",
    "INSERT": "inserts a row into a database table",
}


def _heuristic_explain(code: str, language: str) -> str:
    lines = [l for l in code.splitlines() if l.strip()]
    line_count = len(lines)
    found = [hint for kw, hint in _KEYWORD_HINTS.items() if kw.lower() in code.lower()]
    found = list(dict.fromkeys(found))  # de-dupe, preserve order

    summary = f"This {line_count}-line {language} snippet"
    if found:
        summary += " " + "; also ".join(found[:3]) + "."
    else:
        summary += " performs a short sequence of statements."

    identifiers = re.findall(r"\b(?:def|function|class)\s+([A-Za-z_][A-Za-z0-9_]*)", code)
    if identifiers:
        summary += f" Key identifiers: {', '.join(dict.fromkeys(identifiers))}."

    return summary + " (heuristic explanation — set OPENAI_API_KEY for AI-generated explanations)"


def explain_snippet(code: str, language: str) -> str:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        return _heuristic_explain(code, language)

    try:
        from openai import OpenAI

        client = OpenAI(api_key=api_key)
        response = client.chat.completions.create(
            model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
            messages=[
                {
                    "role": "system",
                    "content": "Explain the given code snippet in 2-3 concise sentences for a developer.",
                },
                {"role": "user", "content": f"Language: {language}\n\nCode:\n{code}"},
            ],
            max_tokens=200,
        )
        return response.choices[0].message.content.strip()
    except Exception:
        return _heuristic_explain(code, language)
