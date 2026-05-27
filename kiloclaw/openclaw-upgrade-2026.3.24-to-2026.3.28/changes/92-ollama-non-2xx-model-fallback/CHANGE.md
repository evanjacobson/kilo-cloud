# Change 92: Surface non-2xx Ollama HTTP errors with status code for model fallback

Version: 2026.3.28
Category: Fix
PR/Commit: https://github.com/openclaw/openclaw/pull/55214

## Raw Text
Agents/ollama fallback: surface non-2xx Ollama HTTP errors with a leading status code so HTTP 503 responses trigger model fallback again.
