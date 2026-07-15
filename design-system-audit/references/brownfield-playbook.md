# Brownfield Playbook

## Goal
Reduce drift while preserving the current look and minimizing regressions.

## Steps
1. Inventory existing tokens/variables and Tailwind theme entries.
2. Map existing names to normalized aliases; avoid breaking public names.
3. Add compatibility aliases where migration risk is high.
4. Replace hardcoded values in phases by component/domain.
5. Keep before/after snapshots or describe expected unchanged behavior.
6. Enforce via token audit script after each phase.

## Migration Strategy
- Phase 1: add token layers and references
- Phase 2: convert high-churn shared styles
- Phase 3: convert feature-local styles
- Phase 4: tighten audit to zero-error policy
