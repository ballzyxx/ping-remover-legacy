# Ping-Remover Legacy — Changelog

## 1.0.5 (2026-12-06)

### Changed
- **Valkyrie 2nd dodge near instant** — this server now lets the next skill (the 2nd dodge included) start 150 (raw) into either dodge, 100 ms at speed 1.5 (was 700, 467 ms). `libs/custom_plugins/valkyrie_evasion.js` uses the new value for both dodges, so a 2nd dodge pressed from 100 ms goes through. Before that point it is still refused, like the server does.

## 1.0.4 (2026-12-06)

### Changed
- **Valkyrie Evasion (dodge) speed 1.5** — this server now plays both dodges (14-0 and 14-1) at speed 1.5 instead of 1.2, for Castanic and Elin. `libs/custom_plugins/valkyrie_evasion.js` scales every time value of the two dodges by 1.2 / 1.5 and sets their speed to 1.5:
  - next skill or next dodge at 467 ms (was 583 ms);
  - walk-out and animation end at 667 ms (was 833 ms).
  - The other dodge rules from 1.0.1 stay: a dodge pressed during a dodge waits for that point, and the 1st dodge counts the 4 s cooldown of the base skill (14-99).

### Fixed
- **Valkyrie cooldowns** — new plain-JS plugin `libs/custom_plugins/valkyrie_cooldowns.js`. The skill data had longer cooldowns than this server for two skills, for Castanic and Elin:
  - Titansbane: 380 s → 360 s;
  - Godsfall: 262 s → 240 s.
  - Only data that still has the old value is changed.

### Checked
- With the three Valkyrie plugins, every Castanic and Elin Valkyrie skill (907 entries each) matches the server's `UserSkillData` in speed, next-skill and cancel times, walk-out time and cooldown.

## 1.0.3 (2026-12-03)

### Changed
- **Update servers** — GitHub raw is now first and jsDelivr is the backup. jsDelivr's `@main` copy kept serving the 1.0.1 `manifest.json` next to the 1.0.2 files, even after cache purges, so Toolbox refused `module.json` and `CHANGELOG.md` ("Downloaded file doesn't match hash"). Toolbox only moves to the next server when the manifest itself can't be downloaded, so the first server has to be the one that is always current.

## 1.0.2 (2026-12-03)

### Fixed
- **Valkyrie Runeburst** — the skill data played it at speed 1.4, but this server runs it at 1.0, so the next skill showed up to ~340 ms before the server would take it. New plain-JS plugin `libs/custom_plugins/valkyrie_runeburst.js` stretches Runeburst's time values (cancel times, length, hit times, cooldown and buff delays) by 1.4 and sets its speed to 1.0, only for data that still has 1.4. All 84 Runeburst entries now match the server for Castanic and Elin.

### Checked
- Every class and race's cancel times compared with the server's `UserSkillData`. Apart from Evasion (1.0.1) and Runeburst, they match. The server file has older copies of Cyclone XI and Savage Strike inside XML comments; the live ones match the mod.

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
