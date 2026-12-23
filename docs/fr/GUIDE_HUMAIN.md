# 🇫🇷 Guide Développeur & Créateur de Jeux — `wordofgame-data`

Bienvenue ! Ce dépôt met gratuitement à votre disposition des **dictionnaires de jeux multilingues, légers et vérifiés par SHA-256**, prêts à être intégrés en **5 minutes** dans vos jeux Web/TypeScript (comme `worldofgame`), mobiles, Unity ou Godot.

> **Philosophie clé (Légèreté maximale)** : Chaque langue/région (`fr-FR`, `fr-BE`, `en-US`...) est **100% autonome**. Ces fichiers sont conçus pour jouer dans chaque langue, pas pour traduire mot-à-mot d'une langue à l'autre — ce qui divise par **~15× à 20×** la taille des fichiers à télécharger !

---

## 1. Quel fichier charger pour votre jeu ? (En 30 secondes)

| Votre type de jeu | Fichier à utiliser (par locale) | Contenu & Garanties |
| :--- | :--- | :--- |
| **Mots communs : Dessin (Pictionary), Mime, Pendu, Définitions** | `latest/<locale>/discovery.json` | Uniquement des **mots communs simples (lemmes)** qualifiés par âge (`age_min`/`age_max`), niveau scolaire, concrétude, catégories pondérées et score par jeu (`draw`, `mime`, `hangman`, `definition`). **0 verbe conjugué parasite !** |
| **Personnalités & Héros : *Time's Up*, *Devine-Tête / Qui suis-je ?*, Mime, Quiz, Pendu noms propres** | `latest/<locale>/proper-nouns.json` | **1 500+ personnes réelles, fictives et mythologiques/folklore** par locale (`reality_kind: "real" \| "fictional" \| "mythological"`), classées par **âge** (`age_min`/`age_max`), **notoriété locale** (`popularity` de `0` à `1`), époque (`era`), variantes acceptées (`aliases`, ex. `"Einstein"`) et **5 poids de jeu** (incluant `deduction`). |
| **Scrabble, Boggle, Motus/Wordle, Mots croisés** | `latest/<locale>/verify.txt` | **340 000+ formes FR / 275 000+ formes EN** triées (**1 mot par ligne**, lettres pures `2..25`, vrais accents UTF-8 NFC, **toutes conjugaisons, pluriels, accords, adverbes et mots de 2 lettres**, 0 trait d'union, 0 nom propre). `createFastWordVerifier` accepte par défaut **avec ou sans accent** (`"rale"` et `"râle"`) ! |
| **Menu de choix des thèmes du jeu (24 thèmes)** | `latest/<locale>/categories.json` | Taxonomie unifiée traduite : `{ "cat:animals": "Animaux", "cat:fiction_comics_anim": "BD, Dessins Animés & Héros", ... }`. |
| **Mise à jour & Cache Hors-Ligne** | `latest/release.json` | Version active (`release_id`), statistiques par langue et empreintes **SHA-256** de sécurité. |

---

## 2. Recette #1 (Recommandée) — Web / TypeScript / React / Vite / PWA

Copiez simplement le dossier [`sdk/`](../../sdk/) (licence **MIT**, **0 dépendance**) dans votre projet Web/TypeScript :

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

// 1. Chargement à la carte et vérification cryptographique SHA-256 (ex: "fr-BE" ou "fr-FR")
const manifest: PublicReleaseManifest = await fetch(`${DEFAULT_RAW_BASE_URL}/release.json`).then((r) => r.json());

const [discoveryRaw, properNounsRaw, verifyRaw, categoriesRaw] = await Promise.all([
  fetchAndVerifyTextArtifact(manifest, "fr-BE/discovery.json"),
  fetchAndVerifyTextArtifact(manifest, "fr-BE/proper-nouns.json"),
  fetchAndVerifyTextArtifact(manifest, "fr-BE/verify.txt"),
  fetchAndVerifyTextArtifact(manifest, "fr-BE/categories.json"),
]);

const discoveryWords: PublicCompactDiscoveryEntry[] = JSON.parse(discoveryRaw);
const properNouns: PublicCompactProperNounEntry[] = JSON.parse(properNounsRaw);
const categories: Record<string, string> = JSON.parse(categoriesRaw);
const isValidScrabbleWord = createFastWordVerifier(verifyRaw, "fr-BE");

// 2. Tirer un mot commun à dessiner pour un enfant de 8 ans
const secretWord = pickRandomDiscoveryWord(discoveryWords, {
  age: 8,
  categoryId: "cat:animals",
  gameMode: "draw",
  minGameWeight: 0.8,
});

// 3. Tirer une personnalité / héros incontournable (minPopularity: 0.80 = mode Famille/Soirée)
//    pour un jeu type Time's Up ou Devine-Tête à partir de 9 ans :
const secretPerson = pickRandomProperNoun(properNouns, {
  age: 9,
  gameMode: "deduction",
  minPopularity: 0.8,
});
if (secretPerson) {
  // Valide aussi bien "Albert Einstein" que l'alias court "einstein" !
  console.log(matchesProperNounAnswer(secretPerson, "einstein", "fr-BE"));
}

// 4. Vérifier instantanément (< 0.01 ms) un mot fléchi joué au Boggle/Scrabble (0 nom propre !)
console.log(isValidScrabbleWord("SEPTANTE")); // true
```

---

## 3. Astuce Game Design sur `proper-nouns.json`
- **Mode Soirée Familiale / Grand Public** : filtrez avec `minPopularity: 0.80` pour ne tirer que des icônes universellement connues (*Astérix*, *Tintin*, *Marie Curie*, *Pikachu*, *Stromae*...).
- **Mode Quiz Culture Générale / Expert** : abaissez à `minPopularity: 0.40` pour exploiter toute la richesse encyclopédique des **1 500+ entrées par locale**.
- **Protection Enfants & Féerie** : les figures comme *Saint Nicolas*, *Père Noël* ou *Zeus* portent `reality_kind: "mythological"` (évitant d'afficher brutalement « Fictif » aux enfants de 6 ans), et les héros réservés aux tout-petits sont plafonnés en `age_max` pour ne pas tomber lors d'une partie entre adultes.
- **Pendu de Noms Propres** : les noms comportant des chiffres, initiales ou plus de 3 mots (ex. `"R2-D2"`, `"J. R. R. Tolkien"`) ont automatiquement `game_weights.hangman = 0`.

---

## 4. Recette #2 — Bouton « Mot trop dur / inconnu » 100% Conforme RGPD & Mineurs

Le SDK [`sdk/feedback-client.ts`](../../sdk/feedback-client.ts) fonctionne de la même façon pour un mot commun (`fr:nom:trottinette`) ou un nom propre (`fr:person:marie_curie`), en **mode Offline-First** (zéro erreur réseau tant qu'aucun `endpointUrl` n'est configuré).

---

## 5. Recette #3 — Godot (GDScript) & Unity (C#)

- **Vérification Scrabble/Boggle** : Chargez `https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest/fr-FR/verify.txt` dans un `HashSet<string>` en normalisant la saisie en minuscule Unicode **NFC**.
- **Jeux à indices & Personnalités** : Parsez `latest/<locale>/discovery.json` ([`schemas/discovery-entry.schema.json`](../../schemas/discovery-entry.schema.json)) et/ou `latest/<locale>/proper-nouns.json` ([`schemas/proper-noun-entry.schema.json`](../../schemas/proper-noun-entry.schema.json)).

---

## 6. Assistant IA & Checklist Légale (`CC-BY-SA 4.0` & `MIT`)
- Pointez votre assistant IA vers [`llms.txt`](../../llms.txt) ou copiez [`skills/wordofgame-consumer/SKILL.md`](../../skills/wordofgame-consumer/SKILL.md) dans `.agents/skills/`.
- **Code `sdk/`** sous licence **MIT** ; **Données `latest/`** sous **CC-BY-SA 4.0** (créditez *« Données lexicales : WordOfGame (DamienHick/wordofgame-data, CC-BY-SA 4.0 — sources : Lexique / WordNet / Wiktionary / Wikidata CC0) »*).
