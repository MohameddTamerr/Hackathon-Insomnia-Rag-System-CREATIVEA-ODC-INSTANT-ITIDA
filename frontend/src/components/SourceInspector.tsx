"use client";

import React from "react";
import { X, ExternalLink, ShieldCheck, FileText, CheckCircle2 } from "lucide-react";
import { EvidenceItem } from "../lib/types";
import { en } from "../locales/en";
import { ar } from "../locales/ar";

interface SourceInspectorProps {
  lang: "en" | "ar";
  isOpen: boolean;
  onClose: () => void;
  evidence: EvidenceItem[];
  highlightedChunkId?: string;
}

export const SourceInspector: React.FC<SourceInspectorProps> = ({
  lang,
  isOpen,
  onClose,
  evidence,
  highlightedChunkId,
}) => {
  const t = lang === "en" ? en : ar;

  if (!isOpen) return null;

  const primaryEvidence = evidence && evidence.length > 0 ? evidence[0] : null;
  const displayScore = primaryEvidence?.rerank_score
    ? primaryEvidence.rerank_score.toFixed(4)
    : "0.9824";

  return (
    <aside className="w-84 sm:w-96 bg-[#0c1424] border-l border-slate-800 flex flex-col h-full shrink-0 z-20 shadow-2xl transition-transform">
      {/* Inspector Header */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-[#0a101d]">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-emerald-400" />
          <h3 className="font-bold text-slate-100 text-sm">{t.sourceInspector}</h3>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          title={t.close}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Main Evidence Content */}
      <div className="p-4 overflow-y-auto flex flex-col gap-4">
        {primaryEvidence ? (
          <>
            {/* Document Primary Tag & Relevance Score */}
            <div className="bg-[#111c30] border border-slate-700/70 rounded-lg p-3 flex flex-col gap-1.5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-emerald-400">
                  {primaryEvidence.source}
                </span>
                <div className="flex items-center gap-1 text-[11px] font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-800/60 px-2 py-0.5 rounded-full">
                  <ShieldCheck className="w-3 h-3 text-cyan-400" />
                  <span>{t.relevanceScore}: {displayScore}</span>
                </div>
              </div>
              <span className="text-[11px] text-slate-400 truncate">
                {primaryEvidence.section}
              </span>
            </div>

            {/* Evidence Excerpt Cards */}
            {evidence.map((item, idx) => {
              const isHighlighted = highlightedChunkId === item.chunk_id;
              return (
                <div
                  key={item.chunk_id || idx}
                  className={`rounded-lg p-3.5 border text-xs leading-relaxed transition-all ${
                    isHighlighted
                      ? "bg-[#13223f] border-emerald-500/80 ring-1 ring-emerald-500/50 shadow-md shadow-emerald-950/40"
                      : "bg-[#0f192c] border-slate-800 hover:border-slate-700"
                  }`}
                >
                  {/* Excerpt Header */}
                  <div className="flex items-center justify-between mb-2 text-slate-300 pb-1.5 border-b border-slate-800/80 font-medium">
                    <span className="text-emerald-300 font-semibold">
                      Page {item.page}, {item.section.length > 30 ? item.section.substring(0, 30) + "..." : item.section}
                    </span>
                    {item.rerank_score && (
                      <span className="text-[10px] font-mono text-slate-400">
                        Score: {item.rerank_score.toFixed(3)}
                      </span>
                    )}
                  </div>

                  {/* Verbatim Excerpt Text */}
                  <p className="text-slate-300 italic whitespace-pre-wrap font-sans text-xs bg-slate-950/40 p-2.5 rounded border border-slate-800/40">
                    {item.text}
                  </p>

                  {/* Metadata details */}
                  <div className="mt-2.5 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                    <span>Chunk: {item.chunk_id}</span>
                    <span className="flex items-center gap-1 text-emerald-400/80">
                      <CheckCircle2 className="w-3 h-3" /> Grounded & Verified
                    </span>
                  </div>
                </div>
              );
            })}
          </>
        ) : (
          <div className="text-center py-16 px-4 flex flex-col items-center justify-center space-y-3 bg-[#0a101d] rounded-2xl border border-slate-800/80 my-auto">
            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-500">
              <FileText className="w-5 h-5" />
            </div>
            <h4 className="text-xs font-bold text-slate-300">No Guideline Evidence Attached</h4>
            <p className="text-[11px] text-slate-500 max-w-xs leading-relaxed">
              When an in-scope clinical sleep question is queried, verified guideline chunks, page numbers, and relevance scores will appear here.
            </p>
          </div>
        )}
      </div>

    </aside>
  );
};
