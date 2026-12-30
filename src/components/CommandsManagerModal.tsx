"use client";

import React, { useState } from "react";
import { Terminal, Plus, Trash2, X, Sparkles, Code2, Sliders } from "lucide-react";
import { CustomCommand } from "@/types";

interface CommandsManagerModalProps {
  commands: CustomCommand[];
  onAddCommand: (label: string, description: string, category: string, snippet: string) => void;
  onDeleteCommand: (id: string) => void;
  onClose: () => void;
}

export default function CommandsManagerModal({
  commands,
  onAddCommand,
  onDeleteCommand,
  onClose,
}: CommandsManagerModalProps) {
  const [label, setLabel] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Custom");
  const [snippet, setSnippet] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !snippet.trim()) return;
    onAddCommand(label.trim(), description.trim(), category.trim() || "Custom", snippet.trim());
    setLabel("");
    setDescription("");
    setSnippet("");
  };

  const applyPreset = (presetLabel: string, presetDesc: string, presetCategory: string, presetCode: string) => {
    setLabel(presetLabel);
    setDescription(presetDesc);
    setCategory(presetCategory);
    setSnippet(presetCode);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-2xl bg-[#18181b] border border-zinc-700 rounded-xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden text-white font-sans">
        {/* Header */}
        <div className="px-5 py-3 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/80">
          <div className="flex items-center gap-2">
            <div className="p-1 rounded bg-violet-500/20 text-violet-400">
              <Terminal className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-mono text-sm font-bold text-white">
                File &gt; Commands Manager
              </h2>
              <p className="text-[11px] text-zinc-400 font-mono">
                Commands added here immediately appear in the &apos;/&apos; slash menu inside your notes.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-zinc-400 hover:text-white rounded hover:bg-zinc-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          {/* Create New Command Form */}
          <form onSubmit={handleCreate} className="p-4 rounded-lg bg-zinc-900/90 border border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-[#22c55e] flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5" />
                <span>Add New Slash Command</span>
              </span>
              <span className="text-[10px] text-zinc-500 font-mono">Appears in &apos;/&apos; dropdown</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-zinc-400 font-mono text-[11px] mb-1">
                  Command Label (Title) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Neon Progress Bar"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-zinc-950 border border-zinc-700 rounded text-xs text-white focus:outline-none focus:border-[#22c55e]"
                />
              </div>

              <div>
                <label className="block text-zinc-400 font-mono text-[11px] mb-1">
                  Category
                </label>
                <input
                  type="text"
                  placeholder="e.g. Widgets, Layouts, Effects"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-zinc-950 border border-zinc-700 rounded text-xs text-white focus:outline-none focus:border-[#22c55e]"
                />
              </div>
            </div>

            <div>
              <label className="block text-zinc-400 font-mono text-[11px] mb-1">
                Description (shown in &apos;/&apos; menu)
              </label>
              <input
                type="text"
                placeholder="e.g. Interactive slider with live percentage display"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-zinc-950 border border-zinc-700 rounded text-xs text-white focus:outline-none focus:border-[#22c55e]"
              />
            </div>

            <div>
              <label className="block text-zinc-400 font-mono text-[11px] mb-1">
                Content / HTML / CSS / JS Template Snippet *
              </label>
              <textarea
                rows={4}
                required
                placeholder="<div style='...'>...</div>"
                value={snippet}
                onChange={(e) => setSnippet(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-zinc-950 border border-zinc-700 rounded text-xs text-zinc-200 font-mono focus:outline-none focus:border-[#22c55e]"
              />
            </div>

            {/* Quick Inspiration Presets */}
            <div>
              <span className="text-[10px] text-zinc-400 font-mono block mb-1">
                Quick Template Presets:
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    applyPreset(
                      "Interactive Rating Widget",
                      "5-star clickable rating widget in note",
                      "Widgets",
                      `<div style="background:#111827; border:1px solid #f59e0b; border-radius:8px; padding:12px; color:#fff;">
  <span style="font-size:12px; color:#f59e0b; font-weight:bold;">★ Rating Widget:</span>
  <div style="font-size:20px; cursor:pointer; margin-top:6px;" onclick="this.nextElementSibling.innerText='Rated 5/5 stars!'">
    ⭐ ⭐ ⭐ ⭐ ⭐
  </div>
  <div style="font-size:11px; color:#9ca3af; margin-top:4px;">Click stars to rate</div>
</div>`
                    )
                  }
                  className="px-2 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-[10px] text-zinc-300 font-mono border border-zinc-700"
                >
                  + 5-Star Rating Widget
                </button>

                <button
                  type="button"
                  onClick={() =>
                    applyPreset(
                      "Neon Cyber Box",
                      "High-tech glowing card layout",
                      "Layouts",
                      `<div style="background:linear-gradient(135deg,#0d1117,#161b22); border:1px solid #22c55e; box-shadow:0 0 15px rgba(34,197,94,0.2); border-radius:10px; padding:14px; color:#f3f4f6;">
  <h4 style="margin:0 0 6px 0; color:#22c55e; font-family:monospace;">⚡ CYBERWIRE INTEL</h4>
  <p style="margin:0; font-size:12px; color:#9ca3af;">High-contrast neon callout container rendered right inside note.</p>
</div>`
                    )
                  }
                  className="px-2 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-[10px] text-zinc-300 font-mono border border-zinc-700"
                >
                  + Neon Cyber Card
                </button>

                <button
                  type="button"
                  onClick={() =>
                    applyPreset(
                      "Animated Pulse Dot",
                      "Live status pulse indicator",
                      "Widgets",
                      `<div style="display:inline-flex; align-items:center; gap:8px; background:#18181b; border:1px solid #27272a; padding:6px 12px; border-radius:999px;">
  <span style="width:8px; height:8px; border-radius:50%; background:#22c55e; box-shadow:0 0 8px #22c55e; display:inline-block;"></span>
  <span style="font-size:12px; color:#e4e4e7; font-family:monospace;">SYSTEM OPERATIONAL</span>
</div>`
                    )
                  }
                  className="px-2 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-[10px] text-zinc-300 font-mono border border-zinc-700"
                >
                  + Pulse Badge
                </button>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="px-3.5 py-1.5 bg-[#22c55e] text-black font-bold rounded text-xs hover:bg-[#22c55e]/90 transition-colors"
              >
                Add to &apos;/&apos; Command Menu
              </button>
            </div>
          </form>

          {/* Existing Custom Commands List */}
          <div>
            <div className="text-xs font-mono font-semibold text-zinc-300 mb-2 flex items-center justify-between">
              <span>Your Custom Slash Commands</span>
              <span className="text-[11px] text-zinc-500 font-normal">
                {commands.length} commands configured
              </span>
            </div>

            {commands.length === 0 ? (
              <p className="text-xs text-zinc-500 font-mono italic p-3 rounded bg-zinc-900 border border-zinc-800 text-center">
                No custom commands added yet. Fill out the form above to add your own!
              </p>
            ) : (
              <div className="space-y-2">
                {commands.map((cmd) => (
                  <div
                    key={cmd.id}
                    className="p-3 rounded-lg bg-zinc-900 border border-zinc-800 flex items-start justify-between gap-3 group hover:border-zinc-700"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-zinc-200">
                          /{cmd.label}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-zinc-800 text-violet-400 font-mono">
                          {cmd.category || "Custom"}
                        </span>
                      </div>
                      {cmd.description && (
                        <p className="text-[11px] text-zinc-400 mt-0.5">{cmd.description}</p>
                      )}
                      <pre className="mt-1.5 p-1.5 rounded bg-zinc-950 font-mono text-[10px] text-zinc-400 overflow-x-auto max-h-16 border border-zinc-800/80">
                        {cmd.snippet}
                      </pre>
                    </div>

                    <button
                      onClick={() => onDeleteCommand(cmd.id)}
                      title="Delete command"
                      className="p-1 text-zinc-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-zinc-800 flex justify-end bg-zinc-900/60">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded text-xs bg-zinc-800 hover:bg-zinc-700 text-white font-mono"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
