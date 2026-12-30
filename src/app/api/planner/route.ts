import { NextResponse } from "next/server";
import { db } from "@/db";
import { plannerEntries } from "@/db/schema";
import { eq, asc } from "drizzle-orm";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const month = searchParams.get("month");

    let query = db.select().from(plannerEntries);
    if (month) {
      query = query.where(eq(plannerEntries.month, month)) as typeof query;
    }

    const entries = await query.orderBy(asc(plannerEntries.day), asc(plannerEntries.createdAt));
    return NextResponse.json({ entries });
  } catch (error) {
    console.error("Error fetching planner:", error);
    return NextResponse.json({ error: "Failed to fetch planner" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { month, day, title, content } = body;

    const newId = "plan_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
    const entry = {
      id: newId,
      month: month || "January",
      day: Number(day) || 1,
      title: title || "New Plan Item",
      content: content || "",
      completed: false,
    };

    await db.insert(plannerEntries).values(entry);
    return NextResponse.json({ success: true, entry });
  } catch (error) {
    console.error("Error creating planner entry:", error);
    return NextResponse.json({ error: "Failed to create planner entry" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, completed, title, content, day, month } = body;

    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (completed !== undefined) updates.completed = completed;
    if (title !== undefined) updates.title = title;
    if (content !== undefined) updates.content = content;
    if (day !== undefined) updates.day = day;
    if (month !== undefined) updates.month = month;

    await db.update(plannerEntries).set(updates).where(eq(plannerEntries.id, id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating planner entry:", error);
    return NextResponse.json({ error: "Failed to update planner entry" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    await db.delete(plannerEntries).where(eq(plannerEntries.id, id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting planner entry:", error);
    return NextResponse.json({ error: "Failed to delete planner entry" }, { status: 500 });
  }
}
