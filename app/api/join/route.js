import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const name = (body?.name || "").toString().trim();

  if (!name) {
    return Response.json({ ok: false, error: "Name required" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("players")
    .insert({ name, last_active_at: new Date().toISOString() })
    .select("id,name")
    .single();

  if (error) {
    return Response.json({ ok: false, error: error.message }, { status: 500 });
  }

  return Response.json({ ok: true, playerId: data.id, name: data.name });
}