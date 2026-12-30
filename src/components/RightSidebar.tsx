"use client";

import React, { useState, useRef } from "react";
import {
  Calendar,
  Folder,
  FolderOpen,
  ChevronDown,
  ChevronRight,
  Image,
  Video,
  Music,
  FileCode2,
  Palette,
  Plus,
  Trash2,
  Copy,
  ExternalLink,
  CheckCircle2,
  Circle,
  Upload,
  Sparkles,
  Edit2,
  Eye,
  ArrowRight,
  Code,
} from "lucide-react";
import { PlannerEntry, MediaAsset, CodeSnippet, ThemeItem, ThemeSettings } from "@/types";

interface RightSidebarProps {
  plannerEntries: PlannerEntry[];
  assets: MediaAsset[];
  snippets: CodeSnippet[];
  themes: ThemeItem[];
  currentThemeId: string;
  onAddPlannerEntry: (month: string, day: number, title: string) => void;
  onTogglePlannerEntry: (id: string, completed: boolean) => void;
  onDeletePlannerEntry: (id: string) => void;
  onUploadAsset: (name: string, type: "image" | "video" | "audio" | "file", url: string, size: string) => void;
  onDeleteAsset: (id: string) => void;
  onInsertAssetToNote: (asset: MediaAsset) => void;
  onAddSnippet: (title: string, language: "html" | "css" | "javascript" | "mixed", code: string, description: string) => void;
  onDeleteSnippet: (id: string) => void;
  onInsertSnippetToNote: (snippet: CodeSnippet) => void;
  onApplyTheme: (theme: ThemeItem) => void;
  onEditTheme: (theme: ThemeItem) => void;
  onDeleteTheme: (id: string) => void;
  themeSettings?: ThemeSettings;
  isThemeReplica?: boolean;
  onInspectElement?: (elementId: string, elementLabel: string) => void;
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function RightSidebar({
  plannerEntries,
  assets,
  snippets,
  themes,
  currentThemeId,
  onAddPlannerEntry,
  onTogglePlannerEntry,
  onDeletePlannerEntry,
  onUploadAsset,
  onDeleteAsset,
  onInsertAssetToNote,
  onAddSnippet,
  onDeleteSnippet,
  onInsertSnippetToNote,
  onApplyTheme,
  onEditTheme,
  onDeleteTheme,
  themeSettings,
  isThemeReplica = false,
  onInspectElement,
}: RightSidebarProps) {
  // Section toggle states (Planner, Assets, Snippets, Themes)
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    planner: true,
    assets: true,
    snippets: true,
    themes: true,
  });

  // Expanded monthly folders in Planner
  const [expandedMonths, setExpandedMonths] = useState<Record<string, boolean>>({
    March: true,
    April: false,
  });

  // New planner item inputs
  const [addingMonth, setAddingMonth] = useState<string | null>(null);
  const [newPlanDay, setNewPlanDay] = useState(new Date().getDate());
  const [newPlanTitle, setNewPlanTitle] = useState("");

  // New snippet modal / inputs
  const [showAddSnippet, setShowAddSnippet] = useState(false);
  const [snipTitle, setSnipTitle] = useState("");
  const [snipLang, setSnipLang] = useState<"html" | "css" | "javascript" | "mixed">("html");
  const [snipCode, setSnipCode] = useState("");
  const [snipDesc, setSnipDesc] = useState("");

  // Asset upload input ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggleSection = (section: string) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const toggleMonth = (month: string) => {
    setExpandedMonths((prev) => ({ ...prev, [month]: !prev[month] }));
  };

  const handleAddPlan = (month: string) => {
    if (newPlanTitle.trim()) {
      onAddPlannerEntry(month, newPlanDay, newPlanTitle.trim());
      setNewPlanTitle("");
      setAddingMonth(null);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    let type: "image" | "video" | "audio" | "file" = "file";
    if (file.type.startsWith("image/")) type = "image";
    else if (file.type.startsWith("video/")) type = "video";
    else if (file.type.startsWith("audio/")) type = "audio";

    const sizeStr = (file.size / 1024).toFixed(1) + " KB";

    // Convert to data URL for local display
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        onUploadAsset(file.name, type, dataUrl, sizeStr);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const customSidebarStyle = themeSettings?.customComponentStyles?.["right_sidebar"];
  const isHidden = themeSettings?.hiddenElements?.["right_sidebar"];

  if (isHidden) return null;

  return (
    <aside
      id="right_sidebar"
      onClick={isThemeReplica ? () => onInspectElement?.("right_sidebar", "Right Sidebar Container") : undefined}
      className={`w-80 border-l flex flex-col select-none shrink-0 overflow-y-auto transition-all ${
        isThemeReplica ? "cursor-pointer hover:ring-2 hover:ring-[#22c55e]/70" : ""
      }`}
      style={{
        backgroundColor: customSidebarStyle?.bg || themeSettings?.sidebarRightBg || "#18181b",
        borderColor: customSidebarStyle?.borderColor || themeSettings?.borderColor || "#27272a",
        borderLeftWidth: customSidebarStyle?.borderWidth || themeSettings?.borderWidth || "1px",
        borderLeftStyle: (customSidebarStyle?.borderStyle || themeSettings?.borderStyle || "solid") as any,
        color: customSidebarStyle?.textColor || themeSettings?.textColor || "#f3f4f6",
        fontSize: customSidebarStyle?.fontSize || themeSettings?.fontSize || "13px",
      }}
    >
      {/* ---------------- 1. PLANNER ---------------- */}
      <div
        id="right_section_planner"
        onClick={isThemeReplica ? (e) => { e.stopPropagation(); onInspectElement?.("right_section_planner", "Right Sidebar: Planner Section"); } : undefined}
        className="border-b border-zinc-800"
      >
        <button
          onClick={() => toggleSection("planner")}
          className="w-full px-3 py-2 flex items-center justify-between text-xs font-mono font-semibold uppercase tracking-wider text-zinc-300 hover:bg-zinc-800/60 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-[#22c55e]" />
            <span>Planner</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#22c55e]/15 text-[#22c55e]">
              12 Months
            </span>
          </div>
          {openSections.planner ? (
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
          )}
        </button>

        {openSections.planner && (
          <div className="px-2 py-1.5 space-y-1">
            {MONTHS.map((month) => {
              const monthEntries = plannerEntries.filter((p) => p.month === month);
              const isMonthOpen = expandedMonths[month] ?? false;

              return (
                <div key={month} className="rounded border border-zinc-800/80 bg-zinc-900/40">
                  {/* Month Folder Header (Drops down when clicked) */}
                  <div
                    onClick={() => toggleMonth(month)}
                    className="flex items-center justify-between px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-zinc-800/70 rounded cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      {isMonthOpen ? (
                        <FolderOpen className="w-3.5 h-3.5 text-[#22c55e]" />
                      ) : (
                        <Folder className="w-3.5 h-3.5 text-zinc-400" />
                      )}
                      <span className="font-medium font-mono">{month}</span>
                      {monthEntries.length > 0 && (
                        <span className="text-[10px] text-zinc-400 px-1.5 bg-zinc-800 rounded-full font-mono">
                          {monthEntries.filter((m) => m.completed).length}/{monthEntries.length}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setAddingMonth(month);
                          setExpandedMonths((prev) => ({ ...prev, [month]: true }));
                        }}
                        title={`Add plan to ${month}`}
                        className="p-1 rounded hover:bg-zinc-700 text-zinc-400 hover:text-[#22c55e]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      {isMonthOpen ? (
                        <ChevronDown className="w-3 h-3 text-zinc-400" />
                      ) : (
                        <ChevronRight className="w-3 h-3 text-zinc-400" />
                      )}
                    </div>
                  </div>

                  {/* Monthly Folder Dropdown Contents */}
                  {isMonthOpen && (
                    <div className="px-2.5 py-1.5 border-t border-zinc-800/60 space-y-1.5 bg-zinc-950/40">
                      {/* Inline add form if this month is active */}
                      {addingMonth === month && (
                        <div className="p-2 rounded bg-zinc-900 border border-[#22c55e]/40 space-y-1.5 text-xs">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] text-zinc-400 font-mono">Day:</span>
                            <input
                              type="number"
                              min="1"
                              max="31"
                              value={newPlanDay}
                              onChange={(e) => setNewPlanDay(Number(e.target.value))}
                              className="w-12 px-1.5 py-0.5 bg-zinc-800 border border-zinc-700 rounded text-xs text-white"
                            />
                          </div>
                          <input
                            type="text"
                            placeholder="Plan or goal for this day..."
                            value={newPlanTitle}
                            autoFocus
                            onChange={(e) => setNewPlanTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleAddPlan(month);
                              if (e.key === "Escape") setAddingMonth(null);
                            }}
                            className="w-full px-2 py-1 bg-zinc-800 border border-zinc-700 rounded text-xs text-white focus:outline-none focus:border-[#22c55e]"
                          />
                          <div className="flex justify-end gap-1.5 pt-1">
                            <button
                              onClick={() => setAddingMonth(null)}
                              className="px-2 py-0.5 text-[11px] text-zinc-400 hover:text-white"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleAddPlan(month)}
                              className="px-2.5 py-0.5 text-[11px] bg-[#22c55e] text-black font-semibold rounded hover:bg-[#22c55e]/90"
                            >
                              Add
                            </button>
                          </div>
                        </div>
                      )}

                      {monthEntries.length === 0 && addingMonth !== month ? (
                        <p className="text-[11px] text-zinc-400 font-mono py-1 italic">
                          No plans for {month} yet.
                        </p>
                      ) : (
                        monthEntries.map((entry) => (
                          <div
                            key={entry.id}
                            className="flex items-start justify-between gap-1.5 group text-xs p-1 rounded hover:bg-zinc-800/60"
                          >
                            <button
                              onClick={() => onTogglePlannerEntry(entry.id, !entry.completed)}
                              className="mt-0.5 text-zinc-400 hover:text-[#22c55e] cursor-pointer"
                            >
                              {entry.completed ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#22c55e]" />
                              ) : (
                                <Circle className="w-3.5 h-3.5 text-zinc-500" />
                              )}
                            </button>
                            <div className="flex-1 min-w-0">
                              <span className="text-[10px] font-mono text-[#22c55e] mr-1.5 font-bold">
                                Day {entry.day}:
                              </span>
                              <span
                                className={`text-xs ${
                                  entry.completed
                                    ? "line-through text-zinc-500"
                                    : "text-zinc-200"
                                }`}
                              >
                                {entry.title}
                              </span>
                            </div>
                            <button
                              onClick={() => onDeletePlannerEntry(entry.id)}
                              title="Delete plan"
                              className="opacity-0 group-hover:opacity-100 p-0.5 text-zinc-500 hover:text-red-400 transition-opacity"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ---------------- 2. ASSETS ---------------- */}
      <div
        id="right_section_assets"
        onClick={isThemeReplica ? (e) => { e.stopPropagation(); onInspectElement?.("right_section_assets", "Right Sidebar: Assets Section"); } : undefined}
        className="border-b border-zinc-800"
      >
        <button
          onClick={() => toggleSection("assets")}
          className="w-full px-3 py-2 flex items-center justify-between text-xs font-mono font-semibold uppercase tracking-wider text-zinc-300 hover:bg-zinc-800/60 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Image className="w-3.5 h-3.5 text-cyan-400" />
            <span>Assets</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-cyan-500/15 text-cyan-400 font-mono">
              {assets.length}
            </span>
          </div>
          {openSections.assets ? (
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
          )}
        </button>

        {openSections.assets && (
          <div className="px-2.5 py-2 space-y-2">
            {/* Upload Button & hidden input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden"
              accept="image/*,video/*,audio/*,.svg,.pdf"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-1.5 px-3 border border-dashed border-zinc-700 hover:border-[#22c55e] rounded text-xs text-zinc-400 hover:text-[#22c55e] flex items-center justify-center gap-1.5 transition-colors cursor-pointer bg-zinc-900/40"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload pic, video, or audio</span>
            </button>

            {/* Assets List */}
            {assets.length === 0 ? (
              <p className="text-[11px] text-zinc-400 font-mono py-1 text-center">
                No uploaded assets yet.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {assets.map((asset) => (
                  <div
                    key={asset.id}
                    className="p-1.5 rounded bg-zinc-900/70 border border-zinc-800 flex items-center gap-2 group hover:border-zinc-700 text-xs"
                  >
                    {/* Media Thumbnail/Icon */}
                    <div className="w-8 h-8 rounded bg-zinc-800 flex items-center justify-center overflow-hidden shrink-0 border border-zinc-700">
                      {asset.type === "image" ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={asset.url}
                          alt={asset.name}
                          className="w-full h-full object-cover"
                        />
                      ) : asset.type === "video" ? (
                        <Video className="w-4 h-4 text-cyan-400" />
                      ) : (
                        <Music className="w-4 h-4 text-[#22c55e]" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="font-mono text-zinc-200 truncate text-[11px]">
                        {asset.name}
                      </div>
                      <div className="text-[10px] text-zinc-400 font-mono flex items-center gap-1">
                        <span className="uppercase text-cyan-400">{asset.type}</span>
                        <span>• {asset.size}</span>
                      </div>
                    </div>

                    {/* Quick Insert & Delete */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onInsertAssetToNote(asset)}
                        title="Insert into active note"
                        className="px-1.5 py-0.5 text-[10px] bg-[#22c55e]/15 text-[#22c55e] hover:bg-[#22c55e]/25 rounded font-mono"
                      >
                        Insert
                      </button>
                      <button
                        onClick={() => onDeleteAsset(asset.id)}
                        title="Delete asset"
                        className="p-1 text-zinc-500 hover:text-red-400"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ---------------- 3. SNIPPETS ---------------- */}
      <div
        id="right_section_snippets"
        onClick={isThemeReplica ? (e) => { e.stopPropagation(); onInspectElement?.("right_section_snippets", "Right Sidebar: Snippets Section"); } : undefined}
        className="border-b border-zinc-800"
      >
        <button
          onClick={() => toggleSection("snippets")}
          className="w-full px-3 py-2 flex items-center justify-between text-xs font-mono font-semibold uppercase tracking-wider text-zinc-300 hover:bg-zinc-800/60 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <FileCode2 className="w-3.5 h-3.5 text-amber-400" />
            <span>Snippets</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-500/15 text-amber-400 font-mono">
              {snippets.length}
            </span>
          </div>
          {openSections.snippets ? (
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
          )}
        </button>

        {openSections.snippets && (
          <div className="px-2.5 py-2 space-y-2">
            <button
              onClick={() => setShowAddSnippet(!showAddSnippet)}
              className="w-full py-1.5 px-3 border border-zinc-800 hover:border-amber-400 rounded text-xs text-zinc-400 hover:text-amber-400 flex items-center justify-center gap-1.5 transition-colors cursor-pointer bg-zinc-900/40 font-mono"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Collect New Snippet</span>
            </button>

            {/* Add Snippet Form */}
            {showAddSnippet && (
              <div className="p-2.5 rounded bg-zinc-900 border border-amber-400/40 space-y-2 text-xs">
                <input
                  type="text"
                  placeholder="Snippet Title..."
                  value={snipTitle}
                  onChange={(e) => setSnipTitle(e.target.value)}
                  className="w-full px-2 py-1 bg-zinc-800 border border-zinc-700 rounded text-xs text-white"
                />
                <div className="flex gap-2">
                  <select
                    value={snipLang}
                    onChange={(e) => setSnipLang(e.target.value as any)}
                    className="px-2 py-1 bg-zinc-800 border border-zinc-700 rounded text-xs text-white font-mono"
                  >
                    <option value="html">HTML</option>
                    <option value="css">CSS</option>
                    <option value="javascript">JavaScript</option>
                    <option value="mixed">HTML+CSS+JS</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Brief description..."
                    value={snipDesc}
                    onChange={(e) => setSnipDesc(e.target.value)}
                    className="flex-1 px-2 py-1 bg-zinc-800 border border-zinc-700 rounded text-xs text-white"
                  />
                </div>
                <textarea
                  rows={3}
                  placeholder="Paste code snippet here..."
                  value={snipCode}
                  onChange={(e) => setSnipCode(e.target.value)}
                  className="w-full px-2 py-1 bg-zinc-950 border border-zinc-800 rounded font-mono text-xs text-zinc-300"
                />
                <div className="flex justify-end gap-1.5">
                  <button
                    onClick={() => setShowAddSnippet(false)}
                    className="px-2 py-0.5 text-[11px] text-zinc-400"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      if (snipTitle && snipCode) {
                        onAddSnippet(snipTitle, snipLang, snipCode, snipDesc);
                        setSnipTitle("");
                        setSnipCode("");
                        setSnipDesc("");
                        setShowAddSnippet(false);
                      }
                    }}
                    className="px-2.5 py-0.5 text-[11px] bg-amber-400 text-black font-semibold rounded hover:bg-amber-300"
                  >
                    Save Snippet
                  </button>
                </div>
              </div>
            )}

            {/* Snippets List */}
            <div className="space-y-1.5 max-h-52 overflow-y-auto">
              {snippets.map((snip) => (
                <div
                  key={snip.id}
                  className="p-2 rounded bg-zinc-900/70 border border-zinc-800 group hover:border-zinc-700 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-zinc-200 font-medium truncate">
                      {snip.title}
                    </span>
                    <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-zinc-800 text-amber-400 font-mono">
                      {snip.language}
                    </span>
                  </div>
                  {snip.description && (
                    <p className="text-[10px] text-zinc-400 truncate">{snip.description}</p>
                  )}
                  <div className="flex items-center justify-between pt-1">
                    <button
                      onClick={() => onInsertSnippetToNote(snip)}
                      className="px-2 py-0.5 text-[10px] bg-[#22c55e]/15 text-[#22c55e] hover:bg-[#22c55e]/25 rounded font-mono flex items-center gap-1"
                    >
                      <ArrowRight className="w-2.5 h-2.5" />
                      Insert into Note
                    </button>
                    <button
                      onClick={() => onDeleteSnippet(snip.id)}
                      className="p-0.5 text-zinc-500 hover:text-red-400"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ---------------- 4. THEMES ---------------- */}
      <div
        id="right_section_themes"
        onClick={isThemeReplica ? (e) => { e.stopPropagation(); onInspectElement?.("right_section_themes", "Right Sidebar: Themes Section"); } : undefined}
      >
        <button
          onClick={() => toggleSection("themes")}
          className="w-full px-3 py-2 flex items-center justify-between text-xs font-mono font-semibold uppercase tracking-wider text-zinc-300 hover:bg-zinc-800/60 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Palette className="w-3.5 h-3.5 text-violet-400" />
            <span>Themes</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-violet-500/15 text-violet-400 font-mono">
              {themes.length}
            </span>
          </div>
          {openSections.themes ? (
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
          )}
        </button>

        {openSections.themes && (
          <div className="px-2.5 py-2 space-y-2">
            <p className="text-[11px] text-zinc-400 font-mono">
              Themes you have created or customized:
            </p>

            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {themes.map((theme) => {
                const isActive = theme.id === currentThemeId || theme.isActive;
                let parsedSettings: ThemeSettings | null = null;
                try {
                  parsedSettings = JSON.parse(theme.settings);
                } catch {
                  // fallback
                }

                return (
                  <div
                    key={theme.id}
                    className={`p-2 rounded border transition-colors text-xs space-y-1.5 ${
                      isActive
                        ? "bg-[#22c55e]/10 border-[#22c55e]/50"
                        : "bg-zinc-900/60 border-zinc-800 hover:border-zinc-700"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-medium text-zinc-200">
                        {theme.name}
                      </span>
                      {isActive ? (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#22c55e] text-black font-bold font-mono">
                          ACTIVE
                        </span>
                      ) : null}
                    </div>

                    {/* Color Swatch Preview */}
                    {parsedSettings && (
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/20"
                          style={{ backgroundColor: parsedSettings.appBg || "#121214" }}
                          title="App BG"
                        />
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/20"
                          style={{ backgroundColor: parsedSettings.sidebarLeftBg || "#18181b" }}
                          title="Sidebar BG"
                        />
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/20"
                          style={{ backgroundColor: parsedSettings.accentColor || "#22c55e" }}
                          title="Accent"
                        />
                        <span className="text-[10px] text-zinc-400 font-mono ml-1">
                          {parsedSettings.leftPanelLayout || "tree"}
                        </span>
                      </div>
                    )}

                    {/* Theme actions */}
                    <div className="flex items-center justify-between pt-1 border-t border-zinc-800/80">
                      {!isActive ? (
                        <button
                          onClick={() => onApplyTheme(theme)}
                          className="text-[11px] text-[#22c55e] hover:underline font-mono"
                        >
                          Apply
                        </button>
                      ) : (
                        <span className="text-[10px] text-zinc-400 font-mono">In use</span>
                      )}

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onEditTheme(theme)}
                          className="text-[11px] text-zinc-400 hover:text-white flex items-center gap-1 font-mono"
                          title="Edit in Theme Creator"
                        >
                          <Edit2 className="w-2.5 h-2.5" />
                          Edit
                        </button>
                        {themes.length > 1 && (
                          <button
                            onClick={() => onDeleteTheme(theme.id)}
                            className="text-zinc-500 hover:text-red-400"
                            title="Delete theme"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
