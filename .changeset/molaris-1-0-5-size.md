---
---

Size note for 1.0.5 (no version bump; the version and CHANGELOG.md are maintained by hand). The full IIFE grows past the 10% gate because 1.0.5 adds seven elements: m-choice, m-collapsible, m-tabs, m-tab, m-tab-panel, m-sortable-list and m-sortable-item, plus the m-card media slot and close button (up to about +25% gzip over the 1.0.3 baseline of 42352 B; check the CI size report for the exact figure). Each one is self-contained, and the ESM entry stays tree-shakeable.
