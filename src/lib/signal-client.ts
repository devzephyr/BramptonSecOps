"use client";

import {
  FingerprintGenerator,
  KeyHelper,
  SessionBuilder,
  SessionCipher,
  SignalProtocolAddress,
  type DeviceType,
  type KeyPairType,
  type StorageType,
} from "libsignal-protocol-typescript";

const ONETIME_COUNT = 20;

function addressOf(peerUserId: string, peerDeviceId: number) {
  return new SignalProtocolAddress(peerUserId, peerDeviceId);
}

export function getDeviceId(): number {
  try {
    const raw = window.localStorage.getItem("signal:device");
    const parsed = raw ? Number(raw) : NaN;
    if (Number.isInteger(parsed) && parsed >= 1) return parsed;
  } catch {
    return 1;
  }
  const fresh = 1 + Math.floor(Math.random() * 0x7ffffffe);
  try {
    window.localStorage.setItem("signal:device", String(fresh));
  } catch {
    return fresh;
  }
  return fresh;
}

function b64encode(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let raw = "";
  for (let i = 0; i < bytes.length; i++) raw += String.fromCharCode(bytes[i]);
  return btoa(raw);
}

function b64decode(b64: string): ArrayBuffer {
  const raw = atob(b64);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes.buffer;
}

function lsKey(userId: string, key: string) {
  return `signal:${userId}:${key}`;
}

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage may be unavailable or full (e.g. private browsing).
  }
}

function safeRemove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage removal errors.
  }
}

function readJson(userId: string, key: string): Record<string, string> {
  try {
    return JSON.parse(safeGet(lsKey(userId, key)) ?? "{}") as Record<
      string,
      string
    >;
  } catch {
    return {};
  }
}

function writeJson(userId: string, key: string, value: Record<string, string>) {
  safeSet(lsKey(userId, key), JSON.stringify(value));
}

class BrowserSignalStore implements StorageType {
  constructor(private userId: string) {}

  async getIdentityKeyPair(): Promise<KeyPairType | undefined> {
    const raw = safeGet(lsKey(this.userId, "identity"));
    if (!raw) return undefined;
    try {
      const row = JSON.parse(raw) as { pub: string; priv: string };
      return { pubKey: b64decode(row.pub), privKey: b64decode(row.priv) };
    } catch {
      return undefined;
    }
  }

  async getLocalRegistrationId(): Promise<number | undefined> {
    const raw = safeGet(lsKey(this.userId, "registrationId"));
    return raw ? Number(raw) : undefined;
  }

  async isTrustedIdentity(): Promise<boolean> {
    return true;
  }

  async saveIdentity(encodedAddress: string, publicKey: ArrayBuffer): Promise<boolean> {
    const known = readJson(this.userId, "identities");
    // Key by full address (userId.deviceId) so a peer with multiple devices
    // does not trigger false safety-number change warnings.
    const next = b64encode(publicKey);
    const changed = known[encodedAddress] !== undefined && known[encodedAddress] !== next;
    known[encodedAddress] = next;
    writeJson(this.userId, "identities", known);
    if (changed) {
      const flags = readJson(this.userId, "changed");
      flags[encodedAddress] = "1";
      writeJson(this.userId, "changed", flags);
    }
    return false;
  }

  async loadPreKey(key: string | number): Promise<KeyPairType | undefined> {
    const row = readJson(this.userId, "prekeys")[String(key)];
    if (!row) return undefined;
    const parsed = JSON.parse(row) as { pub: string; priv: string };
    return { pubKey: b64decode(parsed.pub), privKey: b64decode(parsed.priv) };
  }

  async storePreKey(keyId: number | string, keyPair: KeyPairType): Promise<void> {
    const all = readJson(this.userId, "prekeys");
    all[String(keyId)] = JSON.stringify({
      pub: b64encode(keyPair.pubKey as ArrayBuffer),
      priv: b64encode(keyPair.privKey as ArrayBuffer),
    });
    writeJson(this.userId, "prekeys", all);
  }

  async removePreKey(keyId: number | string): Promise<void> {
    const all = readJson(this.userId, "prekeys");
    delete all[String(keyId)];
    writeJson(this.userId, "prekeys", all);
  }

  async storeSession(encodedAddress: string, record: string): Promise<void> {
    const all = readJson(this.userId, "sessions");
    all[encodedAddress] = record;
    writeJson(this.userId, "sessions", all);
  }

