// 0G Storage integration for agent memory.
// Requires env vars: ZG_RPC (storage node RPC URL) and ZG_INDEXER (indexer URL).
// If not configured, falls back gracefully (returns null).

const RPC = process.env.ZG_RPC ?? "";
const INDEXER = process.env.ZG_INDEXER ?? "https://indexer-storage-testnet-standard.0g.ai";

export const isZgConfigured = Boolean(RPC);

type UploadResponse = { result?: string; error?: { message: string } };
type DownloadResponse = { result?: string; error?: { message: string } };

/** Encode a JS object as base64 for 0G Storage. */
function encode(obj: unknown): string {
  return Buffer.from(JSON.stringify(obj)).toString("base64");
}

/** Decode a base64 string from 0G Storage back to a JS object. */
function decode<T>(b64: string): T {
  return JSON.parse(Buffer.from(b64, "base64").toString("utf8")) as T;
}

/** Upload a JSON-serialisable value to 0G Storage. Returns the root hash (storage ref). */
export async function zgUpload(data: unknown): Promise<string | null> {
  if (!isZgConfigured) return null;
  try {
    const body = {
      jsonrpc: "2.0",
      id: 1,
      method: "zgs_upload",
      params: [{ data: encode(data) }],
    };
    const res = await fetch(RPC, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json: UploadResponse = await res.json();
    return json.result ?? null;
  } catch {
    return null;
  }
}

/** Download and decode a JSON value from 0G Storage by root hash. */
export async function zgDownload<T>(rootHash: string): Promise<T | null> {
  if (!isZgConfigured || !rootHash) return null;
  try {
    const url = `${INDEXER}/file?root=${encodeURIComponent(rootHash)}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const json: DownloadResponse = await res.json();
    if (!json.result) return null;
    return decode<T>(json.result);
  } catch {
    return null;
  }
}
