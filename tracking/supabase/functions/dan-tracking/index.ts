import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Content-Type": "application/json",
};
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: cors });
const allowed = new Set(["page_view","service_interest","whatsapp_click","line_click","phone_click","directions_click","instagram_click","generate_lead"]);

Deno.serve(async (req) => {
  const url = new URL(req.url);
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const dashboardToken = Deno.env.get("DASHBOARD_TOKEN");
  if (!supabaseUrl || !serviceKey || !dashboardToken) return json({ error: "Server configuration incomplete" }, 500);
  const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

  if (url.pathname.endsWith("/event") && req.method === "POST") {
    let body: Record<string, unknown>;
    try { body = await req.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
    if (typeof body.event !== "string" || !allowed.has(body.event)) return json({ error: "Unsupported event" }, 400);
    const { error } = await db.from("events").insert({
      event: body.event,
      service: String(body.service || "").slice(0, 40),
      page_path: String(body.page_path || "/").slice(0, 200),
      session_id: String(body.session_id || "").slice(0, 80),
    });
    if (error) return json({ error: "Could not store event" }, 500);
    return json({ ok: true });
  }

  if (url.pathname.endsWith("/summary") && req.method === "GET") {
    if (req.headers.get("Authorization") !== `Bearer ${dashboardToken}`) return json({ error: "Unauthorized" }, 401);
    const days = Math.min(90, Math.max(1, Number(url.searchParams.get("days") || 7)));
    const since = new Date(Date.now() - days * 86400000).toISOString();
    const { data, error } = await db.from("events").select("event,created_at").gte("created_at", since).order("created_at", { ascending: true }).limit(10000);
    if (error) return json({ error: "Could not load summary" }, 500);
    const totals = new Map<string, number>();
    const daily = new Map<string, number>();
    for (const row of data || []) {
      totals.set(row.event, (totals.get(row.event) || 0) + 1);
      const day = String(row.created_at).slice(0, 10);
      daily.set(day, (daily.get(day) || 0) + 1);
    }
    return json({ days, totals: [...totals].map(([event, total]) => ({ event, total })), daily: [...daily].sort(([a], [b]) => a.localeCompare(b)).map(([day, total]) => ({ day, total })) });
  }
  if (url.pathname.endsWith("/health") && req.method === "GET") return json({ ok: true, service: "D'AN TRACKING / Supabase" });
  return json({ error: "Not found" }, 404);
});
