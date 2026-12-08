import {
  interactionMessage,
  type DiscordInteraction,
  type Env,
} from "./discord";

const ADMINISTRATOR_PERMISSION = 1n << 3n;

function getSubcommand(interaction: DiscordInteraction): string | undefined {
  return interaction.data?.options?.find((option) => option.type === 1)?.name;
}

function hasAdministratorPermission(interaction: DiscordInteraction): boolean {
  const permissions = interaction.member?.permissions;
  if (!permissions) return false;

  try {
    return (BigInt(permissions) & ADMINISTRATOR_PERMISSION) !== 0n;
  } catch {
    return false;
  }
}

export async function handleApplicationCommand(
  interaction: DiscordInteraction,
  env: Env,
) {
  const commandName = interaction.data?.name;
  if (commandName !== "crabber") {
    return interactionMessage("Diesen Befehl kenne ich nicht.", true);
  }

  const subcommand = getSubcommand(interaction);

  if (subcommand === "ping") {
    return interactionMessage("Pong! 🦀 Crabber Bot ist erreichbar.");
  }

  if (subcommand === "info") {
    return interactionMessage(
      [
        "**Crabber Bot**",
        "Version: `0.1.0`",
        "Backend: Cloudflare Workers",
        "Datenbank: Cloudflare D1",
        "Verbindung: Discord Interactions über HTTP",
        "Gateway Events: deaktiviert / nicht verwendet",
      ].join("\n"),
      true,
    );
  }

  if (subcommand === "setup") {
    if (!hasAdministratorPermission(interaction)) {
      return interactionMessage(
        "Dafür benötigst du die Discord-Berechtigung **Administrator**.",
        true,
      );
    }

    if (!interaction.guild_id) {
      return interactionMessage(
        "Dieser Befehl kann nur auf einem Discord-Server verwendet werden.",
        true,
      );
    }

    await env.DB.prepare(
      `INSERT INTO guild_settings (guild_id, configured)
       VALUES (?, 0)
       ON CONFLICT(guild_id) DO NOTHING`,
    ).bind(interaction.guild_id).run();

    return interactionMessage(
      "🦀 **Crabber Bot ist mit diesem Server verbunden.**\n" +
      "Die automatische Servereinrichtung folgt in einer späteren Phase. " +
      "Es wurden noch keine Rollen oder Channels verändert.",
      true,
    );
  }

  return interactionMessage("Bitte wähle einen gültigen Crabber-Unterbefehl.", true);
}
