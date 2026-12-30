"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Type,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  CheckSquare,
  ChevronRight,
  ChevronDown,
  Quote,
  AlertCircle,
  Minus,
  Code2,
  Sparkles,
  Terminal,
  Activity,
  Plus,
  Trash2,
  Eye,
  Edit,
  Play,
  ArrowUp,
  ArrowDown,
  Palette,
  Maximize2,
  CheckCircle2,
  Sliders,
  Copy,
  FolderOpen,
} from "lucide-react";
import { NoteBlock, NoteData, CustomCommand, ThemeSettings } from "@/types";

interface NoteEditorProps {
  noteId: string;
  noteTitle: string;
  noteData: NoteData;
  customCommands: CustomCommand[];
  onSaveNote: (data: NoteData) => void;
  themeSettings?: ThemeSettings;
  isThemeReplica?: boolean;
  onInspectElement?: (elementId: string, elementLabel: string) => void;
}

export default function NoteEditor({
  noteId,
  noteTitle,
  noteData,
  customCommands,
  onSaveNote,
  themeSettings,
  isThemeReplica = false,
  onInspectElement,
}: NoteEditorProps) {
  const [title, setTitle] = useState(noteTitle || "Untitled Note");
  const [blocks, setBlocks] = useState<NoteBlock[]>(noteData.blocks || []);
  const [activeBlockIndex, setActiveBlockIndex] = useState<number | null>(null);

  // Slash command menu state
  const [slashMenuOpen, setSlashMenuOpen] = useState(false);
  const [slashBlockIndex, setSlashBlockIndex] = useState<number | null>(null);
  const [slashSearch, setSlashSearch] = useState("");
  const slashMenuRef = useRef<HTMLDivElement>(null);

  // View mode: 'edit' or 'live_preview'
  const [viewMode, setViewMode] = useState<"edit" | "preview">("edit");

  // Keep internal state updated when noteId or noteData changes
  useEffect(() => {
    setTitle(noteTitle || "Untitled Note");
    setBlocks(
      noteData.blocks && noteData.blocks.length > 0
        ? noteData.blocks
        : [
            {
              id: "b_" + Date.now(),
              type: "paragraph",
              content: "",
              size: "normal",
            },
          ]
    );
  }, [noteId, noteTitle, noteData]);

  // Debounced auto-save
  const saveTimerRef = useRef<NodeJS.Timeout | null>(null);
  const triggerSave = (newBlocks: NoteBlock[], newTitle = title) => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      onSaveNote({
        title: newTitle,
        blocks: newBlocks,
      });
    }, 600);
  };

  const updateBlock = (index: number, updates: Partial<NoteBlock>) => {
    setBlocks((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], ...updates };
      triggerSave(next);
      return next;
    });
  };

  const addBlockBelow = (index: number, type: NoteBlock["type"] = "paragraph") => {
    const newBlock: NoteBlock = {
      id: "b_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5),
      type,
      content: "",
      size: "normal",
    };
    setBlocks((prev) => {
      const next = [...prev];
      next.splice(index + 1, 0, newBlock);
      triggerSave(next);
      return next;
    });
    setActiveBlockIndex(index + 1);
  };

  const deleteBlock = (index: number) => {
    if (blocks.length <= 1) {
      // Don't delete last block, just clear it
      updateBlock(0, { content: "", type: "paragraph" });
      return;
    }
    setBlocks((prev) => {
      const next = prev.filter((_, i) => i !== index);
      triggerSave(next);
      return next;
    });
  };

  const moveBlock = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= blocks.length) return;

    setBlocks((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[targetIndex];
      next[targetIndex] = temp;
      triggerSave(next);
      return next;
    });
  };

  // Slash command handler
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>, index: number) => {
    if (e.key === "/" && (e.currentTarget.value === "" || e.currentTarget.value.endsWith(" "))) {
      setSlashMenuOpen(true);
      setSlashBlockIndex(index);
      setSlashSearch("");
    } else if (e.key === "Enter" && !e.shiftKey && blocks[index].type !== "html_widget") {
      e.preventDefault();
      addBlockBelow(index, blocks[index].type === "bullet" ? "bullet" : blocks[index].type === "task" ? "task" : "paragraph");
    } else if (e.key === "Backspace" && blocks[index].content === "" && blocks.length > 1) {
      e.preventDefault();
      deleteBlock(index);
      setActiveBlockIndex(Math.max(0, index - 1));
    } else if (e.key === "Tab") {
      e.preventDefault();
      const currentIndent = blocks[index].indent || 0;
      const newIndent = e.shiftKey ? Math.max(0, currentIndent - 1) : Math.min(3, currentIndent + 1);
      updateBlock(index, { indent: newIndent });
    }
  };

  const selectSlashCommand = (action: {
    type?: NoteBlock["type"];
    content?: string;
    size?: NoteBlock["size"];
    color?: string;
    bgColor?: string;
    template?: string;
  }) => {
    if (slashBlockIndex === null) return;

    const current = blocks[slashBlockIndex];
    const newUpdates: Partial<NoteBlock> = {};

    if (action.type) newUpdates.type = action.type;
    if (action.size) newUpdates.size = action.size;
    if (action.color !== undefined) newUpdates.color = action.color;
    if (action.bgColor !== undefined) newUpdates.bgColor = action.bgColor;
    if (action.template) newUpdates.content = action.template;
    else if (action.content) newUpdates.content = action.content;

    // Clean up trailing slash from content
    if (current.content.endsWith("/")) {
      newUpdates.content = (newUpdates.content ?? current.content.slice(0, -1)).trim();
    }

    updateBlock(slashBlockIndex, newUpdates);
    setSlashMenuOpen(false);
    setSlashBlockIndex(null);
  };

  // Click outside to close slash menu
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (slashMenuRef.current && !slashMenuRef.current.contains(event.target as Node)) {
        setSlashMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const customEditorStyle = themeSettings?.customComponentStyles?.["main_editor"];
  const isHidden = themeSettings?.hiddenElements?.["main_editor"];

  if (isHidden) return null;

  return (
    <main
      id="main_editor"
      onClick={isThemeReplica ? () => onInspectElement?.("main_editor", "Main Note Page Area") : undefined}
      className={`flex-1 flex flex-col h-full overflow-hidden select-text transition-colors ${
        isThemeReplica ? "cursor-pointer hover:ring-2 hover:ring-[#22c55e]/70" : ""
      }`}
      style={{
        backgroundColor: customEditorStyle?.bg || themeSettings?.mainEditorBg || "#121214",
        color: customEditorStyle?.textColor || themeSettings?.textColor || "#f3f4f6",
        fontFamily: themeSettings?.fontFamily || "sans-serif",
      }}
    >
      {/* Editor Header: Title & View Mode Toggle */}
      <div
        id="note_header"
        onClick={isThemeReplica ? (e) => { e.stopPropagation(); onInspectElement?.("note_header", "Note Title & Toolbar"); } : undefined}
        className="px-6 py-4 border-b border-zinc-800/80 flex items-center justify-between gap-4 shrink-0"
      >
        <div className="flex-1 max-w-2xl">
          <input
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              triggerSave(blocks, e.target.value);
            }}
            placeholder="Untitled Note..."
            className="w-full bg-transparent text-2xl sm:text-3xl font-bold tracking-tight text-white placeholder-zinc-600 focus:outline-none font-mono"
            style={{
              color: themeSettings?.customComponentStyles?.["note_title"]?.textColor || themeSettings?.textColor || "#ffffff",
            }}
          />
        </div>

        {/* Live Preview / Code Mode Toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode(viewMode === "edit" ? "preview" : "edit")}
            className={`px-2.5 py-1 rounded text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer border ${
              viewMode === "preview"
                ? "bg-[#22c55e]/20 text-[#22c55e] border-[#22c55e]/40 shadow-[0_0_10px_#22c55e22]"
                : "bg-zinc-800 text-zinc-300 border-zinc-700 hover:border-zinc-600"
            }`}
          >
            {viewMode === "preview" ? (
              <>
                <Edit className="w-3.5 h-3.5 text-[#22c55e]" />
                <span>Edit Mode</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-[#22c55e]" />
                <span>Live Preview Mode</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Blocks Container */}
      <div
        id="note_content_area"
        onClick={isThemeReplica ? (e) => { e.stopPropagation(); onInspectElement?.("note_content_area", "Note Content Area (Blocks)"); } : undefined}
        className="flex-1 overflow-y-auto px-6 py-6 space-y-1.5 max-w-4xl w-full mx-auto"
      >
        {blocks.map((block, index) => renderBlock(block, index))}

        {/* Append button at the bottom */}
        <div className="pt-4 pb-12 flex items-center gap-2">
          <button
            onClick={() => addBlockBelow(blocks.length - 1)}
            className="text-xs text-zinc-400 hover:text-[#22c55e] flex items-center gap-1.5 px-2.5 py-1 rounded border border-dashed border-zinc-800 hover:border-[#22c55e]/40 transition-colors font-mono cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add block (or type &apos;/&apos; for commands)</span>
          </button>
        </div>
      </div>

      {/* ---------------- SLASH COMMAND MENU ---------------- */}
      {slashMenuOpen && slashBlockIndex !== null && (
        <div
          ref={slashMenuRef}
          className="fixed z-50 w-80 max-h-96 overflow-y-auto rounded-lg shadow-2xl border bg-zinc-900 border-zinc-700 text-white py-1 animate-in fade-in zoom-in-95 duration-100"
          style={{
            top: "160px",
            left: "max(240px, calc(50vw - 160px))",
            boxShadow: "0 10px 30px -10px rgba(0,0,0,0.8), 0 0 15px rgba(34,197,94,0.2)",
          }}
        >
          {/* Search filter */}
          <div className="px-3 py-2 border-b border-zinc-800">
            <input
              type="text"
              placeholder="Search headings, colors, bullets, setup..."
              value={slashSearch}
              autoFocus
              onChange={(e) => setSlashSearch(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-[#22c55e]"
            />
          </div>

          <div className="py-1 text-xs space-y-2">
            {/* Category: Headings & Paragraph */}
            {filterMatches("heading paragraph title text", slashSearch) && (
              <div>
                <div className="px-3 py-1 text-[10px] font-mono text-zinc-400 uppercase tracking-wider font-semibold">
                  Headings &amp; Text
                </div>
                <SlashItem
                  icon={<Heading1 className="w-4 h-4 text-emerald-400" />}
                  label="Heading 1"
                  desc="Large section header"
                  onClick={() => selectSlashCommand({ type: "heading1", size: "xl", color: "#22c55e" })}
                />
                <SlashItem
                  icon={<Heading2 className="w-4 h-4 text-cyan-400" />}
                  label="Heading 2"
                  desc="Medium subsection header"
                  onClick={() => selectSlashCommand({ type: "heading2", size: "large", color: "#06b6d4" })}
                />
                <SlashItem
                  icon={<Heading3 className="w-4 h-4 text-amber-400" />}
                  label="Heading 3"
                  desc="Small subsection header"
                  onClick={() => selectSlashCommand({ type: "heading3", size: "normal", color: "#f59e0b" })}
                />
                <SlashItem
                  icon={<Type className="w-4 h-4 text-zinc-300" />}
                  label="Paragraph"
                  desc="Standard plain text block"
                  onClick={() => selectSlashCommand({ type: "paragraph", size: "normal" })}
                />
              </div>
            )}

            {/* Category: Text Size */}
            {filterMatches("size large small xl mono font", slashSearch) && (
              <div className="border-t border-zinc-800/80 pt-1">
                <div className="px-3 py-1 text-[10px] font-mono text-zinc-400 uppercase tracking-wider font-semibold">
                  Text Size
                </div>
                <SlashItem
                  icon={<span className="font-bold text-sm text-zinc-200">XL</span>}
                  label="Extra Large"
                  desc="24px prominent text"
                  onClick={() => selectSlashCommand({ size: "xl" })}
                />
                <SlashItem
                  icon={<span className="font-medium text-xs text-zinc-200">LG</span>}
                  label="Large"
                  desc="18px highlighted text"
                  onClick={() => selectSlashCommand({ size: "large" })}
                />
                <SlashItem
                  icon={<span className="text-xs text-zinc-200">MD</span>}
                  label="Normal"
                  desc="14px standard size"
                  onClick={() => selectSlashCommand({ size: "normal" })}
                />
                <SlashItem
                  icon={<span className="text-[10px] text-zinc-400">SM</span>}
                  label="Small"
                  desc="12px compact footnote"
                  onClick={() => selectSlashCommand({ size: "small" })}
                />
                <SlashItem
                  icon={<Code2 className="w-4 h-4 text-violet-400" />}
                  label="Monospace Code Font"
                  desc="Technical monospace font"
                  onClick={() => selectSlashCommand({ size: "mono" })}
                />
              </div>
            )}

            {/* Category: Text Colors & Highlights */}
            {filterMatches("color highlight green cyan amber rose violet", slashSearch) && (
              <div className="border-t border-zinc-800/80 pt-1">
                <div className="px-3 py-1 text-[10px] font-mono text-zinc-400 uppercase tracking-wider font-semibold">
                  Colors &amp; Highlights
                </div>
                <div className="grid grid-cols-3 gap-1 px-3 py-1">
                  <button
                    onClick={() => selectSlashCommand({ color: "#22c55e" })}
                    className="p-1 rounded bg-[#22c55e]/15 hover:bg-[#22c55e]/30 text-[#22c55e] text-[11px] font-mono text-center border border-[#22c55e]/40"
                  >
                    Neon Green
                  </button>
                  <button
                    onClick={() => selectSlashCommand({ color: "#06b6d4" })}
                    className="p-1 rounded bg-cyan-500/15 hover:bg-cyan-500/30 text-cyan-400 text-[11px] font-mono text-center border border-cyan-500/40"
                  >
                    Electric Cyan
                  </button>
                  <button
                    onClick={() => selectSlashCommand({ color: "#f59e0b" })}
                    className="p-1 rounded bg-amber-500/15 hover:bg-amber-500/30 text-amber-400 text-[11px] font-mono text-center border border-amber-500/40"
                  >
                    Amber Gold
                  </button>
                  <button
                    onClick={() => selectSlashCommand({ color: "#f43f5e" })}
                    className="p-1 rounded bg-rose-500/15 hover:bg-rose-500/30 text-rose-400 text-[11px] font-mono text-center border border-rose-500/40"
                  >
                    Rose Pink
                  </button>
                  <button
                    onClick={() => selectSlashCommand({ color: "#a855f7" })}
                    className="p-1 rounded bg-violet-500/15 hover:bg-violet-500/30 text-violet-400 text-[11px] font-mono text-center border border-violet-500/40"
                  >
                    Violet
                  </button>
                  <button
                    onClick={() => selectSlashCommand({ color: "" })}
                    className="p-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[11px] font-mono text-center border border-zinc-700"
                  >
                    Default
                  </button>
                </div>
              </div>
            )}

            {/* Category: Bullets & Structure */}
            {filterMatches("bullet list numbered task checkbox toggle dropdown quote callout divider", slashSearch) && (
              <div className="border-t border-zinc-800/80 pt-1">
                <div className="px-3 py-1 text-[10px] font-mono text-zinc-400 uppercase tracking-wider font-semibold">
                  Bullets &amp; Structure
                </div>
                <SlashItem
                  icon={<List className="w-4 h-4 text-[#22c55e]" />}
                  label="Bullet List"
                  desc="Foldable bullet point with indent"
                  onClick={() => selectSlashCommand({ type: "bullet" })}
                />
                <SlashItem
                  icon={<ListOrdered className="w-4 h-4 text-cyan-400" />}
                  label="Numbered List"
                  desc="Sequential ordered list item"
                  onClick={() => selectSlashCommand({ type: "numbered" })}
                />
                <SlashItem
                  icon={<CheckSquare className="w-4 h-4 text-amber-400" />}
                  label="Task / Checkbox"
                  desc="Interactive to-do checkbox"
                  onClick={() => selectSlashCommand({ type: "task" })}
                />
                <SlashItem
                  icon={<ChevronRight className="w-4 h-4 text-violet-400" />}
                  label="Toggle / Dropdown List"
                  desc="Collapsible expandable block"
                  onClick={() => selectSlashCommand({ type: "toggle", template: "Click to toggle list" })}
                />
                <SlashItem
                  icon={<Quote className="w-4 h-4 text-zinc-400" />}
                  label="Quote Block"
                  desc="Capture citation or reflection"
                  onClick={() => selectSlashCommand({ type: "quote" })}
                />
                <SlashItem
                  icon={<AlertCircle className="w-4 h-4 text-[#22c55e]" />}
                  label="Callout Box"
                  desc="Prominent highlighted alert box"
                  onClick={() => selectSlashCommand({ type: "callout" })}
                />
                <SlashItem
                  icon={<Minus className="w-4 h-4 text-zinc-500" />}
                  label="Divider"
                  desc="Horizontal separating line"
                  onClick={() => selectSlashCommand({ type: "divider" })}
                />
              </div>
            )}

            {/* Category: Setup / HTML, CSS & Light JS */}
            {filterMatches("setup html css js widget interactive code script", slashSearch) && (
              <div className="border-t border-zinc-800/80 pt-1">
                <div className="px-3 py-1 text-[10px] font-mono text-[#22c55e] uppercase tracking-wider font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3" />
                  <span>Setup / HTML, CSS &amp; Light JS</span>
                </div>
                <SlashItem
                  icon={<Code2 className="w-4 h-4 text-[#22c55e]" />}
                  label="HTML/CSS/JS Live Widget"
                  desc="Render custom HTML, CSS layouts and JS widgets in note"
                  onClick={() =>
                    selectSlashCommand({
                      type: "html_widget",
                      template: `<div style="background:#18181b; border:1px solid #22c55e; border-radius:8px; padding:12px; color:#f4f4f5;">
  <h4 style="margin:0 0 6px 0; color:#22c55e;">⚡ Live Custom Widget</h4>
  <p style="margin:0 0 10px 0; font-size:12px; color:#a1a1aa;">Created with HTML, CSS, and light JS.</p>
  <button onclick="let v=document.getElementById('w_cnt'); v.innerText=parseInt(v.innerText)+1" style="background:#22c55e; color:#000; border:none; padding:4px 12px; border-radius:4px; font-weight:bold; cursor:pointer;">
    Click Me (<span id="w_cnt">0</span>)
  </button>
</div>`,
                    })
                  }
                />
                <SlashItem
                  icon={<Sliders className="w-4 h-4 text-cyan-400" />}
                  label="Interactive Slider Widget"
                  desc="Live range input widget"
                  onClick={() =>
                    selectSlashCommand({
                      type: "html_widget",
                      template: `<div style="background:#111827; border:1px solid #38bdf8; border-radius:8px; padding:12px; color:#fff;">
  <div style="display:flex; justify-content:space-between; font-size:12px; color:#38bdf8; font-weight:bold;">
    <span>⚡ Interactive Value</span>
    <span id="slide_val">75%</span>
  </div>
  <input type="range" min="0" max="100" value="75" oninput="document.getElementById('slide_val').innerText = this.value + '%'" style="width:100%; accent-color:#38bdf8; margin-top:8px;" />
</div>`,
                    })
                  }
                />
                <SlashItem
                  icon={<Activity className="w-4 h-4 text-violet-400" />}
                  label="Audio Waveform Effect"
                  desc="Audio frequency visualizer block"
                  onClick={() => selectSlashCommand({ type: "audio_wave" })}
                />
              </div>
            )}

            {/* Category: Custom Commands (Added via File > Commands) */}
            {customCommands.length > 0 && (
              <div className="border-t border-zinc-800/80 pt-1">
                <div className="px-3 py-1 text-[10px] font-mono text-violet-400 uppercase tracking-wider font-semibold flex items-center justify-between">
                  <span>Custom Commands (File &gt; Commands)</span>
                  <span className="text-[9px] px-1 bg-violet-500/20 rounded">
                    {customCommands.length}
                  </span>
                </div>
                {customCommands
                  .filter((cmd) => filterMatches(cmd.label + " " + (cmd.description || ""), slashSearch))
                  .map((cmd) => (
                    <SlashItem
                      key={cmd.id}
                      icon={<Terminal className="w-4 h-4 text-violet-400" />}
                      label={cmd.label}
                      desc={cmd.description || "Custom user-added command"}
                      onClick={() =>
                        selectSlashCommand({
                          type: "html_widget",
                          template: cmd.snippet,
                        })
                      }
                    />
                  ))}
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );

  // Helper for rendering individual note blocks
  function renderBlock(block: NoteBlock, index: number) {
    const isBullet = block.type === "bullet";
    const isTask = block.type === "task";
    const isToggle = block.type === "toggle";
    const isQuote = block.type === "quote";
    const isCallout = block.type === "callout";
    const isDivider = block.type === "divider";
    const isHtml = block.type === "html_widget";
    const isWave = block.type === "audio_wave";

    const indentLevel = block.indent || 0;

    return (
      <div
        key={block.id}
        className="group relative flex items-start gap-2 py-0.5"
        style={{ paddingLeft: `${indentLevel * 24}px` }}
      >
        {/* Hover Block Controls (Grip / Plus / Delete) */}
        <div className="opacity-0 group-hover:opacity-100 flex items-center gap-0.5 pt-1 text-zinc-400 transition-opacity select-none shrink-0 w-12 justify-end">
          <button
            onClick={() => {
              setSlashMenuOpen(true);
              setSlashBlockIndex(index);
              setSlashSearch("");
            }}
            title="Open commands (/)"
            className="p-0.5 hover:text-[#22c55e] rounded hover:bg-zinc-800"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => moveBlock(index, "up")}
            title="Move up"
            className="p-0.5 hover:text-white rounded hover:bg-zinc-800"
          >
            <ArrowUp className="w-3 h-3" />
          </button>
          <button
            onClick={() => moveBlock(index, "down")}
            title="Move down"
            className="p-0.5 hover:text-white rounded hover:bg-zinc-800"
          >
            <ArrowDown className="w-3 h-3" />
          </button>
          <button
            onClick={() => deleteBlock(index)}
            title="Delete block"
            className="p-0.5 hover:text-red-400 rounded hover:bg-zinc-800"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>

        {/* Bullet Dot / Checkbox / Expander */}
        <div className="pt-1.5 shrink-0 flex items-center justify-center">
          {isBullet && (
            <span
              className="w-1.5 h-1.5 rounded-full bg-[#22c55e]"
              style={{ backgroundColor: block.color || "#22c55e" }}
            />
          )}

          {block.type === "numbered" && (
            <span className="text-xs font-mono text-zinc-400 w-4 text-right font-medium">
              {index + 1}.
            </span>
          )}

          {isTask && (
            <button
              onClick={() => updateBlock(index, { checked: !block.checked })}
              className="text-zinc-500 hover:text-[#22c55e] cursor-pointer focus:outline-none"
            >
              {block.checked ? (
                <CheckCircle2 className="w-4 h-4 text-[#22c55e]" />
              ) : (
                <span className="w-3.5 h-3.5 rounded border border-zinc-600 block" />
              )}
            </button>
          )}

          {isToggle && (
            <button
              onClick={() => updateBlock(index, { expanded: !block.expanded })}
              className="text-zinc-400 hover:text-white"
            >
              {block.expanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-[#22c55e]" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
              )}
            </button>
          )}

          {isQuote && <span className="w-1 h-5 bg-[#22c55e] rounded-full" />}
        </div>

        {/* Block Content Render */}
        <div className="flex-1 min-w-0">
          {/* 1. Divider Block */}
          {isDivider ? (
            <div className="py-2">
              <hr className="border-zinc-800" />
            </div>
          ) : isWave ? (
            /* 2. Audio Wave Block */
            <div className="p-3 my-1 rounded bg-zinc-900 border border-[#22c55e]/30 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#22c55e]" />
                <span className="text-xs font-mono text-[#22c55e] font-semibold">
                  writewire frequency wave
                </span>
              </div>
              {/* Jagged frequency visualizer */}
              <div className="flex items-center gap-1">
                {[14, 28, 8, 36, 22, 40, 16, 32, 10, 24, 12, 38, 18, 26].map((h, i) => (
                  <div
                    key={i}
                    className="w-1 bg-[#22c55e] rounded-full animate-pulse"
                    style={{
                      height: `${h}px`,
                      animationDelay: `${i * 80}ms`,
                      boxShadow: "0 0 6px #22c55e",
                    }}
                  />
                ))}
              </div>
            </div>
          ) : isHtml ? (
            /* 3. HTML, CSS, and Light JS Live Widget Block! */
            <div className="my-2 rounded border border-zinc-800 bg-zinc-950/70 overflow-hidden">
              <div className="px-3 py-1.5 bg-zinc-900/90 border-b border-zinc-800 flex items-center justify-between text-xs font-mono">
                <span className="flex items-center gap-1.5 text-[#22c55e]">
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Live HTML/CSS/JS Widget</span>
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-zinc-400">Renders directly in note</span>
                </div>
              </div>

              {/* In Edit mode: textarea to modify HTML + live preview below */}
              {viewMode === "edit" && (
                <div className="p-2 border-b border-zinc-800 bg-zinc-900/40">
                  <textarea
                    rows={4}
                    value={block.content}
                    onChange={(e) => updateBlock(index, { content: e.target.value })}
                    placeholder="Enter HTML, CSS (<style>), and JS (<script>) here..."
                    className="w-full bg-zinc-950 font-mono text-xs text-zinc-300 p-2 rounded border border-zinc-800 focus:outline-none focus:border-[#22c55e]"
                  />
                </div>
              )}

              {/* Live Render Output */}
              <div className="p-3">
                <LiveHtmlRenderer content={block.content} />
              </div>
            </div>
          ) : (
            /* 4. Text / Headings / Bullet / Task / Callout / Toggle */
            <div
              className={`w-full ${
                isCallout
                  ? "p-3 rounded-lg bg-[#22c55e]/10 border border-[#22c55e]/30 my-1"
                  : isQuote
                  ? "italic pl-2 text-zinc-300"
                  : ""
              }`}
            >
              <textarea
                rows={1}
                value={block.content}
                onChange={(e) => {
                  updateBlock(index, { content: e.target.value });
                  // auto-grow height
                  e.target.style.height = "auto";
                  e.target.style.height = e.target.scrollHeight + "px";
                }}
                onKeyDown={(e) => handleKeyDown(e, index)}
                placeholder={
                  index === 0
                    ? "Type here, or type '/' for formatting, colors, bullets, setup..."
                    : "Type '/' for commands..."
                }
                className={`w-full bg-transparent resize-none overflow-hidden focus:outline-none leading-relaxed transition-all ${
                  block.type === "heading1"
                    ? "text-2xl font-bold tracking-tight text-white font-mono"
                    : block.type === "heading2"
                    ? "text-xl font-bold text-white font-mono"
                    : block.type === "heading3"
                    ? "text-lg font-semibold text-white font-mono"
                    : block.size === "xl"
                    ? "text-xl font-semibold"
                    : block.size === "large"
                    ? "text-base font-medium"
                    : block.size === "small"
                    ? "text-xs text-zinc-400"
                    : block.size === "mono"
                    ? "font-mono text-sm text-[#22c55e]"
                    : "text-sm text-zinc-200"
                } ${block.checked ? "line-through text-zinc-500" : ""}`}
                style={{
                  color: block.color || undefined,
                  backgroundColor: block.bgColor || undefined,
                }}
              />

              {/* Toggle sub-children display if expanded */}
              {isToggle && block.expanded && block.children && block.children.length > 0 && (
                <div className="mt-1 pl-4 border-l border-zinc-800 space-y-1 text-xs text-zinc-400 font-mono">
                  {block.children.map((child, cIdx) => (
                    <div key={cIdx} className="flex items-center gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-zinc-600" />
                      <span>{child}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }
}

// Live HTML + CSS + Light JS Evaluator for Note Blocks
function LiveHtmlRenderer({ content }: { content: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const root = containerRef.current;
    root.innerHTML = content;

    // Light JS support: find and execute any inline <script> tags safely
    const scripts = root.querySelectorAll("script");
    scripts.forEach((script) => {
      try {
        const newScript = document.createElement("script");
        newScript.textContent = script.textContent;
        document.body.appendChild(newScript);
        setTimeout(() => newScript.remove(), 100);
      } catch (err) {
        console.warn("Widget script error:", err);
      }
    });
  }, [content]);

  return (
    <div
      ref={containerRef}
      className="writewire-live-widget font-sans text-sm overflow-x-auto"
    />
  );
}

function SlashItem({
  icon,
  label,
  desc,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  desc: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left px-3 py-1.5 flex items-center gap-2.5 hover:bg-[#22c55e]/20 hover:text-[#22c55e] transition-colors cursor-pointer group"
    >
      <div className="shrink-0 p-1 rounded bg-zinc-800 group-hover:bg-[#22c55e]/30">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-medium text-zinc-200 group-hover:text-white truncate">
          {label}
        </div>
        <div className="text-[10px] text-zinc-400 group-hover:text-[#22c55e]/80 truncate">
          {desc}
        </div>
      </div>
    </button>
  );
}

function filterMatches(text: string, query: string) {
  if (!query.trim()) return true;
  return text.toLowerCase().includes(query.toLowerCase());
}
