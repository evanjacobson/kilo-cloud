# F186: Gateway/commands: require admin for exec defaults and phone-control mutation

**Area**: Gateway
**Impact**: POSSIBLE

## Verbatim Release Note

Gateway/commands: keep internal `chat.send` slash-command UX while requiring `operator.admin` before internal callers can persist `/exec` defaults or mutate `phone-control` node policy through `/phone arm|disarm`.
