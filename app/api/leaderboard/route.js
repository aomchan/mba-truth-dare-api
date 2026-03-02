import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

export async function GET() {
  const { data: players, error: e1 } = await supabase
    .from("players")
    .select("id,name,last_active_at");

  if (e1) return Response.json({ ok: false, error: e1.message }, { status: 500 });

  const { data: posts, error: e2 } = await supabase
    .from("posts")
    .select("player_id");

  if (e2) return Response.json({ ok: false, error: e2.message }, { status: 500 });

  const counts = new Map();
  for (const p of posts || []) {
    counts.set(p.player_id, (counts.get(p.player_id) || 0) + 1);
  }

  const items = (players || [])
    .map((pl) => ({
      playerId: pl.id,
      name: pl.name,
      points: counts.get(pl.id) || 0,
      lastActiveAt: pl.last_active_at,
    }))
    .sort((a, b) => b.points - a.points);

  return Response.json({ ok: true, items });
}
