---
name: wordofgame-consumer
description: >-
  Integrates WordOfGame open multilingual dictionaries (DamienHick/wordofgame-data) into Web/TypeScript, mobile,
  Unity, or Godot word games: discovery word filtering by age/category/game_weights, O(1) Scrabble/Boggle
  orthographic verification with Unicode NFC normalization, SHA-256 offline caching, and Offline-First
  GDPR/minors-safe HMAC-SHA256 citizen feedback.
---

# Skill: WordOfGame Lexicon Consumer (`DamienHick/wordofgame-data`)

Use this skill whenever integrating, updating, caching, or querying dictionaries from **`DamienHick/wordofgame-data`**.

## 1. Artifact Layout (`https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/`)
- `release.json`: Global manifest (`release_id`, `locales_included`, `source_ids`, `checksums`).
- `<locale>/categories.json`: Key-value map `{ "cat:vehicles": "Véhicules & Transports", ... }`.
- `<locale>/discovery.json`: Array of `PublicCompactDiscoveryEntry` (canonical lemmas ONLY).
- `<locale>/verify.txt`: Sorted UTF-8 NFC word list (1 word/line: lemmas + all conjugated/plural/gender inflections).

## 2. Implementation Procedure
1. **Select the exact file for the mechanic**:
   - Clue / Kids / Quiz games -> `<locale>/discovery.json` filtered by `age_min <= playerAge <= age_max` and `game_weights[mode]`. **Never** draw random prompts from `verify.txt`.
   - Spelling / Letter games (Scrabble, Boggle) -> `<locale>/verify.txt` loaded into an in-memory `Set<string>`.
   - **Never attempt cross-language word translation**: each locale is independent with zero word-to-word mapping.
2. **Verify SHA-256 & Normalize Unicode NFC**:
   - Reuse `sdk/lexicon-client.ts` (MIT) to validate downloaded bytes against `manifest.checksums["<locale>/<file>"]` before persisting in IndexedDB / cache.
   - Normalize player guesses via `word.normalize("NFC").trim().toLocaleLowerCase(lang)`.
3. **Wire Offline-First Citizen Feedback (GDPR / Minors Safe)**:
   - Reuse `sdk/feedback-client.ts` (MIT): store `device_salt` in `localStorage` only, derive `player_token = HMAC_SHA256(device_salt, word_id + release_id)`, and call `submitOrQueueCitizenSignal`. Leave `endpointUrl` undefined if the game has no backend collector yet (zero network errors).
4. **Check Attribution**:
   - Ensure the game's Credits screen attributes `WordOfGame (DamienHick/wordofgame-data — CC-BY-SA 4.0)` and `manifest.source_ids`.
