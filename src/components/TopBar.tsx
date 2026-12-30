"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  FolderPlus,
  FilePlus,
  Search,
  Palette,
  Terminal,
  Activity,
  ChevronDown,
  Sparkles,
  Play,
  RotateCcw,
  CheckCircle2,
} from "lucide-react";
import { ThemeSettings } from "@/types";

interface TopBarProps {
  activeNoteTitle: string;
  isSaving: boolean;
  onNewFile: () => void;
  onNewFolder: () => void;
  onOpenSearch: () => void;
  onOpenThemeCreator: () => void;
  onOpenCommandsManager: () => void;
  onReplaySplash: () => void;
  themeSettings?: ThemeSettings;
}

export default function TopBar({
  activeNoteTitle,
  isSaving,
  onNewFile,
  onNewFolder,
  onOpenSearch,
  onOpenThemeCreator,
  onOpenCommandsManager,
  onReplaySplash,
  themeSettings,
}: TopBarProps) {
  const [fileMenuOpen, setFileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setFileMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const customStyle = themeSettings?.customComponentStyles?.["top_bar"];
  const isHidden = themeSettings?.hiddenElements?.["top_bar"];

  if (isHidden) return null;

  return (
    <header
      id="top_bar"
      className="relative z-30 flex items-center justify-between px-3 py-1.5 border-b select-none transition-colors"
      style={{
        backgroundColor: customStyle?.bg || themeSettings?.topBarBg || "#141416",
        borderColor: customStyle?.borderColor || themeSettings?.borderColor || "#27272a",
        borderBottomWidth: customStyle?.borderWidth || themeSettings?.borderWidth || "1px",
        borderBottomStyle: (customStyle?.borderStyle || themeSettings?.borderStyle || "solid") as any,
        color: customStyle?.textColor || themeSettings?.textColor || "#f3f4f6",
        fontSize: customStyle?.fontSize || themeSettings?.fontSize || "13px",
      }}
    >
      {/* Left: App Logo & File Dropdown */}
      <div className="flex items-center gap-3">
        {/* App Title with Audio frequency indicator */}
        <button
          onClick={onReplaySplash}
          title="Click to replay writewire intro"
          className="flex items-center gap-1.5 group cursor-pointer focus:outline-none"
        >
          {/* Mini jagged wave icon */}
          <span className="text-[#22c55e] font-mono font-bold text-sm tracking-tight flex items-center gap-1">
            <svg
              className="w-5 h-3.5 text-[#22c55e]"
              viewBox="0 0 30 14"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M1 7 L5 7 L8 1 L11 13 L14 3 L17 11 L20 5 L23 9 L25 7 L29 7" />
            </svg>
            <span
              className="group-hover:drop-shadow-[0_0_8px_#22c55e] transition-all"
              style={{ color: themeSettings?.accentColor || "#22c55e" }}
            >
              writewire
            </span>
          </span>
        </button>

        {/* File Dropdown Menu */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setFileMenuOpen(!fileMenuOpen)}
            className="flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium hover:bg-zinc-800/80 text-zinc-300 hover:text-white transition-colors cursor-pointer border border-transparent hover:border-zinc-700"
          >
            <span>File</span>
            <ChevronDown className="w-3 h-3 text-zinc-400" />
          </button>

          {fileMenuOpen && (
            <div
              className="absolute left-0 mt-1 w-56 rounded-md shadow-2xl py-1 z-50 border animate-in fade-in slide-in-from-top-1 duration-150"
              style={{
                backgroundColor: themeSettings?.sidebarLeftBg || "#18181b",
                borderColor: themeSettings?.borderColor || "#27272a",
                color: themeSettings?.textColor || "#f3f4f6",
              }}
            >
              {/* 'New' File */}
              <button
                onClick={() => {
                  setFileMenuOpen(false);
                  onNewFile();
                }}
                className="w-full text-left px-3 py-2 text-xs flex items-center gap-2.5 hover:bg-[#22c55e]/15 hover:text-[#22c55e] transition-colors cursor-pointer"
              >
                <FilePlus className="w-4 h-4 text-[#22c55e]" />
                <div className="flex-1">
                  <div className="font-medium">New File</div>
                  <div className="text-[10px] text-zinc-400">Create a new bullet note</div>
                </div>
              </button>

              {/* 'New' Folder */}
              <button
                onClick={() => {
                  setFileMenuOpen(false);
                  onNewFolder();
                }}
                className="w-full text-left px-3 py-2 text-xs flex items-center gap-2.5 hover:bg-[#22c55e]/15 hover:text-[#22c55e] transition-colors cursor-pointer"
              >
                <FolderPlus className="w-4 h-4 text-cyan-400" />
                <div className="flex-1">
                  <div className="font-medium">New Folder</div>
                  <div className="text-[10px] text-zinc-400">Create folder for notes</div>
                </div>
              </button>

              <div className="my-1 border-t border-zinc-800" />

              {/* 'Search' for file */}
              <button
                onClick={() => {
                  setFileMenuOpen(false);
                  onOpenSearch();
                }}
                className="w-full text-left px-3 py-2 text-xs flex items-center gap-2.5 hover:bg-[#22c55e]/15 hover:text-[#22c55e] transition-colors cursor-pointer"
              >
                <Search className="w-4 h-4 text-amber-400" />
                <div className="flex-1">
                  <div className="font-medium">Search</div>
                  <div className="text-[10px] text-zinc-400">Quick-find any file or note</div>
                </div>
              </button>

              <div className="my-1 border-t border-zinc-800" />

              {/* 'Create Theme' */}
              <button
                onClick={() => {
                  setFileMenuOpen(false);
                  onOpenThemeCreator();
                }}
                className="w-full text-left px-3 py-2 text-xs flex items-center gap-2.5 hover:bg-[#22c55e]/20 hover:text-[#22c55e] transition-colors cursor-pointer bg-[#22c55e]/5"
              >
                <Palette className="w-4 h-4 text-[#22c55e]" />
                <div className="flex-1">
                  <div className="font-semibold text-[#22c55e]">Create Theme</div>
                  <div className="text-[10px] text-zinc-400">Interactive live replica editor</div>
                </div>
              </button>

              {/* 'Commands' (file > commands) */}
              <button
                onClick={() => {
                  setFileMenuOpen(false);
                  onOpenCommandsManager();
                }}
                className="w-full text-left px-3 py-2 text-xs flex items-center gap-2.5 hover:bg-[#22c55e]/15 hover:text-[#22c55e] transition-colors cursor-pointer"
              >
                <Terminal className="w-4 h-4 text-violet-400" />
                <div className="flex-1">
                  <div className="font-medium">Commands</div>
                  <div className="text-[10px] text-zinc-400">Add custom commands to &apos;/&apos; menu</div>
                </div>
              </button>
            </div>
          )}
        </div>

        {/* Siyuan Tab / Active Note Breadcrumb */}
        <div className="hidden sm:flex items-center gap-2 text-xs text-zinc-400 px-2 py-0.5 rounded bg-zinc-900/60 border border-zinc-800">
          <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e] animate-pulse" />
          <span className="truncate max-w-[200px] text-zinc-300 font-mono">
            {activeNoteTitle || "Untitled Note"}
          </span>
        </div>
      </div>

      {/* Center: Window Controls / Siyuan feel */}
      <div className="hidden md:flex items-center gap-2 text-xs text-zinc-400 font-mono">
        <span className="text-[11px] text-zinc-400">
          Press <kbd className="px-1.5 py-0.5 bg-zinc-800 border border-zinc-700 rounded text-[#22c55e]">/</kbd> in note for commands
        </span>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 text-xs">
        {/* Save status */}
        <div className="flex items-center gap-1 text-[11px] text-zinc-400 font-mono">
          {isSaving ? (
            <span className="flex items-center gap-1 text-amber-400">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
              Saving...
            </span>
          ) : (
            <span className="flex items-center gap-1 text-zinc-400">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#22c55e]" />
              Synced
            </span>
          )}
        </div>

        {/* Quick Search Button */}
        <button
          onClick={onOpenSearch}
          title="Search files (Ctrl+K / Cmd+K)"
          className="p-1 rounded text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors"
        >
          <Search className="w-3.5 h-3.5" />
        </button>

        {/* Create Theme Shortcut */}
        <button
          onClick={onOpenThemeCreator}
          title="Theme Creator"
          className="flex items-center gap-1 px-2 py-1 rounded text-xs font-mono font-medium text-[#22c55e] bg-[#22c55e]/10 border border-[#22c55e]/30 hover:bg-[#22c55e]/20 transition-colors cursor-pointer"
        >
          <Palette className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Theme Creator</span>
        </button>
      </div>
    </header>
  );
}
