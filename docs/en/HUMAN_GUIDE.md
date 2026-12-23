# 🇬🇧 Developer & Game Designer Guide — `wordofgame-data`

Welcome! This repository provides **free, ultra-lightweight, SHA-256 verified multilingual game dictionaries** ready to drop into your Web/TypeScript, mobile, Unity, or Godot games in **5 minutes**.

> **Core Design Principle (Maximum Lightness)**: Every locale (`en-US`, `fr-FR`, `fr-BE`...) is **100% self-contained**. These datasets are built to power word games within each language—never for word-by-word cross-language translation—keeping downloads **15× to 20× smaller**!

---

## 1. Which File Should Your Game Load? (30-Second Picker)

| Your Game Mechanic | File to Load (per locale) | What's Inside |
| :--- | :--- | :--- |
| **Drawing, Charades/Mime, Hangman, Definitions, Kids Trivia** | `latest/<locale>/discovery.json` | Canonical **base lemmas only**, rated by age (`age_min`/`age_max`), school level, concreteness, weighted categories, and per-mechanic `game_weights` (`draw`, `mime`, `hangman`, `definition`). **Zero conjugated verb pollution!** |
| **Scrabble, Boggle, Wordle, Crosswords** | `latest/<locale>/verify.txt` | Sorted UTF-8 **NFC** lowercase word list (**1 word per line**) covering base words **plus all conjugated verbs, noun plurals, and adjective forms**. Load into `new Set()` for `O(1)` lookups. |
| **Theme / Category Selector UI** | `latest/<locale>/categories.json` | Lightweight map `{ "cat:animals": "Animals", "cat:vehicles": "Vehicles & Transport" }`. |
| **Offline Cache & Integrity Check** | `latest/release.json` | Active `release_id`, per-locale counts, and **SHA-256** checksums. |

---

## 2. Recipe #1 — Web / TypeScript / React / Vite / PWA

Copy the zero-dependency **MIT** [`sdk/`](../../sdk/) folder into your project:

```ts
import {
  DEFAULT_RAW_BASE_URL,
  createFastWordVerifier,
  fetchAndVerifyTextArtifact,
  pickRandomDiscoveryWord,
} from "./sdk/lexicon-client";
import type { PublicCompactDiscoveryEntry, PublicReleaseManifest } from "./sdk/types";

const manifest: PublicReleaseManifest = await fetch(`${DEFAULT_RAW_BASE_URL}/release.json`).then((r) => r.json());

const [discoveryRaw, verifyRaw] = await Promise.all([
  fetchAndVerifyTextArtifact(manifest, "en-US/discovery.json"),
  fetchAndVerifyTextArtifact(manifest, "en-US/verify.txt"),
]);

const discoveryWords: PublicCompactDiscoveryEntry[] = JSON.parse(discoveryRaw);
const isValidWord = createFastWordVerifier(verifyRaw, "en-US");

// Pick a drawing prompt for an 8-year-old
const prompt = pickRandomDiscoveryWord(discoveryWords, {
  age: 8,
  categoryId: "cat:animals",
  gameMode: "draw",
  minGameWeight: 0.8,
});

// Check inflected words in O(1) (< 0.01 ms)
console.log(isValidWord("CHILDREN")); // true
console.log(isValidWord("HAPPIEST")); // true
```

---

## 3. Recipe #2 — GDPR & Child-Safe Citizen Feedback (Offline-First)

[`sdk/feedback-client.ts`](../../sdk/feedback-client.ts) implements **Privacy by Design**:
- `device_salt` stays **100% local** on the player's device.
- `player_token = HMAC_SHA256(device_salt, word_id + release_id)` changes for every word, making cross-word tracking of minors mathematically impossible while deduplicating repeated taps.
- **Offline-First**: if you omit `endpointUrl`, `submitOrQueueCitizenSignal` performs **zero network calls** (no console/DNS errors!) and returns/queues the validated payload locally.

---

## 4. Recipe #3 — Unity (C#) & Godot (GDScript)

- **Word Verification**: Load `https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/en-US/verify.txt` into a `HashSet<string>` and normalize player guesses to lowercase Unicode **NFC** (`input.Normalize(NormalizationForm.FormC).ToLowerInvariant()`).
- **Clue Games**: Parse `latest/en-US/discovery.json` matching [`schemas/discovery-entry.schema.json`](../../schemas/discovery-entry.schema.json).

---

## 5. Coding with an AI Assistant?

Point your AI agent to [`llms.txt`](../../llms.txt), [`docs/AI_AGENT_GUIDE.md`](../AI_AGENT_GUIDE.md), or copy [`skills/wordofgame-consumer/SKILL.md`](../../skills/wordofgame-consumer/SKILL.md) into your game repo's `.agents/skills/` directory!

---

## 6. Quick Attribution Checklist (`CC-BY-SA 4.0` & `MIT`)
- ✅ Free for both commercial and non-commercial games.
- ✅ `sdk/` & `skills/` are **MIT** licensed.
- ✅ Add to your game's Credits screen:
  *"Lexical datasets: WordOfGame (DamienHick/wordofgame-data, CC-BY-SA 4.0 — upstream sources: Wiktionary / WordOfGame Curated)."*
