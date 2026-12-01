# TypeScript style

- `strict: true` everywhere. No `any`; use `unknown` and narrow it.
- Prefer `type` aliases for unions and `interface` for object shapes that get extended.
- Exported functions declare their return type.
- No default exports in library code; named exports only.
- Errors are `Error` subclasses with a `code` field, never thrown strings.
- Use `satisfies` to check object literals against a type without widening them.
- Async functions return `Promise<Result<T, E>>` at module boundaries instead of throwing.
- Keep files under 300 lines; split by feature, not by type.