  async loadSession(encodedAddress: string): Promise<string | undefined> {
    return readJson(this.userId, "sessions")[encodedAddress];
  }

  async loadSignedPreKey(key: number | string): Promise<KeyPairType | undefined> {
    const row = readJson(this.userId, "signed")[String(key)];
    if (!row) return undefined;
    const parsed = JSON.parse(row) as { pub: string; priv: string };
    return { pubKey: b64decode(parsed.pub), privKey: b64decode(parsed.priv) };
  }

  async storeSignedPreKey(keyId: number | string, keyPair: KeyPairType): Promise<void> {
    const all = readJson(this.userId, "signed");
    all[String(keyId)] = JSON.stringify({
      pub: b64encode(keyPair.pubKey as ArrayBuffer),
      priv: b64encode(keyPair.privKey as ArrayBuffer),
    });
    writeJson(this.userId, "signed", all);
  }

  async removeSignedPreKey(keyId: number | string): Promise<void> {
    const all = readJson(this.userId, "signed");
    delete all[String(keyId)];
    writeJson(this.userId, "signed", all);
  }
}

function storeFor(userId: string) {
  return new BrowserSignalStore(userId);
}

export function hasSignalIdentity(userId: string): boolean {
  return safeGet(lsKey(userId, "identity")) !== null;
}

export function resetSignalKeys(userId: string): void {
  for (const key of ["identity", "registrationId", "prekeys", "signed", "sessions", "identities", "changed"]) {
    safeRemove(lsKey(userId, key));
  }
  inFlight.delete(userId);
}

const inFlight = new Map<string, Promise<void>>();

export function ensureSignalKeys(userId: string): Promise<void> {
  const running = inFlight.get(userId);
  if (running) return running;
  const task = publishKeys(userId).finally(() => {
    if (inFlight.get(userId) === task) inFlight.delete(userId);
  });
  inFlight.set(userId, task);
  return task;
}

export function localIdentityPublicKey(userId: string): string | null {
  try {
    const raw = window.localStorage.getItem(lsKey(userId, "identity"));
    if (!raw) return null;
    return (JSON.parse(raw) as { pub?: string }).pub ?? null;
  } catch {
    return null;
  }
}

async function publishKeys(userId: string): Promise<void> {
  if (hasSignalIdentity(userId)) return;
  const identity = await KeyHelper.generateIdentityKeyPair();
  const registrationId = KeyHelper.generateRegistrationId();
  const signed = await KeyHelper.generateSignedPreKey(identity, 1);

  const oneTime: { keyId: number; publicKey: string }[] = [];
  const pairs: { keyId: number; keyPair: KeyPairType }[] = [];
  for (let i = 1; i <= ONETIME_COUNT; i++) {
    const pre = await KeyHelper.generatePreKey(i);
    pairs.push({ keyId: pre.keyId, keyPair: pre.keyPair });
    oneTime.push({
      keyId: pre.keyId,
      publicKey: b64encode(pre.keyPair.pubKey as ArrayBuffer),
    });
  }

  const res = await fetch("/api/signal/keys", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      deviceId: getDeviceId(),
      registrationId,
      identityKey: b64encode(identity.pubKey as ArrayBuffer),
      signedPreKey: {
        keyId: signed.keyId,
        publicKey: b64encode(signed.keyPair.pubKey as ArrayBuffer),
        signature: b64encode(signed.signature as ArrayBuffer),
      },
      oneTimePreKeys: oneTime,
    }),
  });
  if (!res.ok) throw new Error("Could not set up messaging on this device.");

  const store = storeFor(userId);
  await store.storeSignedPreKey(signed.keyId, signed.keyPair);
  for (const pair of pairs) await store.storePreKey(pair.keyId, pair.keyPair);
  safeSet(
    lsKey(userId, "identity"),
    JSON.stringify({
      pub: b64encode(identity.pubKey as ArrayBuffer),
      priv: b64encode(identity.privKey as ArrayBuffer),
    }),
  );
  safeSet(lsKey(userId, "registrationId"), String(registrationId));
}

export type PeerDevice = {
  userId: string;
  deviceId: number;
  registrationId: number;
  identityKey: string;
  signedPreKey: { keyId: number; publicKey: string; signature: string };
  oneTimePreKey: { keyId: number; publicKey: string } | null;
};

