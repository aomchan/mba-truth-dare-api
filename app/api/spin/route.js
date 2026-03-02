import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const playerId = (body?.playerId || "").toString().trim();

  if (!playerId) {
    return Response.json({ ok: false, error: "playerId required" }, { status: 400 });
  }

  // Choose truth 60% / dare 40%
  const type = Math.random() < 0.6 ? "truth" : "dare";

  const { data, error } = await supabase
    .from("prompts")
    .select("id,type,text")
    .eq("enabled", true)
    .eq("type", type);

  if (error) return Response.json({ ok: false, error: error.message }, { status: 500 });
  if (!data || data.length === 0) {
    return Response.json({ ok: false, error: `No prompts for type=${type}` }, { status: 400 });
  }

  const pick = data[Math.floor(Math.random() * data.length)];

  await supabase
    .from("players")
    .update({ last_active_at: new Date().toISOString() })
    .eq("id", playerId);

  return Response.json({ ok: true, type: pick.type, promptId: pick.id, text: pick.text });
}