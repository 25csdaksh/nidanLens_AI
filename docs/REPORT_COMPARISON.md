# Report Comparison Specification

`GET /api/v1/reports/compare?reportA=<id>&reportB=<id>`

## Rules
1. Both `reportA` and `reportB` must belong to the authenticated user (`req.user._id`).
2. Parameters are matched by `canonicalName` (case-insensitive).
3. If units differ (`unitA !== unitB`), `unitCompatible` is `false` and `difference` is `null` (never compare incompatible units).
4. If both have valid `numericValue` and compatible units, `difference = Number((valB - valA).toFixed(4))` is returned neutrally without clinical judgment.
