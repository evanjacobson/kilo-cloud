# Change 82: Fix macOS system-voice TTS failures from replaying; add language-aware timeout policy

Version: 2026.3.28
Category: Fix
PR/Commit: https://github.com/openclaw/openclaw/pull/53511

## Raw Text
Talk/macOS: stop direct system-voice failures from replaying system speech, use app-locale fallback for shared watchdog timing, and add regression coverage for the macOS fallback route and language-aware timeout policy.