export function envelopeId(userId: string, deviceId: number): string {
  return `${userId}.${deviceId}`;
}

async function fetchBundles(peerUserId: string): Promise<PeerDevice[]> {
  const res = await fetch(
    `/api/signal/bundle?userId=${encodeURIComponent(peerUserId)}`,
    { credentials: "include" },
  );
  if (!res.ok) throw new Error("That person can't receive messages yet.");
  return ((await res.json()) as { devices: PeerDevice[] }).devices;
}

/** True when this browser already has a session with that peer device. Never fetches keys. */
export async function hasSession(userId: string, peerUserId: string, peerDeviceId: number): Promise<boolean> {
  const cipher = new SessionCipher(storeFor(userId), addressOf(peerUserId, peerDeviceId));
  return cipher.hasOpenSession();
}

export async function ensureSession(
  userId: string,
  peerUserId: string,
  peerDeviceId: number,
): Promise<void> {
  const store = storeFor(userId);
  const cipher = new SessionCipher(store, addressOf(peerUserId, peerDeviceId));
  if (await cipher.hasOpenSession()) return;
  const bundles = await fetchBundles(peerUserId);
  const bundle = bundles.find((row) => row.deviceId === peerDeviceId);
  if (!bundle) throw new Error("That person can't receive messages yet.");
  const device: DeviceType = {
    identityKey: b64decode(bundle.identityKey),
    registrationId: bundle.registrationId,
    signedPreKey: {
      keyId: bundle.signedPreKey.keyId,
      publicKey: b64decode(bundle.signedPreKey.publicKey),
      signature: b64decode(bundle.signedPreKey.signature),
    },
    preKey: bundle.oneTimePreKey
      ? {
          keyId: bundle.oneTimePreKey.keyId,
          publicKey: b64decode(bundle.oneTimePreKey.publicKey),
        }
      : undefined,
  };
  const builder = new SessionBuilder(store, addressOf(peerUserId, peerDeviceId));
  await builder.processPreKey(device);
}

export async function encryptForPeers(
  userId: string,
  peers: { userId: string; deviceId: number }[],
  plaintext: string,
): Promise<Record<string, { type: number; body: string; from: number }>> {
  const data = new TextEncoder().encode(plaintext).buffer;
  const from = getDeviceId();
  const out: Record<string, { type: number; body: string; from: number }> = {};
  for (const peer of peers) {
    await ensureSession(userId, peer.userId, peer.deviceId);
    const cipher = new SessionCipher(storeFor(userId), addressOf(peer.userId, peer.deviceId));
    const result = await cipher.encrypt(data.slice(0));
    if (!result.body) throw new Error("Could not encrypt the message.");
    out[envelopeId(peer.userId, peer.deviceId)] = { type: result.type, body: btoa(result.body), from };
  }
  return out;
}

export async function decryptFromPeer(
  userId: string,
  senderUserId: string,
  senderDeviceId: number,
  envelope: { type: number; body: string },
): Promise<string> {
  const cipher = new SessionCipher(storeFor(userId), addressOf(senderUserId, senderDeviceId));
  const raw = atob(envelope.body);
  const plain =
    envelope.type === 3
      ? await cipher.decryptPreKeyWhisperMessage(raw)
      : await cipher.decryptWhisperMessage(raw);
  return new TextDecoder().decode(plain);
}

export function cachedPlaintext(userId: string, messageId: string): string | null {
  return readJson(userId, "plain")[messageId] ?? null;
}

export function cachePlaintext(userId: string, messageId: string, text: string): void {
  writeJson(userId, "plain", { ...readJson(userId, "plain"), [messageId]: text });
}

export function peerKeyChanged(userId: string, peerUserId: string): boolean {
  const flags = readJson(userId, "changed");
  if (flags[peerUserId] === "1") return true;
  const prefix = `${peerUserId}.`;
  return Object.entries(flags).some(([key, val]) => key.startsWith(prefix) && val === "1");
}

export async function fingerprintFor(
  userId: string,
  peerUserId: string,
  peerIdentityKey: string,
): Promise<string> {
  const identity = await storeFor(userId).getIdentityKeyPair();
  if (!identity) throw new Error("Messaging isn't set up on this device.");
  const generator = new FingerprintGenerator(5200);
  return generator.createFor(
    userId,
    identity.pubKey as ArrayBuffer,
    peerUserId,
    b64decode(peerIdentityKey),
  );
}
