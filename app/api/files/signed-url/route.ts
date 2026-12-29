import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { STORAGE_BUCKET } from "@/lib/constants";

interface SignedUrlBody {
  fileId?: string;
  expiresIn?: number;
  download?: boolean;
}

export async function POST(request: Request) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase environment is not configured." },
      { status: 503 },
    );
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: SignedUrlBody;
  try {
    body = (await request.json()) as SignedUrlBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const fileId = body.fileId?.trim();
  if (!fileId) {
    return NextResponse.json({ error: "fileId is required" }, { status: 400 });
  }

  const rawExpiry = Number(body.expiresIn ?? 3600);
  const expiresIn = Math.min(Math.max(Number.isFinite(rawExpiry) ? rawExpiry : 3600, 60), 86400);

  // Scoped by RLS + explicit user_id check
  const { data: file, error: fileError } = await supabase
    .from("files")
    .select("id, name, storage_path")
    .eq("id", fileId)
    .eq("user_id", user.id)
    .single();

  if (fileError || !file) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  const { data: signed, error: signError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .createSignedUrl(file.storage_path, expiresIn, {
      download: body.download ? file.name : false,
    });

  if (signError || !signed?.signedUrl) {
    return NextResponse.json(
      { error: signError?.message ?? "Failed to create signed URL" },
      { status: 500 },
    );
  }

  await supabase.from("activity_logs").insert({
    user_id: user.id,
    action: body.download ? "download" : "share",
    target_name: file.name,
    file_id: file.id,
    metadata: { expires_in: expiresIn },
  });

  return NextResponse.json({
    signedUrl: signed.signedUrl,
    expiresIn,
    expiresAt: new Date(Date.now() + expiresIn * 1000).toISOString(),
  });
}
