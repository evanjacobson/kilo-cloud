# F94: Gateway/plugins: pin runtime webhook routes to startup registry for stability

**Area**: Gateway
**Impact**: CERTAIN

## Verbatim Release Note

Gateway/plugins: pin runtime webhook routes to the gateway startup registry so channel webhooks keep working across plugin-registry churn, and make plugin auth + dispatch resolve routes from the same live HTTP-route registry.
