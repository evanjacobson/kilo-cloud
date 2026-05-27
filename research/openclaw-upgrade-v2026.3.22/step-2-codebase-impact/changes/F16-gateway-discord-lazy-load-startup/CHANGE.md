# F16: Gateway/Discord: load only configured plugins; lazy-load Discord runtime

**Area**: Gateway
**Impact**: POSSIBLE

## Verbatim Release Note

Gateway/Discord startup: load only configured channel plugins during gateway boot, and lazy-load Discord provider/session runtime setup so startup stops importing unrelated providers and trims cold-start delay.
