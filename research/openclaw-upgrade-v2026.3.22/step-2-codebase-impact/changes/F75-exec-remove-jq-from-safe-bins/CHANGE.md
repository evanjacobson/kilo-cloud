# F75: Security/exec: remove jq from default safe-bin allowlist; fail closed on jq env

**Area**: Security
**Impact**: LIKELY

## Verbatim Release Note

Security/exec safe bins: remove `jq` from the default safe-bin allowlist and fail closed on the `jq` `env` builtin when operators explicitly opt `jq` back in, so `jq -n env` cannot dump host secrets without an explicit trust path.
