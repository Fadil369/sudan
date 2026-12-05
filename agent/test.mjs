// Offline checks: Lark is stubbed, nothing is sent. Run: node agent/test.mjs
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createWorker, liveFlags } from './lark.mjs';
import { handle as mcp } from './mcp.mjs';
import { catalogue, makePlan } from './core.mjs';
import { fromQuery } from '../site/assets/data/plan.js';

const file = join(mkdtempSync(join(tmpdir(), 'vs-')), 'pledges.json');
const sent = [];
const worker = (env) => createWorker({ env, send: async (a) => sent.push(a), log: () => {} });
let n = 0;
const ev = (content, more = {}) => JSON.stringify({ sender_type: 'user', message_type: 'text', chat_type: 'p2p', chat_id: 'oc_1', sender_id: 'ou_1', message_id: `om_${++n}`, content, ...more });
const say = async (w, content, more) => { const before = sent.length; await w(ev(content, more)); return sent.length > before ? sent.at(-1 - (sent.at(-1)[1] === '+messages-send')).at(-1) : null; };

const off = worker({});
assert.match(await say(off, 'help'), /I can:/);
assert.match(await say(off, 'مرحبا'), /أستطيع/);
assert.match(await say(off, 'pledge'), /stays on your device/);
assert.match(await say(off, 'services'), /\(film\)/);
assert.match(await say(off, 'watch the film'), /view=services&item=film/);
assert.match(await say(off, 'I want to make a pledge'), /stays on your device/);
assert.match(await say(off, 'help me with a plan'), /region number/);
await say(off, 'cancel');
assert.match((await say(off, 'how do I back up my data?')).split('\n')[0], /Back up/);
assert.match((await say(off, 'اريد مشاهدة الفيلم')).split('\n')[0], /الفيلم/);
assert.match(await say(off, 'circle'), /1\. /);
assert.match(await say(off, 'search justice'), /From the book/);
assert.match(await say(off, 'ابحث العدالة'), /من الكتاب/);
assert.match(await say(off, 'plan'), /region number/);
assert.match(await say(off, '1'), /production chain/);
const planned = await say(off, '2');
assert.match(planned, /Your 90-day plan: Wheat, Gezira/);
const shared = new URL(planned.match(/https:\S+/)[0]);
assert.deepEqual(fromQuery(Object.fromEntries(shared.searchParams)), { region: 'Gezira / الجزيرة', product: 'wheat', role: undefined });
assert.deepEqual(fromQuery({ region: '<x>', product: '__proto__', role: 'constructor' }), { region: undefined, product: undefined, role: undefined });
for (const region of catalogue.plan.regions) assert.equal(fromQuery(Object.fromEntries(new URL(makePlan(region, 'oils', 'ar').url).searchParams)).region, region);
assert.equal(await say(off, 'help', { sender_type: 'bot' }), null);
assert.equal(await say(off, 'help', { chat_type: 'group' }), null);
assert.equal(await say(off, 'help', { message_id: '--file=x' }), null);
const dup = ev('help'); const count = sent.length; await off(dup); await off(dup); assert.equal(sent.length, count + 1);
await off('not json');
assert.equal(await say(worker({ VS_CHATS: 'oc_other' }), 'help'), null);

const on = worker({ VS_PLEDGE_FILE: file, VS_STAFF_CHAT: 'oc_staff', VS_GROUPS: '1' });
await say(on, 'pledge');
await say(on, 'Circle <at user_id="all"></at>');
await say(on, '2');
assert.match(await say(on, 'We will grow wheat'), /Send "yes"/);
assert.throws(() => statSync(file), 'nothing is written before yes');
assert.match(await say(on, 'maybe'), /Send "yes"/);
assert.match(await say(on, 'yes'), /saved/);
const rows = JSON.parse(readFileSync(file, 'utf8'));
assert.equal(rows.length, 1); assert.doesNotMatch(rows[0].name, /[<>]/);
assert.equal(statSync(file).mode & 0o777, 0o600);
const notice = sent.find((a) => a[1] === '+messages-send'); assert.doesNotMatch(notice.at(-1), /Circle|grow/);
assert.match(await say(on, 'my pledges', { sender_id: 'ou_2' }), /no saved pledges/);
assert.match(await say(on, 'my pledges', { chat_type: 'group', mentions: [{ key: '@_user_1', name: 'Bot' }] }), /direct message/);
assert.match(await say(on, 'delete my data'), /permanently/);
assert.match(await say(on, 'yes'), /deleted \(1\)/);
await say(on, 'عهد'); assert.match(await say(on, 'إلغاء'), /لم يُحفظ/);
assert.throws(() => worker({ VS_PLEDGE_FILE: fileURLToPath(new URL('../x.json', import.meta.url)) }), /outside the repository/);

assert.equal(mcp({ id: 1, method: 'tools/list' }).result.tools.length, 4);
assert.match(mcp({ id: 2, method: 'tools/call', params: { name: 'search_book', arguments: { query: 'justice' } } }).result.content[0].text, /ch=/);
assert.equal(mcp({ id: 3, method: 'tools/call', params: { name: 'make_plan', arguments: { region: 'x', product: 'wheat' } } }).result.isError, true);
assert.equal(mcp({ method: 'notifications/initialized' }), null);

assert.throws(() => execFileSync('node', [fileURLToPath(new URL('./lark.mjs', import.meta.url))], { env: { PATH: process.env.PATH }, stdio: 'pipe' }), /Refusing to go live/);
const fakeExec = (apps) => async (_, a) => ({ stdout: JSON.stringify({ appId: apps[a[0] === '--profile' ? a[1] : 'default'] }) });
const live = { VS_LARK_LIVE: '1', VS_LARK_PROFILE: 'vs-bot', VS_LARK_APP_ID: 'cli_new' };
assert.deepEqual(await liveFlags(live, fakeExec({ default: 'cli_clinic', 'vs-bot': 'cli_new' })), ['--profile', 'vs-bot']);
await assert.rejects(liveFlags({ ...live, VS_LARK_APP_ID: 'cli_clinic' }, fakeExec({ default: 'cli_clinic', 'vs-bot': 'cli_clinic' })), /default lark-cli app/);
await assert.rejects(liveFlags(live, fakeExec({ default: 'cli_clinic', 'vs-bot': 'cli_other' })), /different app/);
await assert.rejects(liveFlags({ ...live, VS_LARK_PROFILE: undefined }, fakeExec({})), /VS_LARK_PROFILE/);

// An event carrying every field of `lark-cli event schema im.message.receive_v1` (the fields sit at the top level).
const full = { type: 'im.message.receive_v1', event_id: 'e1', timestamp: '1', id: 'om_full', message_id: 'om_full', chat_id: 'oc_1', chat_type: 'p2p', message_type: 'text', sender_id: 'ou_9', sender_type: 'user', content: 'services', create_time: '1', update_time: '1', root_id: '', thread_id: '', reply_to: '', mentions: [] };
const was = sent.length; await off(JSON.stringify(full)); assert.equal(sent.length, was + 1); assert.equal(sent.at(-1)[1], '+messages-reply');

const fresh = execFileSync('git', ['status', '--porcelain', 'site/agents', 'site/llms.txt', 'site/sitemap.xml'], { cwd: fileURLToPath(new URL('..', import.meta.url)) }).toString();
console.log('all agent checks passed', fresh ? '(catalogue files differ from the last commit)' : '');
