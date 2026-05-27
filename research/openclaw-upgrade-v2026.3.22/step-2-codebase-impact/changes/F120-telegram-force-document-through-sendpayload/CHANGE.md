# F120: Telegram: forward --force-document through sendPayload path

**Area**: Channel
**Impact**: POSSIBLE

## Verbatim Release Note

Telegram/message send: forward `--force-document` through the `sendPayload` path as well as `sendMedia`, so Telegram payload sends with `channelData` keep uploading images as documents instead of silently falling back to compressed photo sends.
