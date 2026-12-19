// Cloudflare Worker: GitHub Pages 프론트엔드와 Anthropic API 사이의 프록시
// 환경 변수: ANTHROPIC_API_KEY (Secret), ALLOWED_ORIGIN (예: https://내아이디.github.io), MODEL (선택)
export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const allowed = (env.ALLOWED_ORIGIN || "").split(",").map(s => s.trim()).filter(Boolean);
    const ok = allowed.includes(origin);
    const cors = {
      "Access-Control-Allow-Origin": ok ? origin : "null",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin",
    };
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (req.method !== "POST" || !ok) return json({ error: "forbidden" }, 403, cors);

    let prompt;
    try { ({ prompt } = await req.json()); } catch { return json({ error: "bad request" }, 400, cors); }
    if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 4000)
      return json({ error: "bad prompt" }, 400, cors);

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: env.MODEL || "claude-sonnet-5-5",
        max_tokens: 1500,
        tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 5 }],
        messages: [{ role: "user", content: prompt }],
      }),
    });
    if (!r.ok) return json({ error: "upstream", status: r.status }, 502, cors);

    const d = await r.json();
    let text = "";
    const cited = [], found = [], seen = new Set();
    const add = (list, c) => { if (c.url && !seen.has(list === cited ? "c" + c.url : "f" + c.url)) { seen.add(list === cited ? "c" + c.url : "f" + c.url); list.push({ url: c.url, title: c.title }); } };
    for (const b of d.content || []) {
      if (b.type === "text") {
        text += b.text;
        (b.citations || []).forEach(c => add(cited, c));
      } else if (b.type === "web_search_tool_result" && Array.isArray(b.content)) {
        b.content.forEach(c => add(found, c));
      }
    }
    return json({ text: text.trim(), sources: cited.length ? cited : found }, 200, cors);
  },
};

function json(o, status, headers) {
  return new Response(JSON.stringify(o), { status, headers: { ...headers, "Content-Type": "application/json" } });
}
