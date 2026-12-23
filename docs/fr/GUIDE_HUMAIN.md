# 🇫🇷 Guide Développeur & Créateur de Jeux — `wordofgame-data`

Bienvenue ! Ce dépôt met gratuitement à votre disposition des **dictionnaires de jeux multilingues, légers et vérifiés par SHA-256**, prêts à être intégrés en **5 minutes** dans vos jeux Web/TypeScript (comme `worldofgame`), mobiles, Unity ou Godot.

> **Philosophie clé (Légèreté maximale)** : Chaque langue/région (`fr-FR`, `fr-BE`, `en-US`...) est **100% autonome**. Ces fichiers sont conçus pour jouer dans chaque langue, pas pour traduire mot-à-mot d'une langue à l'autre — ce qui divise par **~15× à 20×** la taille des fichiers à télécharger !

---

## 1. Quel fichier charger pour votre jeu ? (En 30 secondes)

| Votre type de jeu | Fichier à utiliser (par locale) | Contenu & Poids |
| :--- | :--- | :--- |
| **Dessin (Pictionary), Mime, Pendu, Définitions, Quiz enfants** | `latest/<locale>/discovery.json` | Uniquement des **mots simples (lemmes)** qualifiés par âge (`age_min`/`age_max`), niveau scolaire, concrétude, catégories pondérées et score par jeu (`draw`, `mime`, `hangman`, `definition`). **0 verbe conjugué parasite !** |
| **Scrabble, Boggle, Motus/Wordle, Mots croisés** | `latest/<locale>/verify.txt` | Liste pure triée (**1 mot par ligne**, UTF-8 NFC minuscule) contenant tous les mots valides **+ toutes leurs conjugaisons, pluriels et accords féminins**. Ultra-rapide en `new Set()`. |
| **Menu de choix des thèmes du jeu** | `latest/<locale>/categories.json` | Dictionnaire léger `{ "cat:animals": "Animaux", "cat:vehicles": "Véhicules & Transports" }`. |
| **Mise à jour & Cache Hors-Ligne** | `latest/release.json` | Version active (`release_id`), statistiques par langue et empreintes **SHA-256** de sécurité. |

---

## 2. Recette #1 (Recommandée) — Web / TypeScript / React / Vite / PWA

Copiez simplement le dossier [`sdk/`](../../sdk/) (licence **MIT**, **0 dépendance**) dans votre projet Web/TypeScript :

```ts
import {
  DEFAULT_RAW_BASE_URL,
  createFastWordVerifier,
  fetchAndVerifyTextArtifact,
  pickRandomDiscoveryWord,
} from "./sdk/lexicon-client";
import type { PublicCompactDiscoveryEntry, PublicReleaseManifest } from "./sdk/types";

// 1. Chargement et vérification cryptographique SHA-256 d'une locale (ex: "fr-FR" ou "fr-BE")
const manifest: PublicReleaseManifest = await fetch(`${DEFAULT_RAW_BASE_URL}/release.json`).then((r) => r.json());

const [discoveryRaw, verifyRaw, categoriesRaw] = await Promise.all([
  fetchAndVerifyTextArtifact(manifest, "fr-FR/discovery.json"),
  fetchAndVerifyTextArtifact(manifest, "fr-FR/verify.txt"),
  fetchAndVerifyTextArtifact(manifest, "fr-FR/categories.json"),
]);

const discoveryWords: PublicCompactDiscoveryEntry[] = JSON.parse(discoveryRaw);
const categories: Record<string, string> = JSON.parse(categoriesRaw);
const isValidScrabbleWord = createFastWordVerifier(verifyRaw, "fr-FR");

// 2. Tirer un mot à dessiner pour un enfant de 8 ans (catégorie Animaux)
const secretWord = pickRandomDiscoveryWord(discoveryWords, {
  age: 8,
  categoryId: "cat:animals",
  gameMode: "draw",
  minGameWeight: 0.8,
});

// 3. Vérifier instantanément (< 0.01 ms) un mot fléchi joué au Boggle/Scrabble
console.log(isValidScrabbleWord("TROTTINETTES")); // true (gère majuscules & accents NFC !)
console.log(isValidScrabbleWord("MANGEAIENT"));   // true
```

---

## 3. Recette #2 — Bouton « Mot trop dur / inconnu » 100% Conforme RGPD & Mineurs

Le SDK [`sdk/feedback-client.ts`](../../sdk/feedback-client.ts) fonctionne en **mode Offline-First** :
- Il génère un `device_salt` aléatoire stocké **uniquement sur l'appareil** (jamais envoyé sur Internet).
- Il calcule `player_token = HMAC_SHA256(device_salt, word_id + release_id)` : **le jeton change à chaque mot**, il est donc mathématiquement impossible de pister un enfant d'un mot à l'autre !
- **Zéro erreur réseau** : tant que vous ne renseignez pas votre propre `endpointUrl` (ou en attendant le collecteur communautaire WordOfGame V1.1), `submitOrQueueCitizenSignal` prépare/met en file locale le signal sans aucun appel réseau en échec.

```ts
import { generateLocalDeviceSalt, submitOrQueueCitizenSignal } from "./sdk/feedback-client";

const salt = localStorage.getItem("wog_salt") ?? (() => {
  const s = generateLocalDeviceSalt();
  localStorage.setItem("wog_salt", s);
  return s;
})();

await submitOrQueueCitizenSignal({
  deviceSalt: salt,
  releaseId: manifest.release_id,
  language: "fr",
  locale: "fr-FR",
  wordId: "fr:nom:trottinette",
  signalType: "TOO_HARD",
  // endpointUrl: "https://votre-api-optionnelle.exemple/signals", // Optionnel !
});
```

---

## 4. Recette #3 — Godot (GDScript) & Unity (C#) en 4 Lignes

- **Vérification Scrabble/Boggle** : Téléchargez ou embarquez `https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/fr-FR/verify.txt`, découpez par `\n` dans un `HashSet<string>` (C#) ou `Dictionary` (GDScript), et normalisez la saisie joueur en minuscule Unicode **NFC** (`input.Normalize(NormalizationForm.FormC).ToLowerInvariant()`).
- **Jeux à indices** : Parsez `latest/fr-FR/discovery.json` en suivant le schéma [`schemas/discovery-entry.schema.json`](../../schemas/discovery-entry.schema.json).

---

## 5. Vous utilisez un Assistant IA (Cursor, Claude, Antigravity, Copilot) ?

1. Donnez-lui simplement l'URL de [`llms.txt`](../../llms.txt) ou [`docs/AI_AGENT_GUIDE.md`](../AI_AGENT_GUIDE.md),
2. Ou copiez directement le dossier [`skills/wordofgame-consumer/`](../../skills/wordofgame-consumer/SKILL.md) dans le dossier `.agents/skills/` de votre jeu !

---

## 6. Checklist Légale Express (`CC-BY-SA 4.0` & `MIT`)
- ✅ **Gratuit pour tous vos jeux** (gratuits comme commerciaux).
- ✅ **Code `sdk/`** sous licence **MIT** (aucune contrainte).
- ✅ **Dictionnaires `latest/`** sous **CC-BY-SA 4.0** : ajoutez simplement dans l'écran *Crédits / À propos* de votre jeu :
  *« Données lexicales : WordOfGame (DamienHick/wordofgame-data, CC-BY-SA 4.0 — sources : Wiktionary / WordOfGame Curated). »*
