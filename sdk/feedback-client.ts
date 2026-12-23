/**
 * WordOfGame — Open Citizen Feedback Client SDK (MIT License)
 * Offline-First by Default: NEVER triggers network errors when no `endpointUrl` is configured.
 * Implements GDPR / Minors Privacy-by-Design unlinkable HMAC-SHA256 player tokens.
 */

import type {
  CitizenSignalPayload,
  CitizenSignalType,
  SubmitCitizenSignalResult,
} from "./types.d.ts";

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Generates a 256-bit random salt to store ONLY locally on the player's device (e.g. localStorage).
 * NEVER transmit `deviceSalt` over the network.
 */
export function generateLocalDeviceSalt(): string {
  const buf = new Uint8Array(32);
  globalThis.crypto.getRandomValues(buf);
  return bytesToHex(buf);
}

/**
 * Derives an unlinkable per-(word, release) token:
 * `player_token = HMAC_SHA256(device_salt, word_id + release_id)`
 */
export async function derivePlayerToken(
  deviceSalt: string,
  wordId: string,
  releaseId: string,
): Promise<string> {
  if (!deviceSalt || deviceSalt.length < 16) {
    throw new Error("deviceSalt must be at least 16 characters.");
  }
  const enc = new TextEncoder();
  const key = await globalThis.crypto.subtle.importKey(
    "raw",
    enc.encode(deviceSalt),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await globalThis.crypto.subtle.sign(
    "HMAC",
    key,
    enc.encode(wordId + releaseId),
  );
  return bytesToHex(new Uint8Array(sig));
}

export async function buildCitizenSignalPayload(params: {
  readonly deviceSalt: string;
  readonly releaseId: string;
  readonly language: string;
  readonly locale: string;
  readonly wordId: string;
  readonly signalType: CitizenSignalType;
}): Promise<CitizenSignalPayload> {
  const playerToken = await derivePlayerToken(
    params.deviceSalt,
    params.wordId,
    params.releaseId,
  );
  return {
    release_id: params.releaseId,
    language: params.language,
    locale: params.locale,
    word_id: params.wordId,
    signal_type: params.signalType,
    player_token: playerToken,
  };
}

/**
 * Offline-First Signal Submitter:
 * - If `endpointUrl` is provided (self-hosted collector or future WordOfGame V1.1 endpoint), POSTs JSON.
 * - If `endpointUrl` is omitted/empty, performs ZERO network request (zero DNS/console error!),
 *   invokes optional `onOfflineQueue(payload)`, and returns `{ status: "queued_offline", payload }`.
 */
export async function submitOrQueueCitizenSignal(params: {
  readonly deviceSalt: string;
  readonly releaseId: string;
  readonly language: string;
  readonly locale: string;
  readonly wordId: string;
  readonly signalType: CitizenSignalType;
  readonly endpointUrl?: string;
  readonly appToken?: string;
  readonly onOfflineQueue?: (payload: CitizenSignalPayload) => void;
}): Promise<SubmitCitizenSignalResult> {
  const payload = await buildCitizenSignalPayload(params);

  if (!params.endpointUrl || params.endpointUrl.trim().length === 0) {
    params.onOfflineQueue?.(payload);
    return { status: "queued_offline", payload };
  }

  const headers: Record<string, string> = { "content-type": "application/json" };
  if (params.appToken) {
    headers["x-wordofgame-app-token"] = params.appToken;
  }

  const res = await fetch(params.endpointUrl, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });

  return {
    status: "sent",
    payload,
    httpStatus: res.status,
  };
}
