import { NextResponse } from "next/server";
import { db } from "@/db";
import {
  filesAndFolders,
  plannerEntries,
  assets,
  snippets,
  themes,
  customCommands,
} from "@/db/schema";
import { eq, desc, asc } from "drizzle-orm";

// Sample initial data if tables are empty
export async function GET() {
  try {
    const allFiles = await db
      .select()
      .from(filesAndFolders)
      .orderBy(asc(filesAndFolders.orderIndex), asc(filesAndFolders.name));

    if (allFiles.length === 0) {
      await seedInitialData();
      const seededFiles = await db
        .select()
        .from(filesAndFolders)
        .orderBy(asc(filesAndFolders.orderIndex));
      return NextResponse.json({ files: seededFiles });
    }

    return NextResponse.json({ files: allFiles });
  } catch (error) {
    console.error("Error fetching files:", error);
    return NextResponse.json({ error: "Failed to fetch files" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, isFolder, parentId, content, icon } = body;

    const newId = "file_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7);
    const newRecord = {
      id: newId,
      name: name || (isFolder ? "New Folder" : "Untitled Note"),
      isFolder: Boolean(isFolder),
      parentId: parentId || null,
      content: content || (isFolder ? "" : JSON.stringify({
        title: name || "Untitled Note",
        blocks: [
          {
            id: "b_" + Date.now(),
            type: "paragraph",
            content: "Welcome to writewire. Press '/' for headings, colors, bullets, or custom widgets.",
            color: "",
            size: "normal",
          },
        ],
      })),
      icon: icon || (isFolder ? "folder" : "file-text"),
      orderIndex: Date.now(),
    };

    await db.insert(filesAndFolders).values(newRecord);
    return NextResponse.json({ success: true, file: newRecord });
  } catch (error) {
    console.error("Error creating file/folder:", error);
    return NextResponse.json({ error: "Failed to create" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, name, content, icon, parentId } = body;

    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (name !== undefined) updates.name = name;
    if (content !== undefined) updates.content = content;
    if (icon !== undefined) updates.icon = icon;
    if (parentId !== undefined) updates.parentId = parentId;

    await db.update(filesAndFolders).set(updates).where(eq(filesAndFolders.id, id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating file/folder:", error);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    // Delete item and children
    await db.delete(filesAndFolders).where(eq(filesAndFolders.id, id));
    await db.delete(filesAndFolders).where(eq(filesAndFolders.parentId, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting file/folder:", error);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}

async function seedInitialData() {
  const rootFolderId = "f_journal";
  const docsFolderId = "f_docs";

  await db.insert(filesAndFolders).values([
    {
      id: rootFolderId,
      name: "Daily Journals",
      isFolder: true,
      parentId: null,
      icon: "folder",
      orderIndex: 1,
    },
    {
      id: "note_welcome",
      name: "Welcome to writewire",
      isFolder: false,
      parentId: rootFolderId,
      icon: "sparkles",
      content: JSON.stringify({
        title: "Welcome to writewire",
        blocks: [
          {
            id: "b1",
            type: "heading1",
            content: "⚡ writewire: Siyuan-Style Bullet Notes",
            color: "#22c55e",
            size: "xl",
          },
          {
            id: "b2",
            type: "callout",
            content: "Tip: Press '/' anywhere on a new line to open the command palette with text formatting, colors, bullets, setup blocks, and custom commands.",
            color: "#22c55e",
            size: "normal",
          },
          {
            id: "b3",
            type: "bullet",
            content: "Bullet point: Foldable, indentable, outdentable notes",
            color: "",
            size: "normal",
          },
          {
            id: "b4",
            type: "task",
            content: "Check off your daily tasks right here in line",
            checked: true,
            color: "",
            size: "normal",
          },
          {
            id: "b5",
            type: "html_widget",
            content: `<div style="background: linear-gradient(135deg, #111827, #1f2937); border: 1px solid #22c55e44; border-radius: 12px; padding: 16px; margin: 12px 0; color: #f3f4f6; font-family: sans-serif;">
  <div style="display: flex; align-items: center; justify-content: space-between;">
    <h3 style="margin: 0; color: #22c55e; font-size: 16px; display: flex; align-items: center; gap: 8px;">
      <span>🟢</span> Live Interactive Widget
    </h3>
    <span style="font-size: 11px; background: #22c55e22; color: #22c55e; padding: 2px 8px; border-radius: 999px;">HTML+CSS+JS</span>
  </div>
  <p style="font-size: 13px; color: #9ca3af; margin: 8px 0;">This widget is rendered right in your note. Try clicking the counter below!</p>
  <div style="display: flex; gap: 10px; align-items: center; margin-top: 10px;">
    <button onclick="let el=document.getElementById('cnt'); el.innerText=parseInt(el.innerText)+1" style="background:#22c55e; color:#052e16; border:none; padding:6px 14px; border-radius:6px; font-weight:bold; cursor:pointer;">+ Increment</button>
    <span style="font-size: 14px;">Count: <strong id="cnt" style="color:#22c55e;">0</strong></span>
  </div>
</div>`,
            color: "",
            size: "normal",
          },
          {
            id: "b6",
            type: "toggle",
            content: "Click to toggle this dropdown list",
            expanded: true,
            children: [
              "Sub-bullet 1: HTML, CSS, and light JS codes are supported live in notes",
              "Sub-bullet 2: Create new CSS layouts, widgets, dropdowns, and text effects",
              "Sub-bullet 3: Full Theme Creator lets you click any UI element to restyle it",
            ],
            color: "",
            size: "normal",
          },
        ],
      }),
      orderIndex: 2,
    },
    {
      id: docsFolderId,
      name: "CSS & JS Widgets",
      isFolder: true,
      parentId: null,
      icon: "code2",
      orderIndex: 3,
    },
    {
      id: "note_widgets",
      name: "Interactive Dropdowns & Effects",
      isFolder: false,
      parentId: docsFolderId,
      icon: "file-code",
      content: JSON.stringify({
        title: "Interactive Dropdowns & Effects",
        blocks: [
          {
            id: "bw1",
            type: "heading2",
            content: "🎨 Custom CSS & Interactive Effects in Notes",
            color: "#06b6d4",
            size: "large",
          },
          {
            id: "bw2",
            type: "html_widget",
            content: `<details style="background: #18181b; border: 1px solid #3f3f46; border-radius: 8px; padding: 12px; margin: 10px 0; color: #e4e4e7;">
  <summary style="font-weight: 600; cursor: pointer; color: #38bdf8;">▶ Custom CSS Collapsible FAQ Box</summary>
  <p style="margin-top: 8px; font-size: 13px; color: #a1a1aa; line-height: 1.5;">
    HTML &lt;details&gt; and &lt;summary&gt; tags render natively in your bullet notes with zero external plugins.
  </p>
</details>`,
            color: "",
            size: "normal",
          },
        ],
      }),
      orderIndex: 4,
    },
  ]);

  // Seed sample planner entries for current months
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  const samplePlanner = [
    {
      id: "plan_1",
      month: "March",
      day: 15,
      title: "Design custom neon bullet note layout",
      content: "Created CSS grid layout with glowing audio frequency accents.",
      completed: true,
    },
    {
      id: "plan_2",
      month: "March",
      day: 18,
      title: "Experiment with live JS widgets in notes",
      content: "Add audio frequency visualizer widget and interactive task list.",
      completed: false,
    },
    {
      id: "plan_3",
      month: "April",
      day: 1,
      title: "Q2 System Architecture & Themes",
      content: "Assemble new dark cyber theme with Siyuan compact icons.",
      completed: false,
    },
  ];

  for (const entry of samplePlanner) {
    await db.insert(plannerEntries).values(entry);
  }

  // Seed sample code snippets
  await db.insert(snippets).values([
    {
      id: "snip_counter",
      title: "Interactive Counter Widget",
      language: "html",
      code: `<div style="background:#09090b; border:1px solid #22c55e; border-radius:8px; padding:12px; color:#fff;">
  <span style="font-size:12px; color:#22c55e;">● LIVE WIDGET</span>
  <div style="display:flex; align-items:center; gap:8px; margin-top:8px;">
    <button onclick="this.nextElementSibling.innerText++" style="background:#22c55e; color:#000; border:none; padding:4px 10px; border-radius:4px; font-weight:bold; cursor:pointer;">+ Count</button>
    <span style="font-size:16px; font-weight:bold; color:#22c55e;">0</span>
  </div>
</div>`,
      description: "Lightweight HTML+JS click counter for daily tracking",
    },
    {
      id: "snip_neon_callout",
      title: "Neon Cyber Callout Box",
      language: "css",
      code: `<div style="background:rgba(34,197,94,0.07); border-left:4px solid #22c55e; padding:12px 16px; border-radius:0 8px 8px 0; box-shadow:0 0 15px rgba(34,197,94,0.15); color:#e2e8f0; font-family:monospace;">
  <strong style="color:#22c55e;">⚡ SYSTEM NOTICE:</strong> Note layout with glowing neon border styling.
</div>`,
      description: "Glowing neon callout container with CSS box-shadow",
    },
    {
      id: "snip_toggle_dropdown",
      title: "HTML5 Accordion Dropdown",
      language: "html",
      code: `<details style="background:#1e1e24; border:1px solid #33333d; border-radius:6px; padding:10px; color:#ddd;">
  <summary style="cursor:pointer; font-weight:600; color:#22c55e;">▼ Click to expand dropdown list</summary>
  <div style="margin-top:8px; padding-top:8px; border-top:1px dashed #33333d; font-size:13px; color:#aaa;">
    • First nested bullet item<br/>
    • Second nested bullet item<br/>
    • Interactive nested widgets can be added here
  </div>
</details>`,
      description: "Native collapsible dropdown list for compact notes",
    },
  ]);

  // Seed sample assets
  await db.insert(assets).values([
    {
      id: "asset_sample_wave",
      name: "writewire-soundwave.svg",
      type: "image",
      url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 40' fill='none' stroke='%2322c55e' stroke-width='2'><path d='M0 20 L20 20 L30 5 L40 35 L50 12 L60 28 L70 20 L90 20 L100 2 L110 38 L120 10 L130 30 L140 20 L160 20 L170 8 L180 32 L190 20 L200 20'/></svg>",
      size: "1.2 KB",
    },
    {
      id: "asset_cyber_glow",
      name: "neon-accent.png",
      type: "image",
      url: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&q=80",
      size: "84 KB",
    },
  ]);

  // Seed sample custom commands
  await db.insert(customCommands).values([
    {
      id: "cmd_1",
      label: "Neon Progress Tracker Widget",
      description: "Interactive slider with live percentage display",
      category: "Widgets",
      snippet: `<div style="background:#121214; border:1px solid #22c55e55; border-radius:8px; padding:12px; color:#fff;">
  <div style="display:flex; justify-content:space-between; font-size:12px; color:#22c55e;">
    <span>⚡ Progress Tracker</span>
    <span id="p_val">50%</span>
  </div>
  <input type="range" min="0" max="100" value="50" oninput="document.getElementById('p_val').innerText = this.value + '%'" style="width:100%; accent-color:#22c55e; margin-top:8px;" />
</div>`,
    },
    {
      id: "cmd_2",
      label: "Two-Column Note Grid",
      description: "Side-by-side comparison layout in CSS",
      category: "Layouts",
      snippet: `<div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin:10px 0;">
  <div style="background:#18181b; border:1px solid #27272a; padding:12px; border-radius:8px;">
    <h4 style="color:#22c55e; margin:0 0 6px 0; font-size:14px;">Left Column</h4>
    <p style="font-size:12px; color:#a1a1aa; margin:0;">Enter ideas or bullets here...</p>
  </div>
  <div style="background:#18181b; border:1px solid #27272a; padding:12px; border-radius:8px;">
    <h4 style="color:#06b6d4; margin:0 0 6px 0; font-size:14px;">Right Column</h4>
    <p style="font-size:12px; color:#a1a1aa; margin:0;">Enter notes or reflections here...</p>
  </div>
</div>`,
    },
  ]);

  // Seed default theme
  await db.insert(themes).values([
    {
      id: "theme_default",
      name: "Siyuan Dark Cyberwire",
      isActive: true,
      settings: JSON.stringify({
        appBg: "#121214",
        sidebarLeftBg: "#18181b",
        sidebarRightBg: "#18181b",
        topBarBg: "#141416",
        mainEditorBg: "#121214",
        accentColor: "#22c55e",
        textColor: "#f3f4f6",
        fontSize: "14px",
        fontFamily: "sans-serif",
        borderStyle: "solid",
        borderWidth: "1px",
        borderColor: "#27272a",
        borderRadius: "8px",
        leftPanelLayout: "tree", // "tree", "compact", "pills", "cozy"
        folderIcon: "folder",
        fileIcon: "file-text",
        hiddenElements: {},
      }),
    },
  ]);
}
