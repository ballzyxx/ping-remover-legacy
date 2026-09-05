# Ping-Remover Legacy — Changelog

## 1.0.0 (2026-09-05)

### Fixed
- **Arcane Pulse** — skip charge-stage timers when the current action is already gone, and cancel the leftover timer on a new Pulse. Stops `Cannot read properties of null (reading 'stage')` when Pulse spam and PR run together.
- **Timer queue** — return instead of throwing when a leftover tick reads `.id` on an empty list.
