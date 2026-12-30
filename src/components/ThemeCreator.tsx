"use client";

import React, { useState } from "react";
import {
  Palette,
  Eye,
  EyeOff,
  Type,
  Maximize2,
  Check,
  X,
  Sparkles,
  Sliders,
  Folder,
  FileText,
  RotateCcw,
  Save,
  HelpCircle,
} from "lucide-react";
import TopBar from "./TopBar";
import LeftSidebar from "./LeftSidebar";
import RightSidebar from "./RightSidebar";
import NoteEditor from "./NoteEditor";
import { FileItem, PlannerEntry, MediaAsset, CodeSnippet, ThemeItem, ThemeSettings, NoteData, CustomCommand } from "@/types";

interface ThemeCreatorProps {
  initialThemeSettings: ThemeSettings;
  activeThemeName?: string;
  files: FileItem[];
  plannerEntries: PlannerEntry[];
  assets: MediaAsset[];
  snippets: CodeSnippet[];
  themes: ThemeItem[];
  customCommands: CustomCommand[];
  onSaveTheme: (name: string, settings: ThemeSettings, makeActive: boolean) => void;
  onExit: () => void;
}

export default function ThemeCreator({
  initialThemeSettings,
  activeThemeName = "Custom Theme",
  files,
  plannerEntries,
  assets,
  snippets,
  themes,
  customCommands,
  onSaveTheme,
  onExit,
}: ThemeCreatorProps) {
  const [themeSettings, setThemeSettings] = useState<ThemeSettings>(initialThemeSettings);
  const [themeName, setThemeName] = useState(activeThemeName + " (Custom)");
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Active inspect target
  const [selectedElementId, setSelectedElementId] = useState<string>("main_editor");
  const [selectedElementLabel, setSelectedElementLabel] = useState<string>("Main Note Page Area");

  const sampleNoteData: NoteData = {
    title: "Theme Creator Live Preview",
    blocks: [
      {
        id: "t_b1",
        type: "heading1",
        content: "⚡ Interactive Theme Studio",
        color: themeSettings.accentColor,
        size: "xl",
      },
      {
        id: "t_b2",
        type: "callout",
        content: "Click anywhere on this screen! You can change colors, fonts, borders, shapes, visibility, and left panel folder/file icons and listing layouts.",
        color: themeSettings.accentColor,
        size: "normal",
      },
      {
        id: "t_b3",
        type: "bullet",
        content: "Every component is clickable and restylable in real-time",
        color: "",
        size: "normal",
      },
      {
        id: "t_b4",
        type: "task",
        content: "Check off your custom design checklist",
        checked: true,
        color: "",
        size: "normal",
      },
      {
        id: "t_b5",
        type: "html_widget",
        content: `<div style="background:#18181b; border:1px solid ${themeSettings.accentColor}; border-radius:${themeSettings.borderRadius}; padding:12px; color:#fff;">
  <span style="color:${themeSettings.accentColor}; font-weight:bold;">● Live Rendered Widget Preview</span>
  <p style="font-size:12px; color:#a1a1aa; margin:4px 0 0 0;">Widgets adapt dynamically to your custom theme border radius and accent colors.</p>
</div>`,
        color: "",
        size: "normal",
      },
    ],
  };

  const handleInspect = (elementId: string, label: string) => {
    setSelectedElementId(elementId);
    setSelectedElementLabel(label);
  };

  const updateGlobalSetting = (key: keyof ThemeSettings, val: any) => {
    setThemeSettings((prev) => ({ ...prev, [key]: val }));
  };

  const updateSelectedComponentStyle = (
    styleKey: "bg" | "textColor" | "fontSize" | "borderRadius" | "borderColor" | "borderStyle" | "borderWidth" | "padding",
    val: string
  ) => {
    setThemeSettings((prev) => {
      const styles = { ...(prev.customComponentStyles || {}) };
      styles[selectedElementId] = {
        ...(styles[selectedElementId] || {}),
        [styleKey]: val,
      };
      return { ...prev, customComponentStyles: styles };
    });
  };

  const toggleSelectedElementVisibility = () => {
    setThemeSettings((prev) => {
      const hidden = { ...(prev.hiddenElements || {}) };
      hidden[selectedElementId] = !hidden[selectedElementId];
      return { ...prev, hiddenElements: hidden };
    });
  };

  const handleSave = (makeActive = true) => {
    if (themeName.trim()) {
      onSaveTheme(themeName.trim(), themeSettings, makeActive);
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
      }, 2000);
    }
  };

  const currentComponentStyle = themeSettings.customComponentStyles?.[selectedElementId] || {};
  const isSelectedHidden = Boolean(themeSettings.hiddenElements?.[selectedElementId]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-zinc-950 text-white font-sans">
      {/* Top Banner: Theme Creator Notice & Global Actions */}
      <div className="bg-[#141416] border-b border-zinc-800 px-4 py-2 flex items-center justify-between z-40 shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded bg-[#22c55e]/20 text-[#22c55e]">
            <Palette className="w-4 h-4" />
          </div>
          <div>
            <span className="font-mono text-xs font-bold text-[#22c55e] uppercase tracking-wider">
              Theme Creator Mode
            </span>
            <span className="hidden sm:inline text-[11px] text-zinc-400 ml-2">
              (Click any UI component below to restyle it)
            </span>
          </div>
        </div>

        {/* Save Theme Name & Action Buttons */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-zinc-400 font-mono hidden md:inline">Theme Name:</span>
            <input
              type="text"
              value={themeName}
              onChange={(e) => setThemeName(e.target.value)}
              placeholder="Theme name..."
              className="bg-zinc-900 border border-zinc-700 rounded px-2.5 py-1 text-xs text-white focus:outline-none focus:border-[#22c55e] w-36 sm:w-48 font-mono"
            />
          </div>

          <button
            onClick={() => handleSave(true)}
            className="flex items-center gap-1.5 px-3 py-1 bg-[#22c55e] text-black font-semibold rounded text-xs hover:bg-[#22c55e]/90 transition-colors cursor-pointer"
          >
            {saveSuccess ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Saved &amp; Applied!</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                <span>Save Theme</span>
              </>
            )}
          </button>

          <button
            onClick={onExit}
            className="flex items-center gap-1 px-2.5 py-1 rounded text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Exit</span>
          </button>
        </div>
      </div>

      {/* Main Workspace: Left Inspector Drawer + Center Full App Replica */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Floating Visual Property Inspector Drawer */}
        <div className="w-80 bg-[#18181b] border-r border-zinc-800 flex flex-col shrink-0 z-30 shadow-2xl overflow-y-auto">
          {/* Inspector Header */}
          <div className="p-3 border-b border-zinc-800 bg-zinc-900/80">
            <div className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
              Selected Target
            </div>
            <div className="font-mono font-bold text-sm text-[#22c55e] flex items-center justify-between mt-0.5">
              <span className="truncate">{selectedElementLabel}</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-400 font-normal">
                #{selectedElementId}
              </span>
            </div>
          </div>

          <div className="p-3 space-y-4 text-xs">
            {/* 1. Visibility (Hide / Show) */}
            <div>
              <label className="text-zinc-400 font-mono text-[11px] block mb-1">
                Element Visibility
              </label>
              <button
                onClick={toggleSelectedElementVisibility}
                className={`w-full py-1.5 px-3 rounded flex items-center justify-center gap-1.5 font-mono transition-colors cursor-pointer ${
                  isSelectedHidden
                    ? "bg-red-950/80 text-red-400 border border-red-800"
                    : "bg-[#22c55e]/15 text-[#22c55e] border border-[#22c55e]/30"
                }`}
              >
                {isSelectedHidden ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Element is Hidden (Click to Show)</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>Element is Visible (Click to Hide)</span>
                  </>
                )}
              </button>
            </div>

            {/* 2. Color Pickers (Background & Text) */}
            <div className="space-y-2">
              <div>
                <label className="text-zinc-400 font-mono text-[11px] block mb-1">
                  Background Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={
                      currentComponentStyle.bg ||
                      (selectedElementId === "left_sidebar"
                        ? themeSettings.sidebarLeftBg
                        : selectedElementId === "right_sidebar"
                        ? themeSettings.sidebarRightBg
                        : selectedElementId === "top_bar"
                        ? themeSettings.topBarBg
                        : themeSettings.mainEditorBg)
                    }
                    onChange={(e) => {
                      updateSelectedComponentStyle("bg", e.target.value);
                      if (selectedElementId === "left_sidebar") updateGlobalSetting("sidebarLeftBg", e.target.value);
                      if (selectedElementId === "right_sidebar") updateGlobalSetting("sidebarRightBg", e.target.value);
                      if (selectedElementId === "top_bar") updateGlobalSetting("topBarBg", e.target.value);
                      if (selectedElementId === "main_editor") updateGlobalSetting("mainEditorBg", e.target.value);
                    }}
                    className="w-8 h-8 rounded border border-zinc-700 bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={currentComponentStyle.bg || themeSettings.mainEditorBg}
                    onChange={(e) => updateSelectedComponentStyle("bg", e.target.value)}
                    className="flex-1 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs font-mono text-zinc-200"
                  />
                </div>
              </div>

              <div>
                <label className="text-zinc-400 font-mono text-[11px] block mb-1">
                  Text / Font Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={currentComponentStyle.textColor || themeSettings.textColor}
                    onChange={(e) => {
                      updateSelectedComponentStyle("textColor", e.target.value);
                      updateGlobalSetting("textColor", e.target.value);
                    }}
                    className="w-8 h-8 rounded border border-zinc-700 bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={currentComponentStyle.textColor || themeSettings.textColor}
                    onChange={(e) => updateSelectedComponentStyle("textColor", e.target.value)}
                    className="flex-1 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs font-mono text-zinc-200"
                  />
                </div>
              </div>

              {/* Accent / Highlight Color */}
              <div>
                <label className="text-zinc-400 font-mono text-[11px] block mb-1">
                  Accent Color (Neon Glow / Icons)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={themeSettings.accentColor}
                    onChange={(e) => updateGlobalSetting("accentColor", e.target.value)}
                    className="w-8 h-8 rounded border border-zinc-700 bg-transparent cursor-pointer"
                  />
                  <div className="flex items-center gap-1.5 flex-1">
                    {["#22c55e", "#06b6d4", "#f59e0b", "#f43f5e", "#a855f7", "#3b82f6"].map((hex) => (
                      <button
                        key={hex}
                        onClick={() => updateGlobalSetting("accentColor", hex)}
                        className="w-5 h-5 rounded-full border border-white/20 hover:scale-110 transition-transform"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Typography (Font Size & Font Family) */}
            <div className="space-y-2 border-t border-zinc-800 pt-3">
              <div>
                <div className="flex justify-between text-[11px] font-mono text-zinc-400 mb-1">
                  <span>Font Size</span>
                  <span className="text-[#22c55e]">{currentComponentStyle.fontSize || themeSettings.fontSize}</span>
                </div>
                <div className="flex gap-1.5">
                  {["11px", "13px", "14px", "16px", "18px"].map((size) => (
                    <button
                      key={size}
                      onClick={() => {
                        updateSelectedComponentStyle("fontSize", size);
                        updateGlobalSetting("fontSize", size);
                      }}
                      className={`flex-1 py-1 rounded text-xs font-mono border ${
                        (currentComponentStyle.fontSize || themeSettings.fontSize) === size
                          ? "bg-[#22c55e]/20 text-[#22c55e] border-[#22c55e]"
                          : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-zinc-400 font-mono text-[11px] block mb-1">
                  Font Family
                </label>
                <select
                  value={themeSettings.fontFamily}
                  onChange={(e) => updateGlobalSetting("fontFamily", e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded px-2 py-1.5 text-xs text-white font-mono"
                >
                  <option value="sans-serif">Modern Sans-Serif</option>
                  <option value="monospace">Technical Monospace</option>
                  <option value="serif">Classic Editorial Serif</option>
                  <option value="system-ui, -apple-system, sans-serif">Siyuan Compact System</option>
                </select>
              </div>
            </div>

            {/* 4. Shape & Borders (Border Style, Width, Radius) */}
            <div className="space-y-2 border-t border-zinc-800 pt-3">
              <div className="text-[11px] font-mono text-zinc-400 font-semibold uppercase">
                Shape &amp; Borders
              </div>

              <div>
                <label className="text-zinc-400 font-mono text-[11px] block mb-1">
                  Border Radius / Shape
                </label>
                <div className="grid grid-cols-4 gap-1">
                  {[
                    { label: "Sharp", val: "0px" },
                    { label: "Subtle", val: "4px" },
                    { label: "Round", val: "8px" },
                    { label: "Pill", val: "9999px" },
                  ].map((s) => (
                    <button
                      key={s.label}
                      onClick={() => {
                        updateSelectedComponentStyle("borderRadius", s.val);
                        updateGlobalSetting("borderRadius", s.val);
                      }}
                      className={`py-1 rounded text-[11px] font-mono border ${
                        themeSettings.borderRadius === s.val
                          ? "bg-[#22c55e]/20 text-[#22c55e] border-[#22c55e]"
                          : "bg-zinc-900 border-zinc-800 text-zinc-400"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-zinc-400 font-mono text-[11px] block mb-1">
                  Border Style
                </label>
                <div className="grid grid-cols-4 gap-1">
                  {["solid", "dashed", "dotted", "none"].map((style) => (
                    <button
                      key={style}
                      onClick={() => {
                        updateSelectedComponentStyle("borderStyle", style);
                        updateGlobalSetting("borderStyle", style);
                      }}
                      className={`py-1 rounded text-[11px] font-mono uppercase border ${
                        themeSettings.borderStyle === style
                          ? "bg-[#22c55e]/20 text-[#22c55e] border-[#22c55e]"
                          : "bg-zinc-900 border-zinc-800 text-zinc-400"
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-zinc-400 font-mono text-[11px] block mb-1">
                  Border Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={themeSettings.borderColor}
                    onChange={(e) => {
                      updateSelectedComponentStyle("borderColor", e.target.value);
                      updateGlobalSetting("borderColor", e.target.value);
                    }}
                    className="w-8 h-8 rounded border border-zinc-700 bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={themeSettings.borderColor}
                    onChange={(e) => {
                      updateSelectedComponentStyle("borderColor", e.target.value);
                      updateGlobalSetting("borderColor", e.target.value);
                    }}
                    className="flex-1 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs font-mono text-zinc-200"
                  />
                </div>
              </div>
            </div>

            {/* 5. Left Panel Listing Style & Icons (Specifically Requested!) */}
            <div className="space-y-2 border-t border-zinc-800 pt-3">
              <div className="text-[11px] font-mono text-[#22c55e] font-semibold uppercase flex items-center gap-1.5">
                <Folder className="w-3.5 h-3.5" />
                <span>Left Panel: Listing &amp; Icons</span>
              </div>

              <div>
                <label className="text-zinc-400 font-mono text-[11px] block mb-1">
                  The Way Files &amp; Folders are Listed
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: "tree", label: "Tree Lines" },
                    { id: "compact", label: "Compact Dense" },
                    { id: "pills", label: "Rounded Pills" },
                    { id: "cozy", label: "Cozy Cards" },
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => updateGlobalSetting("leftPanelLayout", item.id as any)}
                      className={`py-1.5 px-2 rounded text-xs font-mono border text-left ${
                        themeSettings.leftPanelLayout === item.id
                          ? "bg-[#22c55e]/20 text-[#22c55e] border-[#22c55e]"
                          : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-zinc-400 font-mono text-[11px] block mb-1">
                  Folder Icon Style
                </label>
                <div className="grid grid-cols-3 gap-1">
                  {[
                    { id: "folder", label: "Classic" },
                    { id: "terminal", label: "Terminal" },
                    { id: "box", label: "Box" },
                    { id: "chevron", label: "Chevrons" },
                    { id: "diamond", label: "Diamonds" },
                  ].map((icon) => (
                    <button
                      key={icon.id}
                      onClick={() => updateGlobalSetting("folderIcon", icon.id)}
                      className={`py-1 rounded text-[11px] font-mono border ${
                        themeSettings.folderIcon === icon.id
                          ? "bg-[#22c55e]/20 text-[#22c55e] border-[#22c55e]"
                          : "bg-zinc-900 border-zinc-800 text-zinc-400"
                      }`}
                    >
                      {icon.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-zinc-400 font-mono text-[11px] block mb-1">
                  File Icon Style
                </label>
                <div className="grid grid-cols-3 gap-1">
                  {[
                    { id: "file-text", label: "Document" },
                    { id: "code2", label: "Code" },
                    { id: "sparkles", label: "Sparkles" },
                    { id: "terminal", label: "Console" },
                    { id: "dot", label: "Neon Dot" },
                    { id: "hash", label: "Hash" },
                  ].map((fIcon) => (
                    <button
                      key={fIcon.id}
                      onClick={() => updateGlobalSetting("fileIcon", fIcon.id)}
                      className={`py-1 rounded text-[11px] font-mono border ${
                        themeSettings.fileIcon === fIcon.id
                          ? "bg-[#22c55e]/20 text-[#22c55e] border-[#22c55e]"
                          : "bg-zinc-900 border-zinc-800 text-zinc-400"
                      }`}
                    >
                      {fIcon.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Center/Right: EXACT REPLICA of the App's Main Note Screen */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          {/* Replica Hint Badge */}
          <div className="absolute top-2 right-4 z-40 pointer-events-none">
            <span className="px-2.5 py-1 rounded-full bg-[#22c55e]/20 text-[#22c55e] border border-[#22c55e]/40 font-mono text-[10px] shadow-lg animate-pulse">
              ● EXACT APP REPLICA (CLICK ANY ELEMENT TO INSPECT)
            </span>
          </div>

          {/* Replica TopBar */}
          <div
            onClick={() => handleInspect("top_bar", "Top Navigation Bar")}
            className={`transition-all ${
              selectedElementId === "top_bar" ? "ring-2 ring-[#22c55e] z-30" : ""
            }`}
          >
            <TopBar
              activeNoteTitle={sampleNoteData.title}
              isSaving={false}
              onNewFile={() => {}}
              onNewFolder={() => {}}
              onOpenSearch={() => {}}
              onOpenThemeCreator={() => {}}
              onOpenCommandsManager={() => {}}
              onReplaySplash={() => {}}
              themeSettings={themeSettings}
            />
          </div>

          {/* Replica Body: Left Sidebar + Note Editor + Right Sidebar */}
          <div className="flex-1 flex overflow-hidden">
            {/* Left Sidebar Replica */}
            <div
              className={`transition-all ${
                selectedElementId === "left_sidebar" ? "ring-2 ring-[#22c55e] z-20" : ""
              }`}
            >
              <LeftSidebar
                files={files}
                activeFileId="note_welcome"
                onSelectFile={() => {}}
                onCreateFile={() => {}}
                onCreateFolder={() => {}}
                onRenameItem={() => {}}
                onDeleteItem={() => {}}
                themeSettings={themeSettings}
                isThemeReplica={true}
                onInspectElement={handleInspect}
              />
            </div>

            {/* Main Note Page Area Replica */}
            <div
              className={`flex-1 flex overflow-hidden transition-all ${
                selectedElementId === "main_editor" ? "ring-2 ring-[#22c55e] z-20" : ""
              }`}
            >
              <NoteEditor
                noteId="theme_preview"
                noteTitle={sampleNoteData.title}
                noteData={sampleNoteData}
                customCommands={customCommands}
                onSaveNote={() => {}}
                themeSettings={themeSettings}
                isThemeReplica={true}
                onInspectElement={handleInspect}
              />
            </div>

            {/* Right Sidebar Replica */}
            <div
              className={`transition-all ${
                selectedElementId === "right_sidebar" ? "ring-2 ring-[#22c55e] z-20" : ""
              }`}
            >
              <RightSidebar
                plannerEntries={plannerEntries}
                assets={assets}
                snippets={snippets}
                themes={themes}
                currentThemeId="theme_default"
                onAddPlannerEntry={() => {}}
                onTogglePlannerEntry={() => {}}
                onDeletePlannerEntry={() => {}}
                onUploadAsset={() => {}}
                onDeleteAsset={() => {}}
                onInsertAssetToNote={() => {}}
                onAddSnippet={() => {}}
                onDeleteSnippet={() => {}}
                onInsertSnippetToNote={() => {}}
                onApplyTheme={() => {}}
                onEditTheme={() => {}}
                onDeleteTheme={() => {}}
                themeSettings={themeSettings}
                isThemeReplica={true}
                onInspectElement={handleInspect}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
