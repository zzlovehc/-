// Minimal MCP streamableHttp client helper
// Usage: node mcp.js <toolName> '<json-args>'
const BASE = 'https://database-mcp.rzaij.com/mcp';
const KEY = 'obmcp_RJKeleU1IJxRdd2Vvh68_1Zga1gm3jGd-wv67z5-6SE';

let sessionId = null;

async function rpc(body) {
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json, text/event-stream',
    'X-API-Key': KEY,
  };
  if (sessionId) headers['mcp-session-id'] = sessionId;
  const res = await fetch(BASE, { method: 'POST', headers, body: JSON.stringify(body) });
  const sid = res.headers.get('mcp-session-id');
  if (sid) sessionId = sid;
  const text = await res.text();
  if (!text.trim()) return null; // e.g. 202 Accepted for notifications
  // SSE format: parse "data: {...}" lines; also tolerate plain JSON
  let payload = null;
  for (const line of text.split('\n')) {
    if (line.startsWith('data: ')) {
      try { payload = JSON.parse(line.slice(6)); } catch (e) { /* keep last */ }
    }
  }
  if (!payload) {
    try { payload = JSON.parse(text); } catch (e) { throw new Error('Unparseable response: ' + text.slice(0, 500)); }
  }
  if (payload.error) throw new Error('RPC error ' + JSON.stringify(payload.error));
  return payload;
}

async function main() {
  await rpc({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'wb-sync', version: '1.0' } } });
  await rpc({ jsonrpc: '2.0', method: 'notifications/initialized' });
  const tool = process.argv[2];
  const args = process.argv[3] ? JSON.parse(process.argv[3]) : {};
  const r = await rpc({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: tool, arguments: args } });
  const out = r.result.content.map(c => c.text).join('\n');
  console.log(out);
}

main().catch(e => { console.error('FATAL', e.message); process.exit(1); });
