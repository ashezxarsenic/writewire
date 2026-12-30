"use client";

import React, { useState, useEffect, useCallback } from "react";
import SplashScreen from "@/components/SplashScreen";
import TopBar from "@/components/TopBar";
import LeftSidebar from "@/components/LeftSidebar";
import RightSidebar from "@/components/RightSidebar";
import NoteEditor from "@/components/NoteEditor";
import ThemeCreator from "@/components/ThemeCreator";
import CommandsManagerModal from "@/components/CommandsManagerModal";
import SearchModal from "@/components/SearchModal";
import {
  FileItem,
  NoteData,
  PlannerEntry,
  MediaAsset,
  CodeSnippet,
  ThemeItem,
  ThemeSettings,
  CustomCommand,
} from "@/types";

const defaultThemeSettings: ThemeSettings = {
  appBg: "#121214",
  sidebarLeftBg: "#18181b",
  sidebarRightBg: "#18181b",
  topBarBg: "#141416",
  mainEditorBg: "#121214",
  accentColor: "#22c55e",
  textColor: "#f3f4f6",
  fontSize: "13px",
  fontFamily: "sans-serif",
  borderStyle: "solid",
  borderWidth: "1px",
  borderColor: "#27272a",
  borderRadius: "8px",
  leftPanelLayout: "tree",
  folderIcon: "folder",
  fileIcon: "file-text",
  hiddenElements: {},
  customComponentStyles: {},
};

