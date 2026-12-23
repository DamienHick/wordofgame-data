/**
 * WordOfGame — Lightweight Lexicon Loader & Filter SDK (MIT License)
 * Zero-dependency universal ESM helper (Browser WebCrypto & Node.js 20+).
 */

export const DEFAULT_RAW_BASE_URL = "https://raw.githubusercontent.com/DamienHick/wordofgame-data/main/latest";

function bytesToHex(bytes) {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function computeSha256Hex(textOrBytes) {
  const data =
    typeof textOrBytes === "string"
      ? new TextEncoder().encode(textOrBytes)
      : new Uint8Array(textOrBytes);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", data);
  return bytesToHex(new Uint8Array(digest));
}

export function normalizeLookupWord(word, locale) {
  const lang = String(locale || "fr").split("-")[0] || "fr";
  return String(word).normalize("NFC").trim().toLocaleLowerCase(lang);
}

export function foldAccentsAndLigatures(word, locale = "fr-FR") {
  const lang = String(locale || "fr").split("-")[0] || "fr";
  return String(word)
    .normalize("NFC")
    .trim()
    .toLocaleLowerCase(lang)
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(/\p{M}+/gu, "");
}

export function normalizeProperNounGuess(input, locale = "fr-FR") {
  const lang = String(locale || "fr").split("-")[0] || "fr";
  return String(input)
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .toLocaleLowerCase(lang)
    .replace(/['’`\-_.,]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function filterDiscoveryWords(entries, options = {}) {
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

export function pickRandomDiscoveryWord(entries, options = {}, rng = Math.random) {
  const pool = filterDiscoveryWords(entries, options);
  if (pool.length === 0) return null;
  const index = Math.floor(rng() * pool.length);
  return pool[index] ?? null;
}

export function filterProperNouns(entries, options = {}) {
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

export function pickRandomProperNoun(entries, options = {}, rng = Math.random) {
  const pool = filterProperNouns(entries, options);
  if (pool.length === 0) return null;
  const index = Math.floor(rng() * pool.length);
  return pool[index] ?? null;
}

export function matchesProperNounAnswer(entry, playerGuess, locale = "fr-FR") {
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

export function createFastWordVerifier(verifyTxtContent, locale, options = {}) {
  const strictAccents = options.strictAccents === true;
  const validSet = new Set();
  for (const line of String(verifyTxtContent).split("\n")) {
    const trimmed = line.trim();
    if (trimmed.length > 0) {
      validSet.add(
        strictAccents ? trimmed.normalize("NFC") : foldAccentsAndLigatures(trimmed, locale),
      );
    }
  }
  return (candidateWord) => {
    const norm = strictAccents
      ? normalizeLookupWord(candidateWord, locale)
      : foldAccentsAndLigatures(candidateWord, locale);
    return norm.length > 0 && validSet.has(norm);
  };
}

export async function fetchAndVerifyTextArtifact(
  manifest,
  relativePath,
  baseUrl = DEFAULT_RAW_BASE_URL,
) {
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
