"use client";

import React, { useState, useEffect, useRef } from "react";
import { Search, FileText, Folder, X, ArrowRight } from "lucide-react";
import { FileItem } from "@/types";

interface SearchModalProps {
  files: FileItem[];
  onSelectFile: (id: string) => void;
  onClose: () => void;
}

export default function SearchModal({ files, onSelectFile, onClose }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const filtered = files.filter((f) => {
    if (!query.trim()) return !f.isFolder;
    const matchName = f.name.toLowerCase().includes(query.toLowerCase());
    const matchContent = f.content && f.content.toLowerCase().includes(query.toLowerCase());
    return matchName || matchContent;
  });

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filtered.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filtered.length) % Math.max(1, filtered.length));
    } else if (e.key === "Enter" && filtered[selectedIndex]) {
      e.preventDefault();
      onSelectFile(filtered[selectedIndex].id);
      onClose();
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-xl bg-[#18181b] border border-zinc-700 rounded-xl shadow-2xl overflow-hidden flex flex-col text-white font-sans">
        {/* Search Input */}
        <div className="p-3 border-b border-zinc-800 flex items-center gap-2.5 bg-zinc-900/90">
          <Search className="w-4 h-4 text-[#22c55e]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search notes and files by title or content..."
            className="flex-1 bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none font-mono"
          />
          <button
            onClick={onClose}
            className="p-1 text-zinc-400 hover:text-white rounded hover:bg-zinc-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-xs text-zinc-500 font-mono">
              No files or notes found matching &quot;{query}&quot;
            </div>
          ) : (
            filtered.map((file, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={file.id}
                  onClick={() => {
                    onSelectFile(file.id);
                    onClose();
                  }}
                  className={`p-2.5 rounded-lg flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-[#22c55e]/20 text-[#22c55e] border border-[#22c55e]/30"
                      : "hover:bg-zinc-800 text-zinc-200"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {file.isFolder ? (
                      <Folder className="w-4 h-4 text-cyan-400 shrink-0" />
                    ) : (
                      <FileText className="w-4 h-4 text-[#22c55e] shrink-0" />
                    )}
                    <span className="font-mono text-xs font-medium truncate">
                      {file.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-mono shrink-0">
                    <span>{file.isFolder ? "Folder" : "Note"}</span>
                    <ArrowRight className="w-3 h-3 text-zinc-600" />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-3 py-2 border-t border-zinc-800 bg-zinc-900/40 text-[10px] font-mono text-zinc-500 flex items-center justify-between">
          <span>
            Use <kbd className="px-1 bg-zinc-800 rounded">↑</kbd> <kbd className="px-1 bg-zinc-800 rounded">↓</kbd> to navigate, <kbd className="px-1 bg-zinc-800 rounded">Enter</kbd> to select
          </span>
          <span><kbd className="px-1 bg-zinc-800 rounded">Esc</kbd> to close</span>
        </div>
      </div>
    </div>
  );
}