export default function App() {
  // Splash Screen State
  const [showSplash, setShowSplash] = useState(true);

  // Main Data States
  const [files, setFiles] = useState<FileItem[]>([]);
  const [activeFileId, setActiveFileId] = useState<string | null>(null);
  const [activeNoteData, setActiveNoteData] = useState<NoteData>({
    title: "Untitled Note",
    blocks: [
      {
        id: "b_init",
        type: "paragraph",
        content: "Welcome to writewire. Press '/' on a new line for headings, colors, bullets, setup, or custom widgets.",
        size: "normal",
      },
    ],
  });

  const [plannerEntries, setPlannerEntries] = useState<PlannerEntry[]>([]);
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [snippets, setSnippets] = useState<CodeSnippet[]>([]);
  const [themesList, setThemesList] = useState<ThemeItem[]>([]);
  const [currentTheme, setCurrentTheme] = useState<ThemeSettings>(defaultThemeSettings);
  const [currentThemeId, setCurrentThemeId] = useState<string>("theme_default");
  const [customCommands, setCustomCommands] = useState<CustomCommand[]>([]);

  // Modals & Mode States
  const [isSaving, setIsSaving] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showCommandsModal, setShowCommandsModal] = useState(false);
  const [isThemeCreatorOpen, setIsThemeCreatorOpen] = useState(false);

  // Load all data on mount
  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      // 1. Fetch Files
      const filesRes = await fetch("/api/files");
      const filesData = await filesRes.json();
      if (filesData.files && filesData.files.length > 0) {
        setFiles(filesData.files);

        // Find initial note to open
        const firstNote = filesData.files.find((f: FileItem) => !f.isFolder);
        if (firstNote) {
          setActiveFileId(firstNote.id);
          try {
            const parsed = JSON.parse(firstNote.content || "{}");
            setActiveNoteData({
              title: parsed.title || firstNote.name,
              blocks: parsed.blocks || [],
            });
          } catch {
            setActiveNoteData({
              title: firstNote.name,
              blocks: [
                {
                  id: "b_1",
                  type: "paragraph",
                  content: firstNote.content || "",
                  size: "normal",
                },
              ],
            });
          }
        }
      }

      // 2. Fetch Planner
      const planRes = await fetch("/api/planner");
      const planData = await planRes.json();
      if (planData.entries) setPlannerEntries(planData.entries);

      // 3. Fetch Assets
      const assetsRes = await fetch("/api/assets");
      const assetsData = await assetsRes.json();
      if (assetsData.assets) setAssets(assetsData.assets);

      // 4. Fetch Snippets
      const snipRes = await fetch("/api/snippets");
      const snipData = await snipRes.json();
      if (snipData.snippets) setSnippets(snipData.snippets);

      // 5. Fetch Themes
      const themesRes = await fetch("/api/themes");
      const themesData = await themesRes.json();
      if (themesData.themes && themesData.themes.length > 0) {
        setThemesList(themesData.themes);
        const activeT = themesData.themes.find((t: ThemeItem) => t.isActive) || themesData.themes[0];
        if (activeT) {
          setCurrentThemeId(activeT.id);
          try {
            setCurrentTheme(JSON.parse(activeT.settings));
          } catch {
            setCurrentTheme(defaultThemeSettings);
          }
        }
      }

      // 6. Fetch Commands
      const cmdsRes = await fetch("/api/commands");
      const cmdsData = await cmdsRes.json();
      if (cmdsData.commands) setCustomCommands(cmdsData.commands);
    } catch (err) {
      console.error("Error loading initial data:", err);
    }
  };

  // Switch Active Note
  const handleSelectFile = (fileId: string) => {
    const file = files.find((f) => f.id === fileId);
    if (!file || file.isFolder) return;

    setActiveFileId(file.id);
    try {
      const parsed = JSON.parse(file.content || "{}");
      setActiveNoteData({
        title: parsed.title || file.name,
        blocks: parsed.blocks || [
          {
            id: "b_" + Date.now(),
            type: "paragraph",
            content: "Start typing or type '/' for commands...",
            size: "normal",
          },
        ],
      });
    } catch {
      setActiveNoteData({
        title: file.name,
        blocks: [
          {
            id: "b_" + Date.now(),
            type: "paragraph",
            content: file.content || "",
            size: "normal",
          },
        ],
      });
    }
  };

  // Save Note Data
  const handleSaveNote = useCallback(
    async (noteData: NoteData) => {
      if (!activeFileId) return;

      setIsSaving(true);
      setActiveNoteData(noteData);

      try {
        await fetch("/api/files", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: activeFileId,
            name: noteData.title,
            content: JSON.stringify(noteData),
          }),
        });

        // Update local file tree name
        setFiles((prev) =>
          prev.map((f) => (f.id === activeFileId ? { ...f, name: noteData.title } : f))
        );
      } catch (err) {
        console.error("Failed to save note:", err);
      } finally {
        setTimeout(() => setIsSaving(false), 300);
      }
    },
    [activeFileId]
  );

  // File Operations (New File, New Folder, Rename, Delete)
  const handleCreateFile = async (parentId?: string | null) => {
    try {
      const res = await fetch("/api/files", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Untitled Note",
          isFolder: false,
          parentId: parentId || null,
        }),
      });
      const data = await res.json();
      if (data.file) {
        setFiles((prev) => [...prev, data.file]);
        handleSelectFile(data.file.id);
      }
    } catch (err) {
      console.error("Error creating file:", err);
    }
  };

  const handleCreateFolder = async (parentId?: string | null) => {
    const folderName = prompt("Enter folder name:", "New Folder");
    if (!folderName) return;

    try {
      const res = await fetch("/api/files", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: folderName,
          isFolder: true,
          parentId: parentId || null,
        }),
      });
      const data = await res.json();
      if (data.file) {
        setFiles((prev) => [...prev, data.file]);
      }
    } catch (err) {
      console.error("Error creating folder:", err);
    }
  };

  const handleRenameItem = async (id: string, newName: string) => {
    try {
      await fetch("/api/files", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, name: newName }),
      });
      setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, name: newName } : f)));
      if (id === activeFileId) {
        setActiveNoteData((prev) => ({ ...prev, title: newName }));
      }
    } catch (err) {
      console.error("Error renaming item:", err);
    }
  };

  const handleDeleteItem = async (id: string) => {
    try {
      await fetch(`/api/files?id=${id}`, { method: "DELETE" });
      setFiles((prev) => prev.filter((f) => f.id !== id && f.parentId !== id));
      if (activeFileId === id) {
        const remaining = files.filter((f) => f.id !== id && !f.isFolder);
        if (remaining.length > 0) {
          handleSelectFile(remaining[0].id);
        } else {
          setActiveFileId(null);
          setActiveNoteData({ title: "New Note", blocks: [] });
        }
      }
    } catch (err) {
      console.error("Error deleting item:", err);
    }
  };

  // Planner Operations
  const handleAddPlannerEntry = async (month: string, day: number, title: string) => {
    try {
      const res = await fetch("/api/planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ month, day, title }),
      });
      const data = await res.json();
      if (data.entry) {
        setPlannerEntries((prev) => [...prev, data.entry]);
      }
    } catch (err) {
      console.error("Error adding planner entry:", err);
    }
  };

  const handleTogglePlannerEntry = async (id: string, completed: boolean) => {
    try {
      await fetch("/api/planner", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, completed }),
      });
      setPlannerEntries((prev) =>
        prev.map((p) => (p.id === id ? { ...p, completed } : p))
      );
    } catch (err) {
      console.error("Error toggling planner entry:", err);
    }
  };

  const handleDeletePlannerEntry = async (id: string) => {
    try {
      await fetch(`/api/planner?id=${id}`, { method: "DELETE" });
      setPlannerEntries((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error("Error deleting planner entry:", err);
    }
  };

  // Assets Operations
  const handleUploadAsset = async (
    name: string,
    type: "image" | "video" | "audio" | "file",
    url: string,
    size: string
  ) => {
    try {
      const res = await fetch("/api/assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, type, url, size }),
      });
      const data = await res.json();
      if (data.asset) {
        setAssets((prev) => [data.asset, ...prev]);
      }
    } catch (err) {
      console.error("Error uploading asset:", err);
    }
  };

  const handleDeleteAsset = async (id: string) => {
    try {
      await fetch(`/api/assets?id=${id}`, { method: "DELETE" });
      setAssets((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      console.error("Error deleting asset:", err);
    }
  };

  const handleInsertAssetToNote = (asset: MediaAsset) => {
    let snippet = "";
    if (asset.type === "image") {
      snippet = `<div style="margin: 10px 0; text-align: center;"><img src="${asset.url}" alt="${asset.name}" style="max-width: 100%; max-height: 400px; border-radius: 8px; border: 1px solid #333;" /><div style="font-size: 11px; color: #888; margin-top: 4px;">${asset.name}</div></div>`;
    } else if (asset.type === "video") {
      snippet = `<div style="margin: 10px 0;"><video src="${asset.url}" controls style="max-width: 100%; border-radius: 8px;"></video></div>`;
    } else if (asset.type === "audio") {
      snippet = `<div style="margin: 10px 0; background: #18181b; padding: 10px; border-radius: 8px;"><audio src="${asset.url}" controls style="width: 100%;"></audio></div>`;
    } else {
      snippet = `<div style="margin: 10px 0;"><a href="${asset.url}" target="_blank" style="color: #22c55e; text-decoration: underline;">${asset.name}</a></div>`;
    }

    const newBlock = {
      id: "b_" + Date.now(),
      type: "html_widget" as const,
      content: snippet,
      size: "normal" as const,
    };

    const newBlocks = [...activeNoteData.blocks, newBlock];
    handleSaveNote({ ...activeNoteData, blocks: newBlocks });
  };

  // Snippet Operations
  const handleAddSnippet = async (
    title: string,
    language: "html" | "css" | "javascript" | "mixed",
    code: string,
    description: string
  ) => {
    try {
      const res = await fetch("/api/snippets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, language, code, description }),
      });
      const data = await res.json();
      if (data.snippet) {
        setSnippets((prev) => [data.snippet, ...prev]);
      }
    } catch (err) {
      console.error("Error adding snippet:", err);
    }
  };

  const handleDeleteSnippet = async (id: string) => {
    try {
      await fetch(`/api/snippets?id=${id}`, { method: "DELETE" });
      setSnippets((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      console.error("Error deleting snippet:", err);
    }
  };

  const handleInsertSnippetToNote = (snippet: CodeSnippet) => {
    const newBlock = {
      id: "b_" + Date.now(),
      type: "html_widget" as const,
      content: snippet.code,
      size: "normal" as const,
    };
    const newBlocks = [...activeNoteData.blocks, newBlock];
    handleSaveNote({ ...activeNoteData, blocks: newBlocks });
  };

  // Themes Operations
  const handleSaveTheme = async (
    name: string,
    settings: ThemeSettings,
    makeActive: boolean
  ) => {
    try {
      const res = await fetch("/api/themes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, settings, isActive: makeActive }),
      });
      const data = await res.json();
      if (data.theme) {
        setThemesList((prev) => [data.theme, ...prev]);
        if (makeActive) {
          setCurrentTheme(settings);
          setCurrentThemeId(data.theme.id);
        }
      }
    } catch (err) {
      console.error("Error saving theme:", err);
    }
  };

  const handleApplyTheme = async (theme: ThemeItem) => {
    try {
      await fetch("/api/themes", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: theme.id, isActive: true }),
      });

      setCurrentThemeId(theme.id);
      setThemesList((prev) =>
        prev.map((t) => ({ ...t, isActive: t.id === theme.id }))
      );

      const parsed = JSON.parse(theme.settings);
      setCurrentTheme(parsed);
    } catch (err) {
      console.error("Error applying theme:", err);
    }
  };

  const handleDeleteTheme = async (id: string) => {
    try {
      await fetch(`/api/themes?id=${id}`, { method: "DELETE" });
      setThemesList((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      console.error("Error deleting theme:", err);
    }
  };

  // Custom Commands (File > Commands)
  const handleAddCustomCommand = async (
    label: string,
    description: string,
    category: string,
    snippet: string
  ) => {
    try {
      const res = await fetch("/api/commands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label, description, category, snippet }),
      });
      const data = await res.json();
      if (data.command) {
        setCustomCommands((prev) => [data.command, ...prev]);
      }
    } catch (err) {
      console.error("Error adding command:", err);
    }
  };

  const handleDeleteCustomCommand = async (id: string) => {
    try {
      await fetch(`/api/commands?id=${id}`, { method: "DELETE" });
      setCustomCommands((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      console.error("Error deleting command:", err);
    }
  };

  return (
    <div
      className="flex flex-col h-screen w-screen overflow-hidden select-none transition-colors"
      style={{
        backgroundColor: currentTheme.appBg || "#121214",
        color: currentTheme.textColor || "#f3f4f6",
        fontFamily: currentTheme.fontFamily || "sans-serif",
      }}
    >
      {/* 1. Opening Splash Screen with neon green 'writewire' & jagged frequency waves */}
      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}

      {/* 2. Top Bar with File Dropdown (New Folder, New File, Search, Create Theme, Commands) */}
      <TopBar
        activeNoteTitle={activeNoteData.title}
        isSaving={isSaving}
        onNewFile={() => handleCreateFile(null)}
        onNewFolder={() => handleCreateFolder(null)}
        onOpenSearch={() => setShowSearch(true)}
        onOpenThemeCreator={() => setIsThemeCreatorOpen(true)}
        onOpenCommandsManager={() => setShowCommandsModal(true)}
        onReplaySplash={() => setShowSplash(true)}
        themeSettings={currentTheme}
      />

      {/* 3. Main Workspace: Files & Folders Left + Center Note/Journal + Right Sidebar (Planner, Assets, Snippets, Themes) */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Files and Folders */}
        <LeftSidebar
          files={files}
          activeFileId={activeFileId}
          onSelectFile={handleSelectFile}
          onCreateFile={handleCreateFile}
          onCreateFolder={handleCreateFolder}
          onRenameItem={handleRenameItem}
          onDeleteItem={handleDeleteItem}
          themeSettings={currentTheme}
        />

        {/* Center: Main Note / Journal Page with HTML, CSS, light JS and '/' Slash Command Dropdown */}
        <NoteEditor
          noteId={activeFileId || "new"}
          noteTitle={activeNoteData.title}
          noteData={activeNoteData}
          customCommands={customCommands}
          onSaveNote={handleSaveNote}
          themeSettings={currentTheme}
        />

        {/* Right Sidebar: Planner with month folders, Assets, Snippets, Themes */}
        <RightSidebar
          plannerEntries={plannerEntries}
          assets={assets}
          snippets={snippets}
          themes={themesList}
          currentThemeId={currentThemeId}
          onAddPlannerEntry={handleAddPlannerEntry}
          onTogglePlannerEntry={handleTogglePlannerEntry}
          onDeletePlannerEntry={handleDeletePlannerEntry}
          onUploadAsset={handleUploadAsset}
          onDeleteAsset={handleDeleteAsset}
          onInsertAssetToNote={handleInsertAssetToNote}
          onAddSnippet={handleAddSnippet}
          onDeleteSnippet={handleDeleteSnippet}
          onInsertSnippetToNote={handleInsertSnippetToNote}
          onApplyTheme={handleApplyTheme}
          onEditTheme={(theme) => {
            try {
              setCurrentTheme(JSON.parse(theme.settings));
            } catch {
              // fallback
            }
            setIsThemeCreatorOpen(true);
          }}
          onDeleteTheme={handleDeleteTheme}
          themeSettings={currentTheme}
        />
      </div>

      {/* 4. Exact Replica Theme Creator Mode */}
      {isThemeCreatorOpen && (
        <ThemeCreator
          initialThemeSettings={currentTheme}
          activeThemeName={
            themesList.find((t) => t.id === currentThemeId)?.name || "Cyber Dark"
          }
          files={files}
          plannerEntries={plannerEntries}
          assets={assets}
          snippets={snippets}
          themes={themesList}
          customCommands={customCommands}
          onSaveTheme={(name, settings, makeActive) => {
            handleSaveTheme(name, settings, makeActive);
            if (makeActive) {
              setCurrentTheme(settings);
            }
          }}
          onExit={() => setIsThemeCreatorOpen(false)}
        />
      )}

      {/* 5. Commands Manager Modal (File > Commands) */}
      {showCommandsModal && (
        <CommandsManagerModal
          commands={customCommands}
          onAddCommand={handleAddCustomCommand}
          onDeleteCommand={handleDeleteCustomCommand}
          onClose={() => setShowCommandsModal(false)}
        />
      )}

      {/* 6. Quick Search Modal (File > Search for file) */}
      {showSearch && (
        <SearchModal
          files={files}
          onSelectFile={handleSelectFile}
          onClose={() => setShowSearch(false)}
        />
      )}
    </div>
  );
}
