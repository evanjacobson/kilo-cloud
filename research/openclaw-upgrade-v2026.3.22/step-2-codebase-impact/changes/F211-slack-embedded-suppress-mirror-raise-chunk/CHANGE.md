# F211: Slack: suppress delivery-mirror; raise chunk fallback for 4000+ char messages

**Area**: Channel
**Impact**: POSSIBLE

## Verbatim Release Note

Slack/embedded delivery: suppress transcript-only `delivery-mirror` assistant messages before embedded re-delivery and raise the default Slack chunk fallback so messages just over 4000 characters stay in a single post.
