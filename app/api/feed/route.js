import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

export async function GET() {
  const { data, error } = await supabase
    .from("posts")
    .select(`
      id, type, content, proof_url, created_at,
      reactions_fire, reactions_lol, reactions_respect,
      players ( name ),
      prompts ( type, text )
    `)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) return Response.json({ ok: false, error: error.message }, { status: 500 });

  const items = (data || []).map((p) => ({
    id: p.id,
    createdAt: p.created_at,
    postType: p.type,
    content: p.content,
    proofUrl: p.proof_url,
    reactions: { fire: p.reactions_fire, lol: p.reactions_lol, respect: p.reactions_respect },
    playerName: p.players?.name || "Unknown",
    prompt: { type: p.prompts?.type, text: p.prompts?.text },
  }));

  return Response.json({ ok: true, items });
}