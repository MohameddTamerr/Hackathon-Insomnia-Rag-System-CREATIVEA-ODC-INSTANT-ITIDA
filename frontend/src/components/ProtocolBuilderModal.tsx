"use client";

import React, { useState } from "react";
import { X, Network, CheckCircle2, AlertCircle, ArrowRight, ShieldCheck, FileCheck, Layers } from "lucide-react";

interface ProtocolBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProtocolBuilderModal: React.FC<ProtocolBuilderModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [selectedPhase, setSelectedPhase] = useState<"cbti" | "pharma_onset" | "pharma_maintenance" | "older_adults">("cbti");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in select-none">
      <div className="bg-[#161834] border border-[#2c2f5a] rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="bg-[#1b1e40] p-5 border-b border-[#2c2f5a] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-violet-600/20 border border-violet-500/40 flex items-center justify-center text-violet-400">
              <Network className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">
                Somnus Clinical Protocol Builder
              </h2>
              <p className="text-xs text-slate-400">
                Evidence-grounded Clinical Decision Tree & Treatment Algorithms (AASM & VA/DoD 2025)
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

        {/* Phase Tabs */}
        <div className="flex border-b border-[#2c2f5a] bg-[#111327] p-2 gap-2 overflow-x-auto">
          <button
            onClick={() => setSelectedPhase("cbti")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              selectedPhase === "cbti"
                ? "bg-violet-600 text-white shadow-md shadow-violet-600/30"
                : "text-slate-400 hover:text-slate-200 hover:bg-[#1e2042]"
            }`}
          >
            1. CBT-I First-Line Core
          </button>
          <button
            onClick={() => setSelectedPhase("pharma_onset")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              selectedPhase === "pharma_onset"
                ? "bg-violet-600 text-white shadow-md shadow-violet-600/30"
                : "text-slate-400 hover:text-slate-200 hover:bg-[#1e2042]"
            }`}
          >
            2. Sleep Onset Pharmacotherapy
          </button>
          <button
            onClick={() => setSelectedPhase("pharma_maintenance")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              selectedPhase === "pharma_maintenance"
                ? "bg-violet-600 text-white shadow-md shadow-violet-600/30"
                : "text-slate-400 hover:text-slate-200 hover:bg-[#1e2042]"
            }`}
          >
            3. Sleep Maintenance Pathway
          </button>
          <button
            onClick={() => setSelectedPhase("older_adults")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              selectedPhase === "older_adults"
                ? "bg-violet-600 text-white shadow-md shadow-violet-600/30"
                : "text-slate-400 hover:text-slate-200 hover:bg-[#1e2042]"
            }`}
          >
            4. Geriatric / High-Risk Guardrails
          </button>
        </div>

        {/* Phase Details Content */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs text-slate-300 flex-1">
          {selectedPhase === "cbti" && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-violet-950/40 border border-violet-500/40">
                <h4 className="text-sm font-bold text-violet-300 mb-1 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Strong Guideline Recommendation (Grade: A)
                </h4>
                <p className="text-slate-300 leading-relaxed">
                  All adult patients presenting with chronic insomnia disorder should receive multicomponent CBT-I as primary first-line intervention prior to or concurrent with pharmacotherapy.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="bg-[#1e2042] border border-[#2e3260] p-3.5 rounded-2xl space-y-1.5">
                  <span className="font-bold text-slate-100 block">Stimulus Control</span>
                  <ul className="list-disc list-inside text-slate-400 space-y-1">
                    <li>Go to bed only when sleepy.</li>
                    <li>Leave bed if awake after 20 minutes.</li>
                    <li>Use bed strictly for sleep and intimacy.</li>
                  </ul>
                </div>
                <div className="bg-[#1e2042] border border-[#2e3260] p-3.5 rounded-2xl space-y-1.5">
                  <span className="font-bold text-slate-100 block">Sleep Restriction</span>
                  <ul className="list-disc list-inside text-slate-400 space-y-1">
                    <li>Match Time in Bed (TIB) to average Total Sleep Time.</li>
                    <li>Maintain min 5.0h window.</li>
                    <li>Adjust window weekly based on SE% (&gt;85% expand 15 min).</li>
                  </ul>
                </div>
                <div className="bg-[#1e2042] border border-[#2e3260] p-3.5 rounded-2xl space-y-1.5">
                  <span className="font-bold text-slate-100 block">Cognitive Therapy</span>
                  <ul className="list-disc list-inside text-slate-400 space-y-1">
                    <li>Reframe catastrophic beliefs regarding sleep loss.</li>
                    <li>Schedule designated worry time.</li>
                    <li>Reduce hyperarousal mechanisms.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {selectedPhase === "pharma_onset" && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-violet-950/40 border border-violet-500/40">
                <h4 className="text-sm font-bold text-violet-300 mb-1">
                  Pharmacotherapy for Sleep Onset Difficulties (SOL &ge; 30 min)
                </h4>
                <p className="text-slate-300 leading-relaxed">
                  When CBT-I alone is insufficient or unavailable, select short-acting agents tailored to onset latency.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-[#1e2042] border border-[#2e3260] p-3.5 rounded-2xl">
                  <span className="font-bold text-violet-400 block text-xs">Ramelteon (8 mg)</span>
                  <p className="text-slate-400 mt-1">Selective MT1/MT2 melatonin agonist. Preferred in substance use disorder history, zero abuse liability.</p>
                </div>
                <div className="bg-[#1e2042] border border-[#2e3260] p-3.5 rounded-2xl">
                  <span className="font-bold text-violet-400 block text-xs">Zaleplon (5-10 mg) / Zolpidem (5-10 mg)</span>
                  <p className="text-slate-400 mt-1">Rapid onset non-BzRA. Shortest half-life (1h for zaleplon). Avoid long-term continuous use.</p>
                </div>
              </div>
            </div>
          )}

          {selectedPhase === "pharma_maintenance" && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-purple-950/40 border border-purple-500/40">
                <h4 className="text-sm font-bold text-purple-300 mb-1">
                  Pharmacotherapy for Sleep Maintenance Difficulties (WASO &ge; 30 min)
                </h4>
                <p className="text-slate-300 leading-relaxed">
                  Target intermediate half-life agents that reduce nocturnal awakenings without morning sedation.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-[#1e2042] border border-[#2e3260] p-3.5 rounded-2xl">
                  <span className="font-bold text-violet-400 block text-xs">Low-Dose Doxepin (3-6 mg)</span>
                  <p className="text-slate-400 mt-1">Highly selective H1 antagonist. Recommended by AASM and suggested by VA/DoD 2025.</p>
                </div>
                <div className="bg-[#1e2042] border border-[#2e3260] p-3.5 rounded-2xl">
                  <span className="font-bold text-violet-400 block text-xs">Dual Orexin Receptor Antagonists (DORAs)</span>
                  <p className="text-slate-400 mt-1">Suvorexant, Lemborexant, Daridorexant. Preserves physiological sleep architecture.</p>
                </div>
              </div>
            </div>
          )}

          {selectedPhase === "older_adults" && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-red-950/40 border border-red-500/40">
                <h4 className="text-sm font-bold text-red-300 mb-1 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400" /> Geriatric Prescribing Safety Rules (&ge;65 years)
                </h4>
                <p className="text-slate-300 leading-relaxed">
                  Older adults experience altered drug clearance, increased risk of falls, delirium, and hip fractures.
                </p>
              </div>

              <div className="space-y-2">
                <div className="bg-[#1e2042] border border-red-500/30 p-3 rounded-xl flex items-center justify-between text-xs">
                  <span className="font-bold text-red-300">AVOID Benzodiazepines & High-Dose Z-Drugs (Beers Criteria)</span>
                  <span className="px-2 py-0.5 rounded bg-red-950 border border-red-800 text-red-400 font-mono">STRONG AGAINST</span>
                </div>
                <div className="bg-[#1e2042] border border-amber-500/30 p-3 rounded-xl flex items-center justify-between text-xs">
                  <span className="font-bold text-amber-300">AVOID Diphenhydramine & OTC Antihistamines</span>
                  <span className="px-2 py-0.5 rounded bg-amber-950 border border-amber-800 text-amber-400 font-mono">STRONG AGAINST</span>
                </div>
                <div className="bg-[#1e2042] border border-violet-500/30 p-3 rounded-xl flex items-center justify-between text-xs">
                  <span className="font-bold text-violet-300">PREFERRED: Low-Dose Doxepin (3 mg) or Ramelteon (8 mg)</span>
                  <span className="px-2 py-0.5 rounded bg-violet-950 border border-violet-800 text-violet-400 font-mono">SUGGESTED</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#111327] border-t border-[#2c2f5a] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs transition-all shadow-md shadow-violet-600/30"
          >
            Apply Protocol Guidelines
          </button>
        </div>
      </div>
    </div>
  );
};
