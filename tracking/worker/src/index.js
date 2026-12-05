const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Content-Type": "application/json"
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (url.pathname === "/health") return Response.json({ ok: true, service: "D'AN TRACKING" }, { headers: cors });

    if (url.pathname === "/event" && request.method === "POST") {
      let body;
      try { body = await request.json(); } catch { return Response.json({ error: "Invalid JSON" }, { status: 400, headers: cors }); }
      const allowed = ["page_view","service_interest","whatsapp_click","line_click","phone_click","directions_click","instagram_click","generate_lead"];
      if (!allowed.includes(body.event)) return Response.json({ error: "Unsupported event" }, { status: 400, headers: cors });
      const id = crypto.randomUUID();
      await env.DB.prepare("INSERT INTO events (id,event,service,page_path,session_id,created_at) VALUES (?,?,?,?,?,?)")
        .bind(id, body.event, String(body.service || "").slice(0,40), String(body.page_path || "/").slice(0,200), String(body.session_id || "").slice(0,80), new Date().toISOString()).run();
      return Response.json({ ok: true }, { headers: cors });
    }

    if (url.pathname === "/summary" && request.method === "GET") {
      if (!env.DASHBOARD_TOKEN || request.headers.get("Authorization") !== `Bearer ${env.DASHBOARD_TOKEN}`)
        return Response.json({ error: "Unauthorized" }, { status: 401, headers: cors });
      const days = Math.min(90, Math.max(1, Number(url.searchParams.get("days") || 7)));
      const since = new Date(Date.now() - days * 86400000).toISOString();
      const totals = await env.DB.prepare("SELECT event, COUNT(*) AS total FROM events WHERE created_at >= ? GROUP BY event").bind(since).all();
      const daily = await env.DB.prepare("SELECT substr(created_at,1,10) AS day, COUNT(*) AS total FROM events WHERE created_at >= ? GROUP BY day ORDER BY day").bind(since).all();
      return Response.json({ days, totals: totals.results, daily: daily.results }, { headers: cors });
    }
    return Response.json({ error: "Not found" }, { status: 404, headers: cors });
  }
};