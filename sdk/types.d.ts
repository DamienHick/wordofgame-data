/**
 * WordOfGame Open Datasets — Public TypeScript Definitions (MIT License)
 * Auto-generated and 100% synchronized with `latest/<locale>/{discovery,proper-nouns}.json` & `latest/release.json`.
 */

export type PartOfSpeech = "nom" | "verbe" | "adj" | "adv" | "interj" | "expr";
export type GameMode = "draw" | "mime" | "hangman" | "definition";

export type ProperNounEntityKind = "person";
export type ProperNounRealityKind = "real" | "fictional" | "mythological";
export type ProperNounEra = "ancient" | "historical" | "contemporary";
export type ProperNounGameMode = "draw" | "mime" | "hangman" | "definition" | "deduction";

export type CitizenSignalType =
  | "UNKNOWN_WORD"
  | "TOO_HARD"
  | "TOO_EASY"
  | "INAPPROPRIATE"
  | "TYPO";

export interface CategoryWeight {
  readonly id: string;
  readonly weight: number;
}

export interface GameWeights {
  readonly draw: number;
  readonly mime: number;
  readonly hangman: number;
  readonly definition: number;
}

export interface ProperNounGameWeights {
  readonly draw: number;
  readonly mime: number;
  readonly hangman: number;
  readonly definition: number;
  readonly deduction: number;
}

export interface PublicCompactDiscoveryEntry {
  readonly word_id: string;
  readonly surface_form: string;
  readonly part_of_speech: PartOfSpeech;
  readonly primary_category: string;
  readonly categories: readonly CategoryWeight[];
  readonly age_min: number;
  readonly age_max: number;
  readonly school_level: string;
  readonly concreteness: number;
  readonly orthography_difficulty: number;
  readonly game_weights: GameWeights;
  readonly source_id: string;
}

export interface PublicCompactProperNounEntry {
  readonly word_id: string;
  readonly surface_form: string;
  readonly aliases?: readonly string[];
  readonly entity_kind: ProperNounEntityKind;
  readonly reality_kind: ProperNounRealityKind;
  readonly era: ProperNounEra;
  readonly primary_category: string;
  readonly categories: readonly CategoryWeight[];
  readonly age_min: number;
  readonly age_max: number;
  readonly school_level: string;
  readonly popularity: number;
  readonly orthography_difficulty: number;
  readonly game_weights: ProperNounGameWeights;
  readonly source_id: string;
}

export interface ReleaseLocaleStats {
  readonly language: string;
  readonly discovery_count: number;
  readonly verify_only_count: number;
  readonly total_entries: number;
  readonly unique_surface_forms: number;
  readonly proper_nouns_count: number;
}

export interface PublicReleaseManifest {
  readonly release_id: string;
  readonly created_at: string;
  readonly repository: string;
  readonly default_locale: string;
  readonly languages_included: readonly string[];
  readonly locales_included: readonly string[];
  readonly source_ids: readonly string[];
  readonly data_license: "CC-BY-SA-4.0";
  readonly sdk_license: "MIT";
  readonly checksums: Readonly<Record<string, string>>;
  readonly release_asset_checksums: Readonly<Record<string, string>>;
  readonly stats_by_locale: Readonly<Record<string, ReleaseLocaleStats>>;
}

export interface DiscoveryFilterOptions {
  readonly age?: number;
  readonly categoryId?: string;
  readonly minCategoryWeight?: number;
  readonly gameMode?: GameMode;
  readonly minGameWeight?: number;
  readonly minConcreteness?: number;
  readonly maxOrthographyDifficulty?: number;
}

export interface ProperNounFilterOptions {
  readonly age?: number;
  readonly entityKind?: ProperNounEntityKind;
  readonly realityKind?: ProperNounRealityKind;
  readonly era?: ProperNounEra;
  readonly categoryId?: string;
  readonly minCategoryWeight?: number;
  readonly gameMode?: ProperNounGameMode;
  readonly minGameWeight?: number;
  readonly minPopularity?: number;
  readonly maxOrthographyDifficulty?: number;
}

export interface WordVerifierOptions {
  /**
   * When false (the default for Scrabble / Boggle / Motus / Wordle A-Z grids),
   * accents and ligatures are folded ("rale" matches "râle", "coeur" matches "cœur").
   * Set true for strict spelling / dictation games requiring exact diacritics.
   */
  readonly strictAccents?: boolean;
}

export interface CitizenSignalPayload {
  readonly release_id: string;
  readonly language: string;
  readonly locale: string;
  readonly word_id: string;
  readonly signal_type: CitizenSignalType;
  readonly player_token: string;
}

export interface SubmitCitizenSignalResult {
  readonly status: "sent" | "queued_offline";
  readonly payload: CitizenSignalPayload;
  readonly httpStatus?: number;
}
