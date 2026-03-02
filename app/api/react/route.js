import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const postId = (body?.postId || "").toString().trim();
  const reaction = (body?.reaction || "").toString().trim(); // fire|lol|respect

  if (!postId) return Response.json({ ok: false, error: "postId required" }, { status: 400 });
  if (!["fire", "lol", "respect"].includes(reaction)) {
    return Response.json({ ok: false, error: "reaction must be fire|lol|respect" }, { status: 400 });
  }

  const field =
    reaction === "fire" ? "reactions_fire" : reaction === "lol" ? "reactions_lol" : "reactions_respect";

  const { data: current, error: e1 } = await supabase
    .from("posts")
    .select(`id, ${field}`)
    .eq("id", postId)
    .single();

  if (e1) return Response.json({ ok: false, error: e1.message }, { status: 500 });

  const nextVal = (current?.[field] || 0) + 1;

  const { error: e2 } = await supabase
    .from("posts")
    .update({ [field]: nextVal })
    .eq("id", postId);

  if (e2) return Response.json({ ok: false, error: e2.message }, { status: 500 });

  return Response.json({ ok: true });
}