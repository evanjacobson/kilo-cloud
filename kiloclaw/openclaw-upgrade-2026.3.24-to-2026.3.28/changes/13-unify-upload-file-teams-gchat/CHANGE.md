# Change 13: Unify file-first sends on `upload-file` action for Teams, Google Chat, BlueBubbles

Version: 2026.3.28
Category: Change
PR/Commit: N/A

## Raw Text
Message actions/files: start unifying file-first sends on the canonical `upload-file` action by adding explicit support for Microsoft Teams and Google Chat, and by exposing BlueBubbles file sends through `upload-file` while keeping the legacy `sendAttachment` alias.
