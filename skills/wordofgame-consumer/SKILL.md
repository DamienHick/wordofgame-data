---
name: wordofgame-consumer
description: >-
  Integrates WordOfGame open multilingual dictionaries (DamienHick/wordofgame-data) into Web/TypeScript, mobile,
  Unity, or Godot word games: common-word discovery filtering, proper-noun (real, fictional & mythological
  persons) filtering by age/popularity/5 game modes with alias matching, O(1) Scrabble/Boggle orthographic
  verification with Unicode NFC normalization, SHA-256 offline caching, and Offline-First GDPR/minors-safe
  HMAC-SHA256 citizen feedback.
---

# Skill: WordOfGame Lexicon Consumer (`DamienHick/wordofgame-data`)

Use this skill whenever integrating, updating, caching, or querying dictionaries from **`DamienHick/wordofgame-data`**.

## 1. Artifact Layout (`https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/`)
- `release.json`: Global manifest (`release_id`, `locales_included`, `source_ids`, `checksums`, `stats_by_locale`).
- `<locale>/categories.json`: Unified 24-category map `{ "cat:vehicles": "Véhicules & Transports", "cat:fiction_comics_anim": "BD, Dessins Animés & Héros", ... }`.
- `<locale>/discovery.json`: Array of `PublicCompactDiscoveryEntry` (common canonical lemmas ONLY).
- `<locale>/proper-nouns.json`: Array of `PublicCompactProperNounEntry` (`1,500+` real, fictional & mythological persons per locale, rated by `age_min`/`age_max`, `popularity`, `era`, `aliases`, and 5 `game_weights`: `draw`, `mime`, `hangman`, `definition`, `deduction`).
- `<locale>/verify.txt`: Sorted UTF-8 NFC word list (1 word/line: common lemmas + conjugated/plural/gender inflections; **zero proper nouns**).

## 2. Implementation Procedure
1. **Select the exact file for the mechanic**:
   - Common-word Clue / Kids games -> `<locale>/discovery.json` via `filterDiscoveryWords`.
   - Celebrity / Character games (*Time's Up*, *Hedbanz / Who Am I?*, Quiz, Proper-Noun Hangman) -> `<locale>/proper-nouns.json` via `filterProperNouns` (use `minPopularity: 0.80` for family party mode, `0.40` for trivia expert mode) and validate answers via `matchesProperNounAnswer`.
   - Spelling / Letter games (Scrabble, Boggle) -> `<locale>/verify.txt` loaded into an in-memory `Set<string>` via `createFastWordVerifier`.
   - **Never attempt cross-language translation**: each locale is independent with zero word-to-word mapping.
2. **Verify SHA-256 & Normalize Unicode NFC**:
   - Reuse `sdk/lexicon-client.ts` (MIT) to validate downloaded bytes against `manifest.checksums["<locale>/<file>"]` before persisting in IndexedDB / cache.
3. **Wire Offline-First Citizen Feedback (GDPR / Minors Safe)**:
   - Reuse `sdk/feedback-client.ts` (MIT): store `device_salt` in `localStorage` only, derive `player_token = HMAC_SHA256(device_salt, word_id + release_id)`, and call `submitOrQueueCitizenSignal`.
4. **Check Attribution**:
   - Ensure the game's Credits screen attributes `WordOfGame (DamienHick/wordofgame-data — CC-BY-SA 4.0)` and `manifest.source_ids`.
