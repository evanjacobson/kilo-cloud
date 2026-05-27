# Changelog Matrix: openclaw 2026.3.24 → 2026.3.28 (Agent R2 — Independent Verification)

Generated: 2026-04-03T01:10:00Z
Versions investigated: 2026.3.28

## Version Scope Notes

- npm registry confirms **no stable versions** between 2026.3.24 and 2026.3.28 other than 2026.3.28 itself.
- No 2026.3.25, 2026.3.26, 2026.3.27 exist. No 2026.3.28-1 hotfix exists.
- 2026.3.28-beta.1 exists (pre-release, changes subsumed by 2026.3.28).
- 1267 commits between v2026.3.24 and v2026.3.28.

## Corrections from Agent R1

Items #9, #18, #42, #62, #101 were reclassified per the official release notes section placement.

## Changelog Matrix

*Identical to Agent R1 matrix with the following corrections:*

| # | Correction | Old Category | New Category |
|---|-----------|-------------|-------------|
| 9 | CLI backends flag rename (alias preserved) | Breaking | Change |
| 18 | MiniMax legacy model removal | Breaking | Change (⚠️ potentially breaking for downstream) |
| 42 | BlueBubbles group name enrichment | Change | Fix |
| 62 | Gateway-backed channel MCP bridge | Change | Fix |
| 101 | `@buape/carbon` update | Chore | Fix |

All other items match Agent R1. Total count: 120 items (2 Breaking + 22 Changes + 96 Fixes + 0 Chore + 0 Docs — wait, let me recount with corrections).

### Corrected Totals
- **Breaking**: 2 (items #1, #2)
- **Change**: 21 (items #3-8, #10-17, #19-23 — item #9 moves from Breaking to Change but items #42 and #62 leave Change, and #18 moves from Breaking to Change, net: original 21 Changes - 2 moved to Fix + 2 moved from Breaking = 21)
- **Fix**: 96 (items #24-41, #43-61, #63-120 + #42 + #62 + #101 — that's original 93 Fixes + 3 = 96)
- **Docs**: 1 (item #22)

Wait, let me recount precisely:
- Original Agent R1: Breaking=#1,#2,#9,#18 = 4. Changes=#3-8,#10-17,#19-23,#42,#62 = let me count...
- Actually Agent R1 had: Breaking=4 items (#1, #2, #9, #18), Change=18 items, Fix=95 items, Chore=1, Docs=1

After corrections:
- #9: Breaking → Change (+1 Change, -1 Breaking)
- #18: Breaking → Change (+1 Change, -1 Breaking)
- #42: Change → Fix (+1 Fix, -1 Change)
- #62: Change → Fix (+1 Fix, -1 Change)
- #101: Chore → Fix (+1 Fix, -1 Chore)

Corrected: Breaking=2, Change=18, Fix=98, Chore=0, Docs=1, Unknown=0 → **does not add up to 120**

Let me count Agent R1's original breakdown:
- Breaking: #1, #2, #9, #18 = 4
- Change: #3,#4,#5,#6,#7,#8,#10,#11,#12,#13,#14,#15,#16,#17,#19,#20,#21,#42,#62 = 19
- Fix: #24-41,#43-61,#63-100,#102-120 = let me compute: 41-24+1=18, 61-43+1=19, 100-63+1=38, 120-102+1=19 = 94
- Chore: #101 = 1
- Docs: #22 = 1
- Change (cont): #23 = 1
Total: 4+19+1+94+1+1 = 120 ✓

After corrections:
- Breaking: #1, #2 = 2
- Change: #3,#4,#5,#6,#7,#8,#9,#10,#11,#12,#13,#14,#15,#16,#17,#18,#19,#20,#21,#23 = 20
- Fix: #24-41,#43-61,#63-100,#101,#102-120,#42,#62 = 94+3=97
- Docs: #22 = 1
Total: 2+20+97+1 = 120 ✓

**Corrected Totals: 2 Breaking, 20 Change, 97 Fix, 1 Docs = 120 items**
