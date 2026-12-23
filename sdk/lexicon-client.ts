/**
 * WordOfGame — Lightweight Lexicon Loader & Filter SDK (MIT License)
 * Zero-dependency universal helper for Web / TypeScript / PWA / Node.js 20+ (tailored for worldofgame).
 * - Verifies SHA-256 integrity via WebCrypto against `release.json`
 * - Normalizes accents & case (Unicode NFC + locale lowercase)
 * - Filters common Discovery words (`<locale>/discovery.json`)
 * - Filters Proper Nouns / Real & Fictional Persons (`<locale>/proper-nouns.json`) by age, popularity, reality & 5 game modes
 * - Matches player guesses against `surface_form` + `aliases` (accent/case/hyphen tolerant)
 * - Builds O(1) Set verifiers for Scrabble / Boggle from `<locale>/verify.txt`
 */

import type {
  DiscoveryFilterOptions,
  ProperNounFilterOptions,
  PublicCompactDiscoveryEntry,
  PublicCompactProperNounEntry,
  PublicReleaseManifest,
  WordVerifierOptions,
} from "./types.d.ts";

export const DEFAULT_RAW_BASE_URL = "https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest";

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function computeSha256Hex(textOrBytes: string | Uint8Array): Promise<string> {
  const raw =
    typeof textOrBytes === "string"
      ? new TextEncoder().encode(textOrBytes)
      : new Uint8Array(textOrBytes);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", raw);
  return bytesToHex(new Uint8Array(digest));
}

export function normalizeLookupWord(word: string, locale: string): string {
  const lang = locale.split("-")[0] || "fr";
  return word.normalize("NFC").trim().toLocaleLowerCase(lang);
}

export function foldAccentsAndLigatures(word: string, locale: string = "fr-FR"): string {
  const lang = locale.split("-")[0] || "fr";
  return word
    .normalize("NFC")
    .trim()
    .toLocaleLowerCase(lang)
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(/\p{M}+/gu, "");
}

