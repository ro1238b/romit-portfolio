import { NextResponse } from "next/server";
import { getContent, saveContent } from "@/lib/content";
import { isAdmin } from "@/lib/auth";
import type { Content } from "@/lib/types";

export async function GET() {
  return NextResponse.json(await getContent(), {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function PUT(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const content = (await request.json()) as Content;
  if (!content?.hero || !content?.experience || !content?.projects) {
    return NextResponse.json({ error: "Invalid content structure" }, { status: 400 });
  }

  const url = await saveContent(content);
  return NextResponse.json({ ok: true, url });
}
