"use client";

import React, { useState } from "react";
import {
  Folder,
  FolderOpen,
  FileText,
  ChevronRight,
  ChevronDown,
  Plus,
  Trash2,
  Edit3,
  FilePlus,
  FolderPlus,
  Code2,
  Sparkles,
  Terminal,
  FileCode,
  Box,
  Hash,
  Circle,
  MoreVertical,
} from "lucide-react";
import { FileItem, ThemeSettings } from "@/types";

interface LeftSidebarProps {
  files: FileItem[];
  activeFileId: string | null;
  onSelectFile: (id: string) => void;
  onCreateFile: (parentId?: string | null) => void;
  onCreateFolder: (parentId?: string | null) => void;
  onRenameItem: (id: string, newName: string) => void;
  onDeleteItem: (id: string) => void;
  themeSettings?: ThemeSettings;
  isThemeReplica?: boolean;
  onInspectElement?: (elementId: string, elementLabel: string) => void;
}

export default function LeftSidebar({
  files,
  activeFileId,
  onSelectFile,
  onCreateFile,
  onCreateFolder,
  onRenameItem,
  onDeleteItem,
  themeSettings,
  isThemeReplica = false,
  onInspectElement,
}: LeftSidebarProps) {
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({
    f_journal: true,
    f_docs: true,
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);

  const toggleFolder = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedFolders((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const startRename = (item: FileItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(item.id);
    setEditingName(item.name);
    setMenuOpenId(null);
  };

  const submitRename = (id: string) => {
    if (editingName.trim()) {
      onRenameItem(id, editingName.trim());
    }
    setEditingId(null);
  };

  // Icon resolver based on themeSettings
  const renderFolderIcon = (isOpen: boolean) => {
    const iconType = themeSettings?.folderIcon || "folder";
    switch (iconType) {
      case "terminal":
        return <Terminal className="w-4 h-4 text-cyan-400 shrink-0" />;
      case "box":
        return <Box className="w-4 h-4 text-amber-400 shrink-0" />;
      case "chevron":
        return isOpen ? (
          <ChevronDown className="w-4 h-4 text-[#22c55e] shrink-0" />
        ) : (
          <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
        );
      case "diamond":
        return <Sparkles className="w-4 h-4 text-[#22c55e] shrink-0" />;
      case "folder":
      default:
        return isOpen ? (
          <FolderOpen className="w-4 h-4 text-[#22c55e] shrink-0" />
        ) : (
          <Folder className="w-4 h-4 text-[#22c55e]/80 shrink-0" />
        );
    }
  };

  const renderFileIcon = (itemIcon?: string | null) => {
    const iconType = itemIcon || themeSettings?.fileIcon || "file-text";
    switch (iconType) {
      case "code2":
        return <Code2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />;
      case "file-code":
        return <FileCode className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
      case "sparkles":
        return <Sparkles className="w-3.5 h-3.5 text-[#22c55e] shrink-0" />;
      case "terminal":
        return <Terminal className="w-3.5 h-3.5 text-violet-400 shrink-0" />;
      case "hash":
        return <Hash className="w-3.5 h-3.5 text-zinc-400 shrink-0" />;
      case "dot":
        return <Circle className="w-2.5 h-2.5 fill-[#22c55e] text-[#22c55e] shrink-0" />;
      case "file-text":
      default:
        return <FileText className="w-3.5 h-3.5 text-zinc-400 shrink-0" />;
    }
  };

  const rootItems = files.filter((f) => !f.parentId);
  const getChildren = (parentId: string) => files.filter((f) => f.parentId === parentId);

  const customSidebarStyle = themeSettings?.customComponentStyles?.["left_sidebar"];
  const isHidden = themeSettings?.hiddenElements?.["left_sidebar"];

  if (isHidden) return null;

  const layout = themeSettings?.leftPanelLayout || "tree";

  return (
    <aside
      id="left_sidebar"
      onClick={isThemeReplica ? () => onInspectElement?.("left_sidebar", "Left Panel (Files & Folders)") : undefined}
      className={`w-64 border-r flex flex-col select-none shrink-0 transition-all ${
        isThemeReplica ? "cursor-pointer hover:ring-2 hover:ring-[#22c55e]/70" : ""
      }`}
      style={{
        backgroundColor: customSidebarStyle?.bg || themeSettings?.sidebarLeftBg || "#18181b",
        borderColor: customSidebarStyle?.borderColor || themeSettings?.borderColor || "#27272a",
        borderRightWidth: customSidebarStyle?.borderWidth || themeSettings?.borderWidth || "1px",
        borderRightStyle: (customSidebarStyle?.borderStyle || themeSettings?.borderStyle || "solid") as any,
        color: customSidebarStyle?.textColor || themeSettings?.textColor || "#f3f4f6",
        fontSize: customSidebarStyle?.fontSize || themeSettings?.fontSize || "13px",
      }}
    >
      {/* Sidebar Header */}
      <div
        id="left_sidebar_header"
        onClick={isThemeReplica ? (e) => { e.stopPropagation(); onInspectElement?.("left_sidebar_header", "Left Panel Header"); } : undefined}
        className="flex items-center justify-between px-3 py-2 border-b border-zinc-800/80"
      >
        <span className="text-[11px] font-mono tracking-wider uppercase text-zinc-400 flex items-center gap-1.5 font-semibold">
          <span>Files &amp; Folders</span>
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onCreateFile(null)}
            title="New File at root"
            className="p-1 rounded text-zinc-400 hover:text-[#22c55e] hover:bg-zinc-800 transition-colors"
          >
            <FilePlus className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onCreateFolder(null)}
            title="New Folder at root"
            className="p-1 rounded text-zinc-400 hover:text-cyan-400 hover:bg-zinc-800 transition-colors"
          >
            <FolderPlus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Files & Folders Tree List */}
      <div
        id="left_panel_list"
        onClick={isThemeReplica ? (e) => { e.stopPropagation(); onInspectElement?.("left_panel_list", "Left Panel List Style & Spacing"); } : undefined}
        className={`flex-1 overflow-y-auto py-2 ${
          layout === "compact"
            ? "px-1 space-y-0.5 text-xs"
            : layout === "pills"
            ? "px-2 space-y-1.5 text-xs"
            : layout === "cozy"
            ? "px-2 space-y-2 text-sm"
            : "px-2 space-y-1 text-xs"
        }`}
      >
        {rootItems.length === 0 ? (
          <div className="text-center py-8 text-xs text-zinc-500 font-mono">
            <p>No files yet</p>
            <button
              onClick={() => onCreateFile(null)}
              className="mt-2 text-[#22c55e] hover:underline"
            >
              + Create your first note
            </button>
          </div>
        ) : (
          rootItems.map((item) => renderTreeItem(item, 0))
        )}
      </div>

      {/* Footer info */}
      <div className="p-2 border-t border-zinc-800/80 text-[10px] text-zinc-500 font-mono flex items-center justify-between">
        <span>{files.filter((f) => !f.isFolder).length} notes</span>
        <span>{files.filter((f) => f.isFolder).length} folders</span>
      </div>
    </aside>
  );

  function renderTreeItem(item: FileItem, depth: number) {
    const isFolder = item.isFolder;
    const isExpanded = expandedFolders[item.id] ?? false;
    const isActive = activeFileId === item.id;
    const children = isFolder ? getChildren(item.id) : [];

    const itemStyle = themeSettings?.customComponentStyles?.["file_item"];

    return (
      <div key={item.id} className="relative group/item">
        <div
          onClick={() => {
            if (isFolder) {
              setExpandedFolders((prev) => ({ ...prev, [item.id]: !prev[item.id] }));
            } else {
              onSelectFile(item.id);
            }
          }}
          className={`flex items-center gap-1.5 px-2 py-1.5 rounded transition-colors cursor-pointer group ${
            isActive
              ? "bg-[#22c55e]/15 text-[#22c55e] font-medium border border-[#22c55e]/30"
              : "hover:bg-zinc-800/70 text-zinc-300 hover:text-white"
          } ${
            layout === "pills" ? "rounded-full px-3" : layout === "cozy" ? "p-2.5 rounded-lg" : "rounded"
          }`}
          style={{
            paddingLeft: `${Math.max(8, depth * 14 + 8)}px`,
            backgroundColor: isActive ? "#22c55e20" : itemStyle?.bg,
            color: isActive ? (themeSettings?.accentColor || "#22c55e") : itemStyle?.textColor,
          }}
        >
          {/* Tree indentation guide line */}
          {layout === "tree" && depth > 0 && (
            <span
              className="absolute left-2 top-0 bottom-0 w-px bg-zinc-800"
              style={{ left: `${depth * 14}px` }}
            />
          )}

          {/* Folder expander toggle */}
          {isFolder ? (
            <button
              onClick={(e) => toggleFolder(item.id, e)}
              className="p-0.5 text-zinc-500 hover:text-zinc-200"
            >
              {isExpanded ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
            </button>
          ) : (
            <span className="w-3.5" />
          )}

          {/* Item Icon */}
          <span className="shrink-0">
            {isFolder ? renderFolderIcon(isExpanded) : renderFileIcon(item.icon)}
          </span>

          {/* Item Name or Rename input */}
          <div className="flex-1 truncate">
            {editingId === item.id ? (
              <input
                type="text"
                value={editingName}
                autoFocus
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => setEditingName(e.target.value)}
                onBlur={() => submitRename(item.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") submitRename(item.id);
                  if (e.key === "Escape") setEditingId(null);
                }}
                className="w-full bg-zinc-900 border border-[#22c55e] rounded px-1.5 py-0.5 text-xs text-white focus:outline-none"
              />
            ) : (
              <span className="truncate font-mono">{item.name}</span>
            )}
          </div>

          {/* Action buttons on hover */}
          <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
            {isFolder && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onCreateFile(item.id);
                  setExpandedFolders((prev) => ({ ...prev, [item.id]: true }));
                }}
                title="New file in folder"
                className="p-1 rounded hover:bg-zinc-700 text-zinc-400 hover:text-white"
              >
                <Plus className="w-3 h-3" />
              </button>
            )}
            <button
              onClick={(e) => startRename(item, e)}
              title="Rename"
              className="p-1 rounded hover:bg-zinc-700 text-zinc-400 hover:text-white"
            >
              <Edit3 className="w-3 h-3" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (confirm(`Delete "${item.name}"?`)) {
                  onDeleteItem(item.id);
                }
              }}
              title="Delete"
              className="p-1 rounded hover:bg-red-950/80 text-zinc-400 hover:text-red-400"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Render child elements if expanded */}
        {isFolder && isExpanded && children.length > 0 && (
          <div className="relative">
            {children.map((child) => renderTreeItem(child, depth + 1))}
          </div>
        )}
      </div>
    );
  }
}
