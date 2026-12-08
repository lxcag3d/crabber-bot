import {
  InteractionType,
  jsonResponse,
  verifyDiscordRequest,
  type DiscordInteraction,
  type Env,
} from "./discord";
import { handleApplicationCommand } from "./commands";

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/health") {
      return jsonResponse({
        ok: true,
        service: "crabber-bot",
        version: "0.1.0",
        architecture: "cloudflare-workers-http-interactions",
        gateway: false,
      });
    }

    if (request.method !== "POST" || url.pathname !== "/api/interactions") {
      return jsonResponse({ error: "Not Found" }, 404);
    }

    const rawBody = await request.text();
    const isValid = await verifyDiscordRequest(
      request,
      rawBody,
      env.DISCORD_PUBLIC_KEY,
    );

    if (!isValid) {
      return jsonResponse({ error: "Invalid request signature" }, 401);
    }

    let interaction: DiscordInteraction;
    try {
      interaction = JSON.parse(rawBody) as DiscordInteraction;
    } catch {
      return jsonResponse({ error: "Invalid JSON body" }, 400);
    }

    if (interaction.type === InteractionType.PING) {
      return jsonResponse({ type: 1 });
    }

    if (interaction.type === InteractionType.APPLICATION_COMMAND) {
      try {
        const response = await handleApplicationCommand(interaction, env);
        return jsonResponse(response);
      } catch (error) {
        console.error("Interaction handler failed", error);
        return jsonResponse({
          type: 4,
          data: {
            content: "Es ist ein interner Fehler aufgetreten. Bitte versuche es erneut.",
            flags: 64,
          },
        });
      }
    }

    return jsonResponse({ error: "Unsupported interaction type" }, 400);
  },
};

export default worker;
