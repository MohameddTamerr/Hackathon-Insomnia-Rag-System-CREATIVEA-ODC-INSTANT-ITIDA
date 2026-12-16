"use client";

import React, { useState } from "react";
import { Moon, Clock, Star, TrendingUp, Plus, Shield, ArrowRight, FileText, CheckCircle2, X } from "lucide-react";
import { EvidenceItem } from "../lib/types";

interface SourceInspectorProps {
  lang: "en" | "ar";
  isOpen?: boolean;
  onClose?: () => void;
  evidence: EvidenceItem[];
  highlightedChunkId?: string;
  onOpenSleepModal?: () => void;
  onOpenAboutModal?: () => void;
  theme?: "dark" | "light";
}

export const SourceInspector: React.FC<SourceInspectorProps> = ({
  lang,
  isOpen = true,
  onClose,
  evidence,
  highlightedChunkId,
  onOpenSleepModal,
  onOpenAboutModal,
}) => {
  const [activeTab, setActiveTab] = useState<"widgets" | "evidence">(
    evidence && evidence.length > 0 ? "evidence" : "widgets"
  );

  const hasEvidence = evidence && evidence.length > 0;

  return (
    <>
      {isOpen && onClose && <div className="ds-scrim" onClick={onClose} style={{ display: "none" }} />}

      <aside className={`ds-inspector ${isOpen ? "is-open" : ""}`}>
        <div className="ds-insp-head">
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <Shield size={12} />
            {lang === "en" ? "Clinical evidence" : "الأدلة السريرية"}
          </span>
          {onClose && (
            <button className="ds-icon-btn" onClick={onClose} style={{ display: "none" }}>
              <X size={12} />
            </button>
          )}
        </div>

        {hasEvidence && (
          <div className="ds-tabs">
            <button className={`ds-tab ${activeTab === "widgets" ? "is-active" : ""}`} onClick={() => setActiveTab("widgets")}>
              {lang === "en" ? "Overview" : "نظرة عامة"}
            </button>
            <button className={`ds-tab ${activeTab === "evidence" ? "is-active" : ""}`} onClick={() => setActiveTab("evidence")}>
              {lang === "en" ? `Evidence ${evidence.length}` : `الأدلة ${evidence.length}`}
            </button>
          </div>
        )}

        {activeTab === "evidence" && hasEvidence ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {evidence.map((item, idx) => (
              <div key={idx} className={`ds-ev ${item.chunk_id === highlightedChunkId ? "is-active" : ""}`}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                  <span className="ds-source-idx">{String(idx + 1).padStart(2, "0")}</span>
                  <span className="ds-ev-src">{item.source}</span>
                </div>
                {item.section && <div className="ds-ev-sec">{item.section}</div>}
                <p className="ds-ev-quote">“{item.text}”</p>
                <div className="ds-ev-foot">
                  <span>{item.chunk_id || `chunk-${idx + 1}`}</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <span>p.&nbsp;{String(item.page).padStart(2, "0")}</span>
                    <span className="ds-grounded">
                      <CheckCircle2 size={10} />
                      {lang === "en" ? "Grounded" : "موثق"}
                    </span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div className="ds-panel">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span className="ds-panel-title" style={{ margin: 0 }}>
                  {lang === "en" ? "Sleep score" : "مؤشر النوم"}
                </span>
                <span className="ds-ev-sec" style={{ color: "var(--accent)" }}>
                  {lang === "en" ? "Good" : "جيد"}
                </span>
              </div>
              <div className="ds-score-row">
                <span className="ds-score">72</span>
                <span className="ds-score-unit">{lang === "en" ? "/ 100" : "من 100"}</span>
              </div>
              <div className="ds-metric">
                <span>
                  <Clock size={11} /> {lang === "en" ? "Duration" : "المدة"}
                </span>
                <span>6h 45m</span>
              </div>
              <div className="ds-metric">
                <span>
                  <Star size={11} /> {lang === "en" ? "Deep sleep" : "نوم عميق"}
                </span>
                <span>1h 20m</span>
              </div>
              <div className="ds-metric">
                <span>
                  <TrendingUp size={11} /> {lang === "en" ? "Efficiency" : "الكفاءة"}
                </span>
                <span>84%</span>
              </div>
              <button
                className="ds-link"
                style={{ marginTop: 10 }}
                onClick={onOpenSleepModal}
              >
                <Plus size={11} />
                <span>{lang === "en" ? "Add log entry" : "إضافة سجل"}</span>
              </button>
            </div>

            <div className="ds-panel">
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                <Moon size={12} style={{ color: "var(--accent)" }} />
                <span className="ds-panel-title" style={{ margin: 0 }}>
                  {lang === "en" ? "About Somnus" : "عن سومنوس"}
                </span>
              </div>
              <p>
                {lang === "en"
                  ? "Somnus answers from clinical practice guidelines and shows the exact passage behind every claim."
                  : "يجيب سومنوس من المبادئ التوجيهية السريرية ويعرض المقطع الذي تستند إليه كل جملة."}
              </p>
              <button className="ds-link" onClick={onOpenAboutModal}>
                <span>{lang === "en" ? "Learn more" : "اعرف المزيد"}</span>
                <ArrowRight size={11} />
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};
