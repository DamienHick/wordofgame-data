# AI Agent Integration Guide — `DamienHick/wordofgame-data`

This concise specification is written for AI coding agents (Antigravity, Cursor, Claude Code, GitHub Copilot, Codex) integrating **WordOfGame** dictionaries into a consumer game (such as `worldofgame`).

---

## 1. Repository Purpose & Strict Non-Goals
- **What this is**: Per-locale, cold-compiled game dictionaries separated by gameplay purpose (`<locale>/discovery.json` vs `<locale>/verify.txt`), plus a translated theme dictionary (`<locale>/categories.json`) and an Offline-First GDPR-safe feedback SDK (`sdk/`).
- **What this is NOT**: A bilingual translation dictionary. **There is zero word-to-word translation mapping across languages.** Never attempt to join `fr-FR` and `en-US` words by index, slug, or meaning.

---

## 2. Which Artifact Must the Game Load?

| Gameplay Mechanic | File to Fetch | Format & Lookup Complexity |
| :--- | :--- | :--- |
| **Drawing, Mime, Hangman, Definition, Kids Quiz** | `https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/<locale>/discovery.json` | JSON array of `PublicCompactDiscoveryEntry` (lemmas only, qualified by `age_min`/`age_max`, `categories`, `concreteness`, `game_weights`). |
| **Scrabble, Boggle, Wordle, Crossword Spelling Check** | `https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/<locale>/verify.txt` | Newline-delimited UTF-8 **NFC** lowercase words (includes lemmas + conjugated verbs + noun plurals + adjective agreements). Load into `new Set()` for `O(1)` checks. |
| **Category Menu Labels** | `https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/<locale>/categories.json` | JSON map `{ "cat:animals": "Animaux", ... }`. |
| **Version & SHA-256 Cache Integrity** | `https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/release.json` | `PublicReleaseManifest` (`release_id`, `checksums["<locale>/<file>"]`). |

---

## 3. Five Mandatory Rules (Zero-Bug Implementation)

1. **No Inflection Pollution**: Never expose `<locale>/verify.txt` to a random word picker for clue games.
2. **Unicode NFC Normalization**: Accented words in `verify.txt` are normalized to **Unicode NFC** lowercase. Always normalize player keyboard input via `input.normalize("NFC").trim().toLocaleLowerCase(locale.split("-")[0])`, or use `createFastWordVerifier` from `sdk/lexicon-client.ts`.
3. **SHA-256 Cache Verification**: When caching dictionaries in IndexedDB / localStorage / filesystem, compare the WebCrypto SHA-256 hash of downloaded bytes against `release.json -> checksums["<locale>/discovery.json"]`.
4. **Offline-First Citizen Feedback (Zero Network Errors)**:
   - Generate `device_salt` (32 random bytes hex) once per device and keep it **strictly local** (never send `device_salt` over HTTP).
   - Compute `player_token = HMAC_SHA256(device_salt, word_id + release_id)`.
   - Use `submitOrQueueCitizenSignal` from `sdk/feedback-client.ts`: if the host game has not configured an `endpointUrl` yet, it queues/returns the valid payload locally **without throwing network errors**.
5. **License Attribution (`CC-BY-SA 4.0`)**: Include an attribution line in the game's Credits/About screen crediting `WordOfGame (DamienHick/wordofgame-data)` and `manifest.source_ids`.

---

## 4. Recommended Drop-In TypeScript Integration (Web / PWA / Node)

Copy `sdk/types.d.ts`, `sdk/lexicon-client.ts`, and `sdk/feedback-client.ts` (MIT License) into your game project:

```ts
import {
  DEFAULT_RAW_BASE_URL,
  createFastWordVerifier,
  fetchAndVerifyTextArtifact,
  pickRandomDiscoveryWord,
} from "./sdk/lexicon-client";
import type { PublicCompactDiscoveryEntry, PublicReleaseManifest } from "./sdk/types";

export async function loadLocaleGameLexicon(locale: string) {
  const manifestRes = await fetch(`${DEFAULT_RAW_BASE_URL}/release.json`);
  const manifest = (await manifestRes.json()) as PublicReleaseManifest;

  const [categoriesJson, discoveryJson, verifyTxt] = await Promise.all([
    fetchAndVerifyTextArtifact(manifest, `${locale}/categories.json`),
    fetchAndVerifyTextArtifact(manifest, `${locale}/discovery.json`),
    fetchAndVerifyTextArtifact(manifest, `${locale}/verify.txt`),
  ]);

  const categories = JSON.parse(categoriesJson) as Record<string, string>;
  const discoveryEntries = JSON.parse(discoveryJson) as PublicCompactDiscoveryEntry[];
  const isValidWord = createFastWordVerifier(verifyTxt, locale);

  return {
    releaseId: manifest.release_id,
    categories,
    isValidWord,
    pickWordForRound: (age: number, gameMode: "draw" | "mime" | "hangman" | "definition") =>
      pickRandomDiscoveryWord(discoveryEntries, { age, gameMode, minGameWeight: 0.7 }),
  };
}
```
