# Change 67: Default non-native OpenAI-compatible providers to omit `strict` fields in tool definitions

Version: 2026.3.28
Category: Fix
PR/Commit: https://github.com/openclaw/openclaw/pull/45497

## Raw Text
Models/openai-completions: default non-native OpenAI-compatible providers to omit tool-definition `strict` fields unless users explicitly opt back in, so tool calling keeps working on providers that reject that option.
