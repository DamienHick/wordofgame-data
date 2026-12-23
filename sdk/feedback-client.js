/**
 * WordOfGame — Open Citizen Feedback Client SDK (MIT License)
 * Offline-First ESM helper (Browser WebCrypto & Node.js 20+).
 */

function bytesToHex(bytes) {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function generateLocalDeviceSalt() {
  const buf = new Uint8Array(32);
  globalThis.crypto.getRandomValues(buf);
  return bytesToHex(buf);
}

export async function derivePlayerToken(deviceSalt, wordId, releaseId) {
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
    enc.encode(String(wordId) + String(releaseId)),
  );
  return bytesToHex(new Uint8Array(sig));
}

export async function buildCitizenSignalPayload(params) {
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

export async function submitOrQueueCitizenSignal(params) {
  const payload = await buildCitizenSignalPayload(params);

  if (!params.endpointUrl || String(params.endpointUrl).trim().length === 0) {
    if (typeof params.onOfflineQueue === "function") {
      params.onOfflineQueue(payload);
    }
    return { status: "queued_offline", payload };
  }

  const headers = { "content-type": "application/json" };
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
