const applicationId = process.env.DISCORD_APPLICATION_ID;
const botToken = process.env.DISCORD_BOT_TOKEN;
const guildId = process.env.DISCORD_GUILD_ID;

if (!applicationId || !botToken) {
  console.error("DISCORD_APPLICATION_ID und DISCORD_BOT_TOKEN müssen gesetzt sein.");
  process.exit(1);
}

const commands = [
  {
    name: "crabber",
    description: "Crabber Industry Bot",
    type: 1,
    options: [
      {
        type: 1,
        name: "ping",
        description: "Prüft, ob Crabber Bot erreichbar ist",
      },
      {
        type: 1,
        name: "info",
        description: "Zeigt Informationen über Crabber Bot",
      },
      {
        type: 1,
        name: "setup",
        description: "Verbindet Crabber Bot mit diesem Server",
      },
    ],
  },
];

const endpoint = guildId
  ? `https://discord.com/api/v10/applications/${applicationId}/guilds/${guildId}/commands`
  : `https://discord.com/api/v10/applications/${applicationId}/commands`;

const response = await fetch(endpoint, {
  method: "PUT",
  headers: {
    Authorization: `Bot ${botToken}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify(commands),
});

const responseText = await response.text();

if (!response.ok) {
  console.error(`Discord API Fehler (${response.status}):`);
  console.error(responseText);
  process.exit(1);
}

console.log("Slash Commands erfolgreich registriert:");
console.log(responseText);
