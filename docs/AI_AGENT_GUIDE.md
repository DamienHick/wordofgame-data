# AI Agent Integration Guide — `DamienHick/wordofgame-data`

This concise specification is written for AI coding agents (Antigravity, Cursor, Claude Code, GitHub Copilot, Codex) integrating **WordOfGame** dictionaries into a consumer game (such as `worldofgame`).

---

## 1. Repository Purpose & Strict Non-Goals
- **What this is**: Per-locale, cold-compiled game dictionaries separated by gameplay purpose:
  1. `<locale>/discovery.json` (common-word lemmas for clue games),
  2. `<locale>/proper-nouns.json` (real, fictional & mythological persons qualified by age, local popularity, era, aliases, and 5 game weights),
  3. `<locale>/verify.txt` (exhaustive inflected orthographic set for Scrabble/Boggle, **strictly free of proper nouns**),
  4. `<locale>/categories.json` (unified translated 24-category map) + Offline-First GDPR-safe feedback SDK (`sdk/`).
- **What this is NOT**: A bilingual translation dictionary. **There is zero word-to-word or person-to-person translation mapping across languages.** Never attempt to join `fr-FR`, `fr-BE`, and `en-US` entries by index, slug, or meaning.

---

## 2. Which Artifact Must the Game Load?

| Gameplay Mechanic | File to Fetch | Format & Lookup Complexity |
| :--- | :--- | :--- |
| **Common-Word Clue Games (Drawing, Mime, Hangman, Definitions)** | `https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/<locale>/discovery.json` | JSON array of `PublicCompactDiscoveryEntry` (common lemmas only, `age_min`/`age_max`, `concreteness`, 4 `game_weights`). |
| **Person / Character Games (*Time's Up*, *Who Am I? / Hedbanz*, Celebrity Mime, Trivia, Proper-Noun Hangman)** | `https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/<locale>/proper-nouns.json` | JSON array of `PublicCompactProperNounEntry` (`entity_kind: "person"`, `reality_kind: "real" \| "fictional" \| "mythological"`, `era`, `aliases`, `popularity`, 5 `game_weights` incl. `deduction`). |
| **Scrabble, Boggle, Wordle, Crossword Spelling Check** | `https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/<locale>/verify.txt` | Newline-delimited UTF-8 **NFC** lowercase common words (lemmas + conjugated verbs + plurals + adjective agreements; **0 proper nouns**). Load into `new Set()` for `O(1)` checks. |
| **Unified Category Menu Labels (24 themes)** | `https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/<locale>/categories.json` | JSON map `{ "cat:animals": "Animaux", "cat:fiction_comics_anim": "BD, Dessins Animés & Héros", ... }`. |
| **Version & SHA-256 Cache Integrity** | `https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/release.json` | `PublicReleaseManifest` (`release_id`, `checksums["<locale>/<file>"]`). |

---

## 3. Six Mandatory Rules (Zero-Bug Implementation)

1. **No Cross-Pollution**: Never draw clue prompts from `<locale>/verify.txt`, and never inject `<locale>/proper-nouns.json` into Scrabble/Boggle verification.
2. **Popularity & Hangman Safety on Proper Nouns**:
   - Filter `proper-nouns.json` with `minPopularity: 0.80` for casual family/party sessions, or `minPopularity: 0.40` for encyclopedic trivia.
   - Names containing digits, initials/dots, or >3 words (e.g. `"R2-D2"`, `"J. R. R. Tolkien"`) carry `game_weights.hangman === 0`; always filter by `gameMode: "hangman"` for letter-guessing games.
   - Validate typed/spoken player guesses with `matchesProperNounAnswer(entry, guess, locale)` so short names in `aliases` (e.g. `"Einstein"` for `"Albert Einstein"`) are accepted.
3. **Accent & Ligature Tolerance by Default**: `verify.txt` stores true accented UTF-8 NFC words (`râle`, `château`, `cœur`), pure alphabetic `2..25` letters (zero hyphens, zero apostrophes, zero proper nouns). `createFastWordVerifier(verifyTxt, locale)` folds accents & ligatures by default so `"rale"` and `"râle"` both match in `O(1)`; pass `{ strictAccents: true }` only for strict dictation games.
4. **SHA-256 Cache Verification**: Compare the WebCrypto SHA-256 hash of downloaded bytes against `release.json -> checksums["<locale>/<file>"]`.
5. **Offline-First Citizen Feedback (Zero Network Errors)**:
   - Keep `device_salt` **strictly local**; compute `player_token = HMAC_SHA256(device_salt, word_id + release_id)` (works identically for `fr:nom:trottinette` and `fr:person:marie_curie`).
   - Use `submitOrQueueCitizenSignal` from `sdk/feedback-client.ts`.
6. **License Attribution (`CC-BY-SA 4.0`)**: Credit `WordOfGame (DamienHick/wordofgame-data)` and `manifest.source_ids` in the game's Credits/About screen.

---

## 4. Recommended Drop-In TypeScript Integration (Web / PWA / Node)

```ts
import {
  DEFAULT_RAW_BASE_URL,
  createFastWordVerifier,
  fetchAndVerifyTextArtifact,
  matchesProperNounAnswer,
  pickRandomDiscoveryWord,
  pickRandomProperNoun,
} from "./sdk/lexicon-client";
import type {
  PublicCompactDiscoveryEntry,
  PublicCompactProperNounEntry,
  PublicReleaseManifest,
} from "./sdk/types";

export async function loadLocaleGameLexicon(locale: string) {
  const manifestRes = await fetch(`${DEFAULT_RAW_BASE_URL}/release.json`);
  const manifest = (await manifestRes.json()) as PublicReleaseManifest;

  const [categoriesJson, discoveryJson, properNounsJson, verifyTxt] = await Promise.all([
    fetchAndVerifyTextArtifact(manifest, `${locale}/categories.json`),
    fetchAndVerifyTextArtifact(manifest, `${locale}/discovery.json`),
    fetchAndVerifyTextArtifact(manifest, `${locale}/proper-nouns.json`),
    fetchAndVerifyTextArtifact(manifest, `${locale}/verify.txt`),
  ]);

  const categories = JSON.parse(categoriesJson) as Record<string, string>;
  const discoveryEntries = JSON.parse(discoveryJson) as PublicCompactDiscoveryEntry[];
  const properNouns = JSON.parse(properNounsJson) as PublicCompactProperNounEntry[];
  const isValidWord = createFastWordVerifier(verifyTxt, locale);

  return {
    releaseId: manifest.release_id,
    categories,
    isValidWord,
    pickWordForRound: (age: number, gameMode: "draw" | "mime" | "hangman" | "definition") =>
      pickRandomDiscoveryWord(discoveryEntries, { age, gameMode, minGameWeight: 0.7 }),
    pickPersonForRound: (
      age: number,
      gameMode: "draw" | "mime" | "hangman" | "definition" | "deduction",
      minPopularity = 0.8,
    ) => pickRandomProperNoun(properNouns, { age, gameMode, minPopularity, minGameWeight: 0.7 }),
    checkPersonGuess: (entry: PublicCompactProperNounEntry, guess: string) =>
      matchesProperNounAnswer(entry, guess, locale),
  };
}
```
