# B12: Treat time as transparent dispatch wrapper in exec allowlist evaluation

**Area**: Security
**Impact**: POSSIBLE

## Verbatim Release Note

Security/exec approvals: treat `time` as a transparent dispatch wrapper during allowlist evaluation and allow-always persistence so approved `time ...` commands bind the inner executable instead of the wrapper path.
