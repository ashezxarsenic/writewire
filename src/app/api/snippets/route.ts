import { NextResponse } from "next/server";
import { db } from "@/db";
import { snippets } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  try {
    const list = await db.select().from(snippets).orderBy(desc(snippets.createdAt));
    return NextResponse.json({ snippets: list });
  } catch (error) {
    console.error("Error fetching snippets:", error);
    return NextResponse.json({ error: "Failed to fetch snippets" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { title, language, code, description } = body;

    if (!title || !code) {
      return NextResponse.json({ error: "Title and code are required" }, { status: 400 });
    }

    const newId = "snip_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
    const newSnippet = {
      id: newId,
      title,
      language: language || "html",
      code,
      description: description || "",
    };

    await db.insert(snippets).values(newSnippet);
    return NextResponse.json({ success: true, snippet: newSnippet });
  } catch (error) {
    console.error("Error creating snippet:", error);
    return NextResponse.json({ error: "Failed to create snippet" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    await db.delete(snippets).where(eq(snippets.id, id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting snippet:", error);
    return NextResponse.json({ error: "Failed to delete snippet" }, { status: 500 });
  }
}
