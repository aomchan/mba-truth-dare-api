import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

export async function POST(req) {
  const body = await req.json().catch(() => ({}));

  const playerId = (body?.playerId || "").toString().trim();
  const promptId = (body?.promptId || "").toString().trim();
  const type = (body?.type || "").toString().trim(); // truth_answer | dare_proof
  const content = (body?.content || "").toString().trim();
  const proofUrl = (body?.proofUrl || "").toString().trim();

  if (!playerId || !promptId) {
    return Response.json({ ok: false, error: "playerId and promptId required" }, { status: 400 });
  }
  if (!["truth_answer", "dare_proof"].includes(type)) {
    return Response.json({ ok: false, error: "type must be truth_answer or dare_proof" }, { status: 400 });
  }
  if (!content || content.length > 800) {
    return Response.json({ ok: false, error: "content required (1-800 chars)" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("posts")
    .insert({
      player_id: playerId,
      prompt_id: promptId,
      type,
      content,
      proof_url: proofUrl || null,
    })
    .select("id,created_at")
    .single();

  if (error) return Response.json({ ok: false, error: error.message }, { status: 500 });

  await supabase
    .from("players")
    .update({ last_active_at: new Date().toISOString() })
    .eq("id", playerId);

  return Response.json({ ok: true, postId: data.id, createdAt: data.created_at });
}