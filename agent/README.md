# Agents

Two small, dependency-free programs over the same catalogue and book the website publishes. Neither is deployed by publishing the site.

| Program | For | Saves data | Sends messages |
|---|---|---|---|
| `lark.mjs` | people, in Lark | only if `VS_PLEDGE_FILE` is set, and only after "yes" | replies; optional staff notice |
| `mcp.mjs` | AI agents (MCP over stdio) | never | never |

Agents that only read the web can use `site/llms.txt` and `site/agents/services.json`. Rebuild both after editing the catalogue: `node tools/build-agent-index.mjs`.

## What the Lark bot does

Arabic or English, rules and fixed templates (no language model, nothing sent to one): `help`, `services`, `journeys`, `plan` (builds a 90-day plan), `search …` (the book), `pledge`, `my pledges`, `delete my data`, `cancel`.

Only people in the Lark organisation that owns the app can reach it. It is not available to public website visitors.

## Try it without sending anything

    node agent/test.mjs
    echo '{"sender_type":"user","message_type":"text","chat_type":"p2p","chat_id":"oc_x","sender_id":"ou_x","message_id":"om_x","content":"services"}' | node agent/lark.mjs --stdin

## Going live

**Use a Lark app that nothing else uses.** An app delivers its events either to a webhook or to this long-lived connection. If another service already receives the app's webhook, switching can cut it off, and two consumers can both answer.

1. In the Lark developer console, create a new app with a bot, add the `im.message.receive_v1` event with long-connection delivery, grant receiving and sending messages, and publish it.
2. Add it to `lark-cli` as a second profile, without switching to it. Run this yourself; the secret is read from standard input:
   `lark-cli profile add --name vs-bot --app-id cli_xxx --brand lark --app-secret-stdin`
3. Run `VS_LARK_LIVE=1 VS_LARK_PROFILE=vs-bot VS_LARK_APP_ID=cli_xxx node agent/lark.mjs`.

Every call the bot makes names that profile. It refuses to start if the profile belongs to a different app, or if the app is the default `lark-cli` app.

Options: `VS_CHATS` (only answer these chat ids), `VS_GROUPS=1` (also answer mentions in groups; personal actions stay in direct messages), `VS_PLEDGE_FILE` (turn collection on; a path outside this repository), `VS_STAFF_CHAT` (tell this chat that a pledge arrived, without name or text).

Collected pledges hold the sender's Lark id, a name, a product, one sentence and the date, in one local file readable only by its owner. Whoever runs the bot is responsible for that file.

The worker runs only while the command runs. Keeping it running (launchd or a server) is a separate, deliberate step.
