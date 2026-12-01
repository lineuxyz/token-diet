---
paths:
  - "src/http/**/*.ts"
---

# HTTP handlers

- One handler per file in `src/http/routes/`.
- Handlers call exactly one module service; no SQL in handlers.
- Every handler has an integration test that hits the real route.
