#!/usr/bin/env node
// Read-only MCP server (stdio) over the same catalogue and book, for AI agents. It collects and sends nothing.
import { createInterface } from 'node:readline';
import { catalogue, findServices, makePlan, searchBook } from './core.mjs';

const str = (description, extra = {}) => ({ type: 'string', description, ...extra });
const lang = str('Language of the answer', { enum: ['ar', 'en'] });
const tool = (name, description, properties, required, run) => ({ name, description, inputSchema: { type: 'object', properties, required }, run });
const TOOLS = [
  tool('list_services', 'List or search the services of The Virtuous State platform (an independent project, not a government).', { query: str('Optional search words') }, [], ({ query }) => ({ notice: catalogue.notice.en, services: query ? findServices(query, 8) : catalogue.services })),
  tool('get_journey', 'Step-by-step journeys. Without an id, lists them all.', { id: str('Journey id') }, [], ({ id }) => (id ? catalogue.journeys.find((j) => j.id === id) || { error: 'unknown journey' } : catalogue.journeys)),
  tool('search_book', 'Search the complete book and return excerpts with chapter links.', { query: str('Search words'), lang }, ['query'], ({ query, lang: l }) => searchBook(query, l, 5)),
  tool('make_plan', 'Build the illustrative 90-day production plan, with a link that opens it on the site.', { region: str('Region', { enum: catalogue.plan.regions }), product: str('Production chain', { enum: Object.keys(catalogue.plan.products) }), lang }, ['region', 'product'], (a) => makePlan(a.region, a.product, a.lang)),
];

export function handle({ id, method, params }) {
  if (id === undefined) return null;
  const ok = (result) => ({ jsonrpc: '2.0', id, result });
  if (method === 'initialize') return ok({ protocolVersion: params?.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'virtuous-state', version: '1.0.0' } });
  if (method === 'ping') return ok({});
  if (method === 'tools/list') return ok({ tools: TOOLS.map(({ run, ...t }) => t) });
  if (method === 'tools/call') {
    const found = TOOLS.find((t) => t.name === params?.name);
    if (!found) return { jsonrpc: '2.0', id, error: { code: -32602, message: 'unknown tool' } };
    try { return ok({ content: [{ type: 'text', text: JSON.stringify(found.run(params.arguments || {})) }] }); }
    catch (e) { return ok({ isError: true, content: [{ type: 'text', text: e.message }] }); }
  }
  return { jsonrpc: '2.0', id, error: { code: -32601, message: 'method not found' } };
}

if (process.argv[1]?.endsWith('mcp.mjs')) {
  createInterface({ input: process.stdin }).on('line', (line) => {
    let message;
    try { message = JSON.parse(line); } catch { return; }
    const out = handle(message);
    if (out) process.stdout.write(JSON.stringify(out) + '\n');
  });
}
