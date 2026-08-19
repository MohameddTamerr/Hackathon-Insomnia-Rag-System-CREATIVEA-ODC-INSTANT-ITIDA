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
    let md = `# Somnus Clinical Decision Support — Consultation Report\n`;
    md += `**Session Title:** ${sessionTitle}\n`;
    md += `**Export Date:** ${new Date().toLocaleString()}\n`;
    md += `**Standard:** VA/DoD 2025 & AASM Clinical Practice Guidelines\n\n---\n\n`;

    messages.forEach((msg, idx) => {
      if (msg.sender === "user") {
        md += `### 🧑‍⚕️ Clinician Query\n${msg.text}\n\n`;
      } else {
        md += `### 🤖 Somnus Clinical Recommendation\n`;
        md += `**Evidence Confidence:** ${msg.confidence || "HIGH"}\n\n`;
        md += `${msg.text}\n\n`;
        if (msg.evidence && msg.evidence.length > 0) {
          md += `#### 📚 Traceable Guideline Evidence:\n`;
          msg.evidence.forEach((ev, evIdx) => {
            md += `- **[Evidence ${evIdx + 1}]** ${ev.source} (Page ${ev.page}, Section: ${ev.section})\n`;
            md += `  > "${ev.text.trim()}"\n\n`;
          });
        }
      }
      md += `---\n\n`;
    });

    md += `\n*Disclaimer: This AI system provides clinical decision support based on published guidelines and does not replace individualized clinical judgment.*`;
    return md;
  };

  const generateJSON = () => {
    return JSON.stringify(
      {
        system: "Somnus Clinical CDS",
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
    a.download = `somnus_clinical_consultation_${Date.now()}.${extension}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-[#0e1628] border border-slate-700/80 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="bg-[#0a101d] p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <FileDown className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100">
                Export Clinical Consultation
              </h2>
              <p className="text-xs text-slate-400">
                Generate formatted notes with full citation traceability
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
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
              className={`flex-1 p-3 rounded-xl border flex items-center justify-center gap-2 font-bold transition-all ${
                format === "md"
                  ? "bg-emerald-500/20 border-emerald-500 text-emerald-300"
                  : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800"
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Markdown (.md)</span>
            </button>
            <button
              onClick={() => setFormat("json")}
              className={`flex-1 p-3 rounded-xl border flex items-center justify-center gap-2 font-bold transition-all ${
                format === "json"
                  ? "bg-emerald-500/20 border-emerald-500 text-emerald-300"
                  : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800"
              }`}
            >
              <Code2 className="w-4 h-4" />
              <span>Clinical JSON</span>
            </button>
          </div>

          {/* Preview Box */}
          <div className="bg-[#090f1d] border border-slate-800 rounded-xl p-4 font-mono text-[11px] h-60 overflow-y-auto whitespace-pre-wrap text-slate-300">
            {getContent()}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#0a101d] border-t border-slate-800 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
          >
            Close
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-all shadow-md"
          >
            <Download className="w-4 h-4" />
            <span>Download Report</span>
          </button>
        </div>
      </div>
    </div>
  );
};
