# Ping-Remover Legacy — Changelog

## 1.0.1 (2026-12-03)

### Fixed
- **Valkyrie Evasion (dodge)** — no more 3rd dodge on screen. New plain-JS plugin `libs/custom_plugins/valkyrie_evasion.js`, Valkyrie skill 14 only:
  - Uses this server's dodge timing: the next skill can start 700 ms in (583 ms at the dodge's 1.2 speed). The skill data said 375 ms.
  - A dodge pressed during a dodge now waits for that point too. Before, the 2nd dodge went through at any moment while its buff was up, so the server refused it and the next press showed as a 3rd dodge.
  - The 1st dodge (14-0) also counts the 4 s cooldown of the base skill (14-99), which is where the cooldown lives.

## 1.0.0 (2026-09-05)

### Fixed
- **Arcane Pulse** — skip charge-stage timers when the current action is already gone, and cancel the leftover timer on a new Pulse. Stops `Cannot read properties of null (reading 'stage')` when Pulse spam and PR run together.
- **Timer queue** — return instead of throwing when a leftover tick reads `.id` on an empty list.
