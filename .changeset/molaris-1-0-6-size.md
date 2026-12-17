---
---

Size note for 1.0.6 (no version bump; the version and CHANGELOG.md are maintained by hand). The full IIFE grows past the 10% gate because 1.0.6 adds m-button-select, m-range-field and m-time-field, plus the face slot on text-like fields and sortable-list padding/gap/clickable work (check the CI size report for the exact figure). Each one is self-contained, and the ESM entry stays tree-shakeable.
