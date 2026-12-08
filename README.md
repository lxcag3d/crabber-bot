# Crabber Bot

**Phase 1 – technisches Grundgerüst**

Crabber Bot ist ein modularer Discord-Bot für Crabber Industry. Das Backend läuft auf Cloudflare Workers und verarbeitet Discord-Interactions über HTTP.

> **Wichtig:** Dieses Projekt verwendet keine Discord-Gateway-Verbindung und empfängt keine Gateway Events. Slash Commands und Komponenten laufen über den Discord-Interactions-Endpoint.

## Stack

- Cloudflare Workers – HTTP-Backend
- Cloudflare D1 – persistente Daten
- Discord Interactions API – Slash Commands und spätere Komponenten
- TypeScript – Implementierung

KV, Durable Objects und R2 werden erst ergänzt, wenn ein konkretes Modul sie benötigt.

## Voraussetzungen

- Node.js 20 oder neuer
- npm
- Cloudflare-Konto
- Discord Application und Bot im Discord Developer Portal

## 1. Projekt installieren

```bash
npm install
cp .dev.vars.example .dev.vars
```

Trage in `.dev.vars` deine Werte ein:

```env
DISCORD_PUBLIC_KEY=DEIN_DISCORD_PUBLIC_KEY
DISCORD_APPLICATION_ID=DEINE_APPLICATION_ID
DISCORD_BOT_TOKEN=DEIN_BOT_TOKEN
DISCORD_GUILD_ID=DEINE_TEST_SERVER_ID
```

`.dev.vars` enthält Geheimnisse und darf niemals zu GitHub hochgeladen werden.

## 2. D1-Datenbank erstellen

```bash
npx wrangler d1 create crabber-bot-db
```

Übernimm die ausgegebene `database_id` in `wrangler.jsonc`.

Migration lokal ausführen:

```bash
npm run db:migrate:local
```

Migration in Cloudflare ausführen:

```bash
npm run db:migrate:remote
```

## 3. Lokal starten

```bash
npm run dev
```

Healthcheck:

```text
http://localhost:8787/health
```

Discord benötigt für den Interaction Endpoint eine öffentlich erreichbare HTTPS-Adresse. Für lokale Tests kannst du beispielsweise einen Cloudflare Quick Tunnel verwenden.

## 4. Discord konfigurieren

Im Discord Developer Portal:

1. Öffne deine Application.
2. Unter **General Information** kopierst du den **Public Key**.
3. Unter **Bot** erstellst du bei Bedarf den Bot und kopierst den Token.
4. Unter **Interactions Endpoint URL** trägst du nach dem Deployment ein:

   `https://DEIN-WORKER.workers.dev/api/interactions`

5. Discord prüft die URL automatisch mit einem Ping-Request. Der Worker beantwortet diesen mit `PONG`.

Der Bot Token wird für die Registrierung der Slash Commands benötigt. Der Interaction Endpoint selbst authentifiziert Requests über den Public Key und benötigt dafür keinen Gateway-Prozess.

## 5. Slash Commands registrieren

Testserver-Commands (empfohlen):

```bash
npm run commands:register
```

Das Script verwendet `DISCORD_APPLICATION_ID`, `DISCORD_BOT_TOKEN` und `DISCORD_GUILD_ID`.

Wenn `DISCORD_GUILD_ID` nicht gesetzt ist, registriert es globale Commands. Globale Commands können länger brauchen, bis sie überall sichtbar sind.

Aktuelle Commands:

- `/crabber ping`
- `/crabber info`
- `/crabber setup` – derzeit geschützter Platzhalter für die spätere automatische Servereinrichtung

## 6. Deploy

```bash
npm run deploy
```

Setze Secrets für den produktiven Worker:

```bash
npx wrangler secret put DISCORD_PUBLIC_KEY
```

Für die Command-Registrierung lokal `.dev.vars` verwenden. Den Bot Token nicht in `wrangler.jsonc`, Quellcode oder Git committen.

## Projektstruktur

```text
crabber-bot/
├── migrations/
│   └── 0001_initial.sql
├── scripts/
│   └── register-commands.mjs
├── src/
│   ├── commands.ts
│   ├── discord.ts
│   └── index.ts
├── .dev.vars.example
├── .gitignore
├── package.json
├── tsconfig.json
└── wrangler.jsonc
```

## Architekturregeln

- Keine Gateway Events und kein Gateway-WebSocket.
- Discord-Aktionen werden bei Bedarf über die Discord REST API ergänzt.
- Interactions müssen schnell beantwortet werden. Für längere Aufgaben wird später zuerst eine Deferred Response gesendet und die Arbeit anschließend verarbeitet.
- Berechtigungen werden serverseitig geprüft. UI-Elemente allein sind keine Zugriffskontrolle.
- Interne Rollen- und Modulrechte sollen über stabile Schlüssel statt ausschließlich über veränderbare Rollennamen abgebildet werden.
- Jede neue Funktion wird als eigenes Modul ergänzt.

## Phase 1-Abgrenzung

Dieses Grundgerüst enthält den HTTP-Endpoint, die Signaturprüfung, drei erste Subcommands und die erste D1-Struktur. Tickets, Moderation, Personalverwaltung, Bewerbungen, Dashboard, Crabber-Admin-Integration und Automationen werden in separaten Ausbauschritten implementiert.
