#!/bin/bash
# MCP helper: one bash process = one session; initialize + notify + tool call
KEY="obmcp_RJKeleU1IJxRdd2Vvh68_1Zga1gm3jGd-wv67z5-6SE"
U="https://database-mcp.rzaij.com/mcp"
TOOL="$1"; shift
ARGS="$1"; shift

attempt() {
HDR=(-H "Content-Type: application/json" -H "Accept: application/json, text/event-stream" -H "X-API-Key: $KEY")

# initialize (capture session id from headers)
SID=$(curl -sS -X POST "$U" "${HDR[@]}" -D - -o /dev/null -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"wb-sync","version":"1.0"}}}' | tr -d '\r' | awk -F': ' 'tolower($1)=="mcp-session-id"{print $2}')
if [ -z "$SID" ]; then echo "FATAL: no session id" >&2; return 1; fi

curl -sS -X POST "$U" "${HDR[@]}" -H "mcp-session-id: $SID" -d '{"jsonrpc":"2.0","method":"notifications/initialized"}' >/dev/null

curl -sS -X POST "$U" "${HDR[@]}" -H "mcp-session-id: $SID" -d "{\"jsonrpc\":\"2.0\",\"id\":2,\"method\":\"tools/call\",\"params\":{\"name\":\"$TOOL\",\"arguments\":$ARGS}}" \
| node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const i=s.lastIndexOf('data: ');try{const j=JSON.parse(s.slice(i+6));if(j.error){console.error('ERR',JSON.stringify(j.error));process.exit(1)}if(j.result.isError)console.error('TOOLERR');console.log(j.result.content.map(c=>c.text).join('\n'))}catch(e){console.error('RAW:',s.slice(0,600));process.exit(1)}})"
}

for i in 1 2 3 4; do
  OUT=$(attempt 2>&1)
  if echo "$OUT" | grep -q "Session not found"; then sleep 1; continue; fi
  echo "$OUT"
  exit 0
done
echo "$OUT"; exit 1
