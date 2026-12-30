import { NextResponse } from "next/server";
import { db } from "@/db";
import { themes } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  try {
    const list = await db.select().from(themes).orderBy(desc(themes.createdAt));
    return NextResponse.json({ themes: list });
  } catch (error) {
    console.error("Error fetching themes:", error);
    return NextResponse.json({ error: "Failed to fetch themes" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, settings, isActive } = body;

    if (!name || !settings) {
      return NextResponse.json({ error: "Name and settings are required" }, { status: 400 });
    }

    const newId = "theme_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);

    if (isActive) {
      // Unset all other active themes
      await db.update(themes).set({ isActive: false });
    }

    const newTheme = {
      id: newId,
      name,
      isActive: Boolean(isActive),
      settings: typeof settings === "string" ? settings : JSON.stringify(settings),
    };

    await db.insert(themes).values(newTheme);
    return NextResponse.json({ success: true, theme: newTheme });
  } catch (error) {
    console.error("Error saving theme:", error);
    return NextResponse.json({ error: "Failed to save theme" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, name, settings, isActive } = body;

    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    if (isActive) {
      await db.update(themes).set({ isActive: false });
    }

    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (name !== undefined) updates.name = name;
    if (settings !== undefined) {
      updates.settings = typeof settings === "string" ? settings : JSON.stringify(settings);
    }
    if (isActive !== undefined) updates.isActive = isActive;

    await db.update(themes).set(updates).where(eq(themes.id, id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating theme:", error);
    return NextResponse.json({ error: "Failed to update theme" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    await db.delete(themes).where(eq(themes.id, id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting theme:", error);
    return NextResponse.json({ error: "Failed to delete theme" }, { status: 500 });
  }
}
