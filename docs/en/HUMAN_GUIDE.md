# 🇬🇧 Developer & Game Designer Guide — `wordofgame-data`

Welcome! This repository provides **free, ultra-lightweight, SHA-256 verified multilingual game dictionaries** ready to drop into your Web/TypeScript, mobile, Unity, or Godot games in **5 minutes**.

> **Core Design Principle (Maximum Lightness)**: Every locale (`en-US`, `fr-FR`, `fr-BE`...) is **100% self-contained**. These datasets are built to power word games within each language—never for word-by-word cross-language translation—keeping downloads **15× to 20× smaller**!

---

## 1. Which File Should Your Game Load? (30-Second Picker)

| Your Game Mechanic | File to Load (per locale) | What's Inside |
| :--- | :--- | :--- |
| **Common-Word Clue Games (Drawing, Charades, Hangman, Definitions)** | `latest/<locale>/discovery.json` | Canonical **common base lemmas only**, rated by age (`age_min`/`age_max`), school level, concreteness, weighted categories, and 4 `game_weights`. **Zero conjugated verb pollution!** |
| **Celebrity & Character Games (*Time's Up*, *Hedbanz / Who Am I?*, Charades, Trivia, Proper-Noun Hangman)** | `latest/<locale>/proper-nouns.json` | **1,500+ real, fictional & mythological/folklore persons** per locale (`reality_kind: "real" \| "fictional" \| "mythological"`), rated by **age** (`age_min`/`age_max`), **local popularity** (`0.0..1.0`), `era`, accepted short `aliases` (e.g. `"Einstein"`), and **5 `game_weights`** (incl. `deduction`). |
| **Scrabble, Boggle, Wordle, Crosswords** | `latest/<locale>/verify.txt` | **340,000+ FR / 275,000+ EN forms** sorted (**1 word per line**, pure letters `2..25`, true UTF-8 NFC accents, **all conjugations, plurals, function words & 2-letter words**, 0 hyphens, 0 proper nouns). `createFastWordVerifier` is **accent- & ligature-tolerant by default** (`"rale"` matches `"râle"`)! |
| **Unified Theme / Category Selector UI (24 themes)** | `latest/<locale>/categories.json` | Lightweight map `{ "cat:animals": "Animals", "cat:fiction_comics_anim": "Comics, Animation & Heroes", ... }`. |
| **Offline Cache & Integrity Check** | `latest/release.json` | Active `release_id`, per-locale counts, and **SHA-256** checksums. |

---

## 2. Recipe #1 — Web / TypeScript / React / Vite / PWA

Copy the zero-dependency **MIT** [`sdk/`](../../sdk/) folder into your project:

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

const manifest: PublicReleaseManifest = await fetch(`${DEFAULT_RAW_BASE_URL}/release.json`).then((r) => r.json());

const [discoveryRaw, properNounsRaw, verifyRaw] = await Promise.all([
  fetchAndVerifyTextArtifact(manifest, "en-US/discovery.json"),
  fetchAndVerifyTextArtifact(manifest, "en-US/proper-nouns.json"),
  fetchAndVerifyTextArtifact(manifest, "en-US/verify.txt"),
]);

const discoveryWords: PublicCompactDiscoveryEntry[] = JSON.parse(discoveryRaw);
const properNouns: PublicCompactProperNounEntry[] = JSON.parse(properNounsRaw);
const isValidWord = createFastWordVerifier(verifyRaw, "en-US");

// Pick a common-word drawing prompt for an 8-year-old
const prompt = pickRandomDiscoveryWord(discoveryWords, {
  age: 8,
  categoryId: "cat:animals",
  gameMode: "draw",
  minGameWeight: 0.8,
});

// Pick a famous character/person for Family Party Mode (minPopularity: 0.80)
const celebrity = pickRandomProperNoun(properNouns, {
  age: 10,
  gameMode: "deduction",
  minPopularity: 0.8,
});
if (celebrity) {
  console.log(matchesProperNounAnswer(celebrity, "sherlock", "en-US"));
}

// Check inflected Scrabble/Boggle words in O(1) (< 0.01 ms, zero proper nouns)
console.log(isValidWord("CHILDREN")); // true
```

---

## 3. Game Design Tips for `proper-nouns.json`
- **Family Party Mode vs. Expert Trivia**: Use `minPopularity: 0.80` for universally recognized icons, or `minPopularity: 0.40` for deep trivia across all **1,500+ entries per locale**.
- **Child-Safe Classification**: Folklore/myth figures (*Santa Claus*, *Zeus*, *King Arthur*) use `reality_kind: "mythological"`, toddler-only heroes have a capped `age_max` so adult game nights stay fun, and violent/criminal/divisive figures are strictly excluded.
- **Proper-Noun Hangman Safety**: Names containing digits, initials, or >3 words (e.g. `"R2-D2"`, `"J. R. R. Tolkien"`) automatically have `game_weights.hangman = 0`.

---

## 4. GDPR & Child-Safe Citizen Feedback, Engines & Attribution
- **Offline-First Feedback**: [`sdk/feedback-client.ts`](../../sdk/feedback-client.ts) works seamlessly for both common words and proper-noun `word_id`s with zero network errors when `endpointUrl` is omitted.
- **AI Coding Assistants**: Point your agent to [`llms.txt`](../../llms.txt), [`docs/AI_AGENT_GUIDE.md`](../AI_AGENT_GUIDE.md), or copy [`skills/wordofgame-consumer/SKILL.md`](../../skills/wordofgame-consumer/SKILL.md).
- **Attribution (`CC-BY-SA 4.0` & `MIT`)**: Credit *"Lexical datasets: WordOfGame (DamienHick/wordofgame-data, CC-BY-SA 4.0 — upstream sources: Open English WordNet / Lexique / Wiktionary / Wikidata CC0)."*
