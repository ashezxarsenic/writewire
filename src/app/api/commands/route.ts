import { NextResponse } from "next/server";
import { db } from "@/db";
import { customCommands } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  try {
    const list = await db.select().from(customCommands).orderBy(desc(customCommands.createdAt));
    return NextResponse.json({ commands: list });
  } catch (error) {
    console.error("Error fetching commands:", error);
    return NextResponse.json({ error: "Failed to fetch commands" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { label, description, category, snippet } = body;

    if (!label || !snippet) {
      return NextResponse.json({ error: "Label and snippet are required" }, { status: 400 });
    }

    const newId = "cmd_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
    const newCommand = {
      id: newId,
      label,
      description: description || "",
      category: category || "Custom",
      snippet,
    };

    await db.insert(customCommands).values(newCommand);
    return NextResponse.json({ success: true, command: newCommand });
  } catch (error) {
    console.error("Error creating custom command:", error);
    return NextResponse.json({ error: "Failed to create command" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    await db.delete(customCommands).where(eq(customCommands.id, id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting command:", error);
    return NextResponse.json({ error: "Failed to delete command" }, { status: 500 });
  }
}