export function normalizeProperNounGuess(input: string, locale: string = "fr-FR"): string {
  const lang = locale.split("-")[0] || "fr";
  return input
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .toLocaleLowerCase(lang)
    .replace(/['’`\-_.,]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function filterDiscoveryWords(
  entries: readonly PublicCompactDiscoveryEntry[],
  options: DiscoveryFilterOptions = {},
): PublicCompactDiscoveryEntry[] {
  return entries.filter((entry) => {
    if (options.age !== undefined && (options.age < entry.age_min || options.age > entry.age_max)) {
      return false;
    }
    if (options.categoryId !== undefined) {
      const minW = options.minCategoryWeight ?? 0.0001;
      const hit = entry.categories.some((c) => c.id === options.categoryId && c.weight >= minW);
      if (!hit) return false;
    }
    if (options.gameMode !== undefined) {
      const minGW = options.minGameWeight ?? 0.5;
      if (entry.game_weights[options.gameMode] < minGW) return false;
    }
    if (options.minConcreteness !== undefined && entry.concreteness < options.minConcreteness) {
      return false;
    }
    if (
      options.maxOrthographyDifficulty !== undefined &&
      entry.orthography_difficulty > options.maxOrthographyDifficulty
    ) {
      return false;
    }
    return true;
  });
}

export function pickRandomDiscoveryWord(
  entries: readonly PublicCompactDiscoveryEntry[],
  options: DiscoveryFilterOptions = {},
  rng: () => number = Math.random,
): PublicCompactDiscoveryEntry | null {
  const pool = filterDiscoveryWords(entries, options);
  if (pool.length === 0) return null;
  const index = Math.floor(rng() * pool.length);
  return pool[index] ?? null;
}

export function filterProperNouns(
  entries: readonly PublicCompactProperNounEntry[],
  options: ProperNounFilterOptions = {},
): PublicCompactProperNounEntry[] {
  return entries.filter((entry) => {
    if (options.age !== undefined && (options.age < entry.age_min || options.age > entry.age_max)) {
      return false;
    }
    if (options.entityKind !== undefined && entry.entity_kind !== options.entityKind) {
      return false;
    }
    if (options.realityKind !== undefined && entry.reality_kind !== options.realityKind) {
      return false;
    }
    if (options.era !== undefined && entry.era !== options.era) {
      return false;
    }
    if (options.categoryId !== undefined) {
      const minW = options.minCategoryWeight ?? 0.0001;
      const hit = entry.categories.some((c) => c.id === options.categoryId && c.weight >= minW);
      if (!hit) return false;
    }
    if (options.gameMode !== undefined) {
      const minGW = options.minGameWeight ?? 0.5;
      if (entry.game_weights[options.gameMode] < minGW) return false;
    }
    if (options.minPopularity !== undefined && entry.popularity < options.minPopularity) {
      return false;
    }
    if (
      options.maxOrthographyDifficulty !== undefined &&
      entry.orthography_difficulty > options.maxOrthographyDifficulty
    ) {
      return false;
    }
    return true;
  });
}

export function pickRandomProperNoun(
  entries: readonly PublicCompactProperNounEntry[],
  options: ProperNounFilterOptions = {},
  rng: () => number = Math.random,
): PublicCompactProperNounEntry | null {
  const pool = filterProperNouns(entries, options);
  if (pool.length === 0) return null;
  const index = Math.floor(rng() * pool.length);
  return pool[index] ?? null;
}

export function matchesProperNounAnswer(
  entry: Pick<PublicCompactProperNounEntry, "surface_form" | "aliases">,
  playerGuess: string,
  locale: string = "fr-FR",
): boolean {
  const normGuess = normalizeProperNounGuess(playerGuess, locale);
  if (normGuess.length === 0) return false;
  if (normalizeProperNounGuess(entry.surface_form, locale) === normGuess) {
    return true;
  }
  for (const alias of entry.aliases ?? []) {
    if (normalizeProperNounGuess(alias, locale) === normGuess) {
      return true;
    }
  }
  return false;
}

export function createFastWordVerifier(
  verifyTxtContent: string,
  locale: string,
  options: WordVerifierOptions = {},
): (candidateWord: string) => boolean {
  const strictAccents = options.strictAccents === true;
  const validSet = new Set<string>();
  for (const line of verifyTxtContent.split("\n")) {
    const trimmed = line.trim();
    if (trimmed.length > 0) {
      validSet.add(
        strictAccents ? trimmed.normalize("NFC") : foldAccentsAndLigatures(trimmed, locale),
      );
    }
  }
  return (candidateWord: string): boolean => {
    const norm = strictAccents
      ? normalizeLookupWord(candidateWord, locale)
      : foldAccentsAndLigatures(candidateWord, locale);
    return norm.length > 0 && validSet.has(norm);
  };
}

export async function fetchAndVerifyTextArtifact(
  manifest: PublicReleaseManifest,
  relativePath: string,
  baseUrl: string = DEFAULT_RAW_BASE_URL,
): Promise<string> {
  const expectedSha = manifest.checksums[relativePath];
  if (!expectedSha) {
    throw new Error(`Artifact '${relativePath}' is not listed in release.json checksums.`);
  }
  const res = await fetch(`${baseUrl}/${relativePath}`);
  if (!res.ok) {
    throw new Error(`Failed to download '${relativePath}': HTTP ${res.status}`);
  }
  const buf = new Uint8Array(await res.arrayBuffer());
  const actualSha = await computeSha256Hex(buf);
  if (actualSha !== expectedSha) {
    throw new Error(
      `SHA-256 integrity mismatch on '${relativePath}': expected ${expectedSha}, got ${actualSha}`,
    );
  }
  return new TextDecoder("utf-8").decode(buf);
}
