# WordOfGame — Open Multilingual Game Dictionaries (`wordofgame-data`)

**[🇫🇷 Guide Développeur (Français)](./docs/fr/GUIDE_HUMAIN.md)** · **[🇬🇧 Developer Guide (English)](./docs/en/HUMAN_GUIDE.md)** · **[🤖 AI Agent Guide](./docs/AI_AGENT_GUIDE.md)** · **[🧠 Consumer SKILL.md](./skills/wordofgame-consumer/SKILL.md)** · **[📐 JSON Schemas](./schemas/)** · **[⚡ MIT TypeScript/JS SDK](./sdk/)**

---

Ultra-lightweight, deterministic, SHA-256 sealed multilingual dictionaries built for word and party games:
1. **Common-Word Discovery Games** (`latest/<locale>/discovery.json` — age-qualified lemmas, weighted categories & per-mechanic `game_weights`, zero conjugated verb pollution),
2. **Proper-Noun Discovery Games** (`latest/<locale>/proper-nouns.json` — age- and popularity-qualified real, fictional & mythological persons with aliases & 5 game weights for *Time's Up*, *Who Am I?*, Charades, Trivia & Proper-Noun Hangman),
3. **Orthographic Verification Games** (`latest/<locale>/verify.txt` — sorted UTF-8 NFC word list covering common base words + conjugated verbs, noun plurals & adjective agreements for Scrabble / Boggle, **strictly free of proper nouns**).

> **Current Release**: `v0.3.0` (`2026-12-23T18:47:10.207Z`) · **Manifest**: [`latest/release.json`](https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/release.json)
> **Data License**: [`CC-BY-SA 4.0`](./LICENSE) · **SDK & AI Skill License**: [`MIT`](./LICENSE)
> **Monolingual Sovereignty**: Each locale is 100% independent (zero cross-language word translation mapping).

---

## Available Locales (`latest/`)

| Locale (BCP 47) | Common Lemmas | Proper Nouns (Persons) | Scrabble/Boggle Forms | Common Discovery | Proper Nouns (Persons) | Verification Set | Theme Labels (24) |
| :--- | :---: | :---: | :---: | :--- | :--- | :--- | :--- |
| `en-US` | **5005** | **1650** | **290857** | [`en-US/discovery.json`](https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/en-US/discovery.json) | [`en-US/proper-nouns.json`](https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/en-US/proper-nouns.json) | [`en-US/verify.txt`](https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/en-US/verify.txt) | [`en-US/categories.json`](https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/en-US/categories.json) |
| `fr-BE` | **5029** | **1650** | **394652** | [`fr-BE/discovery.json`](https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/fr-BE/discovery.json) | [`fr-BE/proper-nouns.json`](https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/fr-BE/proper-nouns.json) | [`fr-BE/verify.txt`](https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/fr-BE/verify.txt) | [`fr-BE/categories.json`](https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/fr-BE/categories.json) |
| `fr-FR` | **5003** | **1650** | **394344** | [`fr-FR/discovery.json`](https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/fr-FR/discovery.json) | [`fr-FR/proper-nouns.json`](https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/fr-FR/proper-nouns.json) | [`fr-FR/verify.txt`](https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/fr-FR/verify.txt) | [`fr-FR/categories.json`](https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/fr-FR/categories.json) |

---

## Quick Start (Humans & AI Agents)

- **Human Developers**: Read the 5-minute copy-paste recipes in **[🇫🇷 Français](./docs/fr/GUIDE_HUMAIN.md)** or **[🇬🇧 English](./docs/en/HUMAN_GUIDE.md)** (Web/TypeScript, PWA offline SHA-256 cache, *Time's Up / Who Am I?* proper-noun filtering, Unity C#, Godot, GDPR child-safe feedback).
- **AI Coding Assistants (Antigravity, Cursor, Claude Code, Copilot)**: Read [`llms.txt`](./llms.txt) or copy [`skills/wordofgame-consumer/SKILL.md`](./skills/wordofgame-consumer/SKILL.md) directly into your game repository!
- **Suggest a Word, Person, or Report an Issue**: Open a structured [**GitHub Issue**](https://github.com/DamienHick/wordofgame-data/issues/new/choose) (direct PRs on generated files are declined to preserve SHA-256 integrity).
