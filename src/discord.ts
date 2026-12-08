export interface Env {
  DISCORD_PUBLIC_KEY: string;
  DB: D1Database;
}

export interface DiscordInteraction {
  id: string;
  application_id: string;
  type: number;
  token: string;
  version: number;
  guild_id?: string;
  channel_id?: string;
  member?: {
    permissions?: string;
    user?: { id: string; username?: string };
  };
  user?: { id: string; username?: string };
  data?: {
    name?: string;
    options?: Array<{
      name: string;
      type: number;
      options?: Array<{ name: string; type: number }>;
    }>;
  };
}

export const InteractionType = {
  PING: 1,
  APPLICATION_COMMAND: 2,
} as const;

export const InteractionResponseType = {
  PONG: 1,
  CHANNEL_MESSAGE_WITH_SOURCE: 4,
} as const;

export const MessageFlags = {
  EPHEMERAL: 1 << 6,
} as const;

function hexToBytes(hex: string): Uint8Array | null {
  if (!/^[0-9a-f]{128}$/i.test(hex)) return null;
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

export async function verifyDiscordRequest(
  request: Request,
  rawBody: string,
  publicKey: string,
): Promise<boolean> {
  const signatureHex = request.headers.get("X-Signature-Ed25519");
  const timestamp = request.headers.get("X-Signature-Timestamp");
  if (!signatureHex || !timestamp) return false;

  const signature = hexToBytes(signatureHex);
  const key = hexToBytes(publicKey);
  if (!signature || !key) return false;

  try {
    const cryptoKey = await crypto.subtle.importKey(
      "raw",
      key,
      { name: "Ed25519" },
      false,
      ["verify"],
    );
    const message = new TextEncoder().encode(timestamp + rawBody);
    return await crypto.subtle.verify(
      { name: "Ed25519" },
      cryptoKey,
      signature,
      message,
    );
  } catch {
    return false;
  }
}

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

export function interactionMessage(content: string, ephemeral = false) {
  return {
    type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
    data: {
      content,
      ...(ephemeral ? { flags: MessageFlags.EPHEMERAL } : {}),
    },
  };
}
