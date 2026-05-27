# C7: Switch default OpenAI setup model to gpt-5.4; centralize defaults

**Area**: Model
**Impact**: LIKELY

## Verbatim Release Note

Models/OpenAI: switch the default OpenAI setup model to `openai/gpt-5.4`, keep Codex on `openai-codex/gpt-5.4`, and centralize OpenAI chat, image, TTS, transcription, and embedding defaults in one shared module so future default-model updates stay low-churn.
