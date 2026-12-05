#!/usr/bin/env node
// Lark channel. Receives messages through `lark-cli event consume` and replies as the bot. No public URL, no secrets here.
//   Rehearse:  node agent/lark.mjs --stdin   < events.ndjson     (prints replies, sends nothing)
//   Live:      VS_LARK_LIVE=1 VS_LARK_PROFILE=vs-bot VS_LARK_APP_ID=cli_xxx node agent/lark.mjs
// Env: VS_LARK_PROFILE (a lark-cli profile for an app of its own; never the default app), VS_LARK_APP_ID (that app's id),
//      VS_CHATS (optional allow-list of chat ids),
//      VS_GROUPS=1 (also answer @mentions in groups), VS_PLEDGE_FILE (turns collection on), VS_STAFF_CHAT (notified of new pledges).
import { execFile, spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { createChat } from './chat.mjs';
import { catalogue, pledgeStore } from './core.mjs';

const run = promisify(execFile);
const list = (v) => new Set((v || '').split(',').map((x) => x.trim()).filter(Boolean));

export function createWorker({ env = process.env, send, log = console.error, now } = {}) {
  const chats = list(env.VS_CHATS);
  const seen = new Set();
  const store = pledgeStore(env.VS_PLEDGE_FILE);
  const onPledge = (row) => {
    if (!env.VS_STAFF_CHAT) return;
    // Names and pledge text stay in the file; the staff message only says that something arrived.
    send(['im', '+messages-send', '--as', 'bot', '--chat-id', env.VS_STAFF_CHAT, '--text', `New production pledge: ${catalogue.plan.products[row.product].en}, ${row.date}`]).catch(() => log('staff notice failed'));
  };
  const chat = createChat({ store, onPledge, ...(now ? { now } : {}) });

  return async function handle(line) {
    try {
      const e = JSON.parse(line);
      if (e.sender_type !== 'user' || e.message_type !== 'text' || !/^om_\w+$/.test(e.message_id || '')) return;
      if (chats.size && !chats.has(e.chat_id)) return;
      const group = e.chat_type !== 'p2p';
      if (group && !(env.VS_GROUPS === '1' && e.mentions?.length)) return;
      if (seen.has(e.message_id)) return;
      seen.add(e.message_id);
      if (seen.size > 2000) seen.delete(seen.values().next().value);
      let text = String(e.content || '');
      for (const m of e.mentions || []) for (const tag of [m.key, m.name && '@' + m.name]) if (tag) text = text.split(tag).join(' ');
      const out = chat(group ? `${e.chat_id}:${e.sender_id}` : e.sender_id, text, { personal: !group });
      await send(['im', '+messages-reply', '--as', 'bot', '--message-id', e.message_id, '--idempotency-key', `vs-${e.message_id}`.slice(0, 50), `--text=${out.slice(0, 4000)}`]);
    } catch (error) {
      log(`message skipped: ${error.name}`);
    }
  };
}

/** Returns the flags every live call carries, or throws. The default profile's app belongs to other services, so it is refused. */
export async function liveFlags(env, exec) {
  const { VS_LARK_LIVE: live, VS_LARK_PROFILE: profile, VS_LARK_APP_ID: app } = env;
  if (live !== '1' || !app || !/^[\w.-]+$/.test(profile || '') || profile.startsWith('-')) throw new Error('Refusing to go live: set VS_LARK_LIVE=1, VS_LARK_PROFILE and VS_LARK_APP_ID (see agent/README.md).');
  const appOf = async (flags) => JSON.parse((await exec('lark-cli', [...flags, 'auth', 'status'], { timeout: 30000 })).stdout).appId;
  const flags = ['--profile', profile];
  if (await appOf(flags) !== app) throw new Error('Refusing to go live: that profile belongs to a different app than VS_LARK_APP_ID.');
  if (await appOf([]) === app) throw new Error('Refusing to go live: that is the default lark-cli app, which other services use. Make a separate app.');
  return flags;
}

async function main() {
  const rehearse = process.argv.includes('--stdin');
  if (rehearse) {
    const handle = createWorker({ send: async (args) => console.log(JSON.stringify(args)) });
    for await (const line of createInterface({ input: process.stdin })) await handle(line);
    return;
  }
  const flags = await liveFlags(process.env, run);
  const handle = createWorker({ send: (args) => run('lark-cli', [...flags, ...args], { timeout: 30000 }) });
  const events = spawn('lark-cli', [...flags, 'event', 'consume', 'im.message.receive_v1', '--as', 'bot'], { stdio: ['pipe', 'pipe', 'inherit'] });
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => events.kill('SIGTERM'));
  let queue = Promise.resolve();
  createInterface({ input: events.stdout }).on('line', (line) => { queue = queue.then(() => handle(line)); });
  events.on('exit', (code) => process.exit(code ?? 0));
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) main().catch((e) => { console.error(e.message); process.exit(1); });
