import { convertYear, isExcluded } from "./warekiConverter";

export interface Env {
  LINE_CHANNEL_SECRET: string;
  LINE_CHANNEL_TOKEN: string;
}

interface LineEvent {
  type: string;
  replyToken?: string;
  message?: { type: string; text?: string };
}

interface LineWebhookBody {
  destination: string;
  events: LineEvent[];
}

async function verifySignature(body: string, signature: string, secret: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", key, encoder.encode(body));
  const bytes = new Uint8Array(mac);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary) === signature;
}

async function replyText(replyToken: string, text: string, channelToken: string): Promise<void> {
  const res = await fetch("https://api.line.me/v2/bot/message/reply", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${channelToken}`,
    },
    body: JSON.stringify({ replyToken, messages: [{ type: "text", text }] }),
  });
  if (!res.ok) {
    console.error("LINE reply API error:", res.status, await res.text());
  }
}

async function handleEvent(event: LineEvent, env: Env): Promise<void> {
  if (event.type !== "message" || event.message?.type !== "text") return;
  if (!event.replyToken || !event.message.text) return;

  const text = event.message.text;
  if (isExcluded(text)) return;

  const result = convertYear(text);
  const reply = result
    ? result + "年"
    : "分かりません。\n（使い方はヘルプと話しかけて下さい）";

  await replyText(event.replyToken, reply, env.LINE_CHANNEL_TOKEN);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method !== "POST" || url.pathname !== "/callback") {
      return new Response("Not Found", { status: 404 });
    }

    const body = await request.text();
    const signature = request.headers.get("x-line-signature") ?? "";

    if (!signature || !(await verifySignature(body, signature, env.LINE_CHANNEL_SECRET))) {
      return new Response("Unauthorized", { status: 401 });
    }

    const webhook: LineWebhookBody = JSON.parse(body);
    await Promise.all(webhook.events.map((e) => handleEvent(e, env)));

    return new Response("OK", { status: 200 });
  },
};
