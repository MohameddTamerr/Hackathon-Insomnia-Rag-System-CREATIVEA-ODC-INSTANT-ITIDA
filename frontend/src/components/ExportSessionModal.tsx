"use client";

import React, { useState } from "react";
import { X, FileDown, Check, FileText, Code2, Download } from "lucide-react";
import { Message } from "../lib/types";

interface ExportSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  messages: Message[];
  sessionTitle: string;
}

export const ExportSessionModal: React.FC<ExportSessionModalProps> = ({
  isOpen,
  onClose,
  messages,
  sessionTitle,
}) => {
  const [format, setFormat] = useState<"md" | "json" | "txt">("md");
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const generateMarkdown = () => {
    let md = `# Somnus Insomnia Assistant — Consultation Report\n`;
    md += `**Session Title:** ${sessionTitle}\n`;
    md += `**Export Date:** ${new Date().toLocaleString()}\n`;
    md += `**Standard:** VA/DoD 2025 & AASM Clinical Practice Guidelines\n\n---\n\n`;

    messages.forEach((msg, idx) => {
      if (msg.sender === "user") {
        md += `### 👤 Question\n${msg.text}\n\n`;
      } else {
        md += `### 🌙 Somnus Recommendation\n`;
        md += `**Confidence:** ${msg.confidence || "HIGH"}\n\n`;
        md += `${msg.text}\n\n`;
        if (msg.evidence && msg.evidence.length > 0) {
          md += `#### 📚 Traceable Guideline Sources:\n`;
          msg.evidence.forEach((ev, evIdx) => {
            md += `- **[Source ${evIdx + 1}]** ${ev.source} (Page ${ev.page}, Section: ${ev.section})\n`;
            md += `  > "${ev.text.trim()}"\n\n`;
          });
        }
      }
      md += `---\n\n`;
    });

    md += `\n*Disclaimer: Somnus is not a substitute for professional medical advice.*`;
    return md;
  };

  const generateJSON = () => {
    return JSON.stringify(
      {
        system: "Somnus Insomnia Assistant",
        session_title: sessionTitle,
        export_timestamp: new Date().toISOString(),
        messages: messages,
      },
      null,
      2
    );
  };

  const getContent = () => {
    if (format === "json") return generateJSON();
    return generateMarkdown();
  };

  const handleDownload = () => {
    const content = getContent();
    const mimeType = format === "json" ? "application/json" : "text/markdown";
    const extension = format === "json" ? "json" : "md";
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `somnus_consultation_${Date.now()}.${extension}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in select-none">
      <div className="bg-[#161834] border border-[#2c2f5a] rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="bg-[#1b1e40] p-5 border-b border-[#2c2f5a] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-violet-600/20 border border-violet-500/40 flex items-center justify-center text-violet-400">
              <FileDown className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">
                Export Consultation
              </h2>
              <p className="text-xs text-slate-400">
                Generate formatted notes with full citation traceability
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-[#282c58] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 text-xs text-slate-300">
          {/* Format Selection */}
          <div className="flex gap-3">
            <button
              onClick={() => setFormat("md")}
              className={`flex-1 p-3 rounded-2xl border flex items-center justify-center gap-2 font-bold transition-all ${
                format === "md"
                  ? "bg-violet-600/20 border-violet-500 text-violet-300"
                  : "bg-[#111327] border-[#2c2f5a] text-slate-400 hover:bg-[#1a1d3d]"
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Markdown (.md)</span>
            </button>
            <button
              onClick={() => setFormat("json")}
              className={`flex-1 p-3 rounded-2xl border flex items-center justify-center gap-2 font-bold transition-all ${
                format === "json"
                  ? "bg-violet-600/20 border-violet-500 text-violet-300"
                  : "bg-[#111327] border-[#2c2f5a] text-slate-400 hover:bg-[#1a1d3d]"
              }`}
            >
              <Code2 className="w-4 h-4" />
              <span>JSON Format</span>
            </button>
          </div>

          {/* Preview Box */}
          <div className="bg-[#111327] border border-[#2c2f5a] rounded-2xl p-4 font-mono text-[11px] h-60 overflow-y-auto whitespace-pre-wrap text-slate-300">
            {getContent()}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#111327] border-t border-[#2c2f5a] flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#22264c] hover:bg-[#2c3160] text-slate-300 text-xs font-semibold"
          >
            Close
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs transition-all shadow-md shadow-violet-600/30"
          >
            <Download className="w-4 h-4" />
            <span>Download Report</span>
          </button>
        </div>
      </div>
    </div>
  );
};
