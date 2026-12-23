# WordOfGame — Open Multilingual Game Dictionaries (`wordofgame-data`)

**[🇫🇷 Guide Développeur (Français)](./docs/fr/GUIDE_HUMAIN.md)** · **[🇬🇧 Developer Guide (English)](./docs/en/HUMAN_GUIDE.md)** · **[🤖 AI Agent Guide](./docs/AI_AGENT_GUIDE.md)** · **[🧠 Consumer SKILL.md](./skills/wordofgame-consumer/SKILL.md)** · **[📐 JSON Schemas](./schemas/)** · **[⚡ MIT TypeScript/JS SDK](./sdk/)**

---

Ultra-lightweight, deterministic, SHA-256 sealed multilingual dictionaries built for word games:
1. **Discovery & Clue Games** (`latest/<locale>/discovery.json` — age-qualified lemmas, weighted categories & per-mechanic `game_weights`, zero conjugated verb pollution),
2. **Orthographic Verification Games** (`latest/<locale>/verify.txt` — sorted UTF-8 NFC word list covering base words + conjugated verbs, noun plurals & adjective agreements for Scrabble / Boggle).

> **Current Release**: `v0.1.0` (`2026-12-23T13:29:26.922Z`) · **Manifest**: [`latest/release.json`](https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/release.json)
> **Data License**: [`CC-BY-SA 4.0`](./LICENSE) · **SDK & AI Skill License**: [`MIT`](./LICENSE)
> **Monolingual Sovereignty**: Each locale is 100% independent (zero cross-language word translation mapping).

---

## Available Locales (`latest/`)

| Locale (BCP 47) | Discovery Lemmas | Unfolded Inflections | Unique Valid Words | Discovery Prompts (JSON) | Verification Set (TXT) | Theme Labels (JSON) |
| :--- | :---: | :---: | :---: | :--- | :--- | :--- |
| `en-US` | **3007** | **4608** | **6967** | [`en-US/discovery.json`](https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/en-US/discovery.json) | [`en-US/verify.txt`](https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/en-US/verify.txt) | [`en-US/categories.json`](https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/en-US/categories.json) |
| `fr-BE` | **2031** | **15656** | **17162** | [`fr-BE/discovery.json`](https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/fr-BE/discovery.json) | [`fr-BE/verify.txt`](https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/fr-BE/verify.txt) | [`fr-BE/categories.json`](https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/fr-BE/categories.json) |
| `fr-FR` | **3003** | **22144** | **24264** | [`fr-FR/discovery.json`](https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/fr-FR/discovery.json) | [`fr-FR/verify.txt`](https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/fr-FR/verify.txt) | [`fr-FR/categories.json`](https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/fr-FR/categories.json) |

---

## Quick Start (Humans & AI Agents)

- **Human Developers**: Read the 5-minute copy-paste recipes in **[🇫🇷 Français](./docs/fr/GUIDE_HUMAIN.md)** or **[🇬🇧 English](./docs/en/HUMAN_GUIDE.md)** (Web/TypeScript, PWA offline SHA-256 cache, Unity C#, Godot, GDPR child-safe feedback).
- **AI Coding Assistants (Antigravity, Cursor, Claude Code, Copilot)**: Read [`llms.txt`](./llms.txt) or copy [`skills/wordofgame-consumer/SKILL.md`](./skills/wordofgame-consumer/SKILL.md) directly into your game repository!
- **Suggest a Word or Report an Issue**: Open a structured [**GitHub Issue**](https://github.com/DamienHick/wordofgame-data/issues/new/choose) (direct PRs on generated files are declined to preserve SHA-256 integrity).
