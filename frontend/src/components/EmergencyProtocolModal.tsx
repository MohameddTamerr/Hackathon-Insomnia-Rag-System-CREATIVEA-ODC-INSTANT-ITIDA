"use client";

import React from "react";
import { AlertTriangle, X, ShieldAlert, PhoneCall, CheckCircle, Flame } from "lucide-react";

interface EmergencyProtocolModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EmergencyProtocolModal: React.FC<EmergencyProtocolModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in select-none">
      <div className="bg-[#161834] border border-red-500/40 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl shadow-red-950/40">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-red-950/80 via-[#1b1e40] to-[#161834] p-5 border-b border-red-500/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-500/20 border border-red-500/50 flex items-center justify-center text-red-400">
              <ShieldAlert className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-base font-bold text-red-200">
                Somnus Emergency Protocol
              </h2>
              <p className="text-xs text-red-400/80">
                Acute Sleep Emergencies & Clinical Red Flags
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

        {/* Modal Body */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-sm text-slate-300">
          {/* Red Flag Warning */}
          <div className="bg-red-950/40 border border-red-500/30 rounded-2xl p-4 flex gap-3 text-xs leading-relaxed text-red-200">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <strong className="block font-bold text-red-300 mb-1">
                CRITICAL CLINICAL ALERT:
              </strong>
              If a patient presents with sudden severe respiratory depression, acute paradoxical excitation, suspected complex sleep behaviors (e.g. sleep-driving, nocturnal ingestion), or acute suicidal ideation, immediate emergency triage is required.
            </div>
          </div>

          {/* Emergency Workflow Matrix */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Immediate Clinical Action Pathways:
            </h3>

            {/* Item 1 */}
            <div className="bg-[#111327] border border-[#2c2f5a] rounded-2xl p-3.5 space-y-1">
              <div className="flex items-center justify-between font-semibold text-slate-100 text-xs">
                <span className="flex items-center gap-1.5 text-amber-400">
                  <Flame className="w-3.5 h-3.5" /> 1. Suspected Hypoventilation / Severe OSA Overlap
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950/60 text-amber-300 border border-amber-800/60">URGENT</span>
              </div>
              <p className="text-xs text-slate-400">
                Avoid CNS depressants (benzodiazepines, high-dose sedatives). Order urgent diagnostic polysomnography (PSG) and initiate PAP therapy assessment.
              </p>
            </div>

            {/* Item 2 */}
            <div className="bg-[#111327] border border-[#2c2f5a] rounded-2xl p-3.5 space-y-1">
              <div className="flex items-center justify-between font-semibold text-slate-100 text-xs">
                <span className="flex items-center gap-1.5 text-violet-400">
                  <CheckCircle className="w-3.5 h-3.5" /> 2. Complex Sleep Behaviors (Z-Drugs Black Box Warning)
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-violet-950/60 text-violet-300 border border-violet-800/60">DISCONTINUE</span>
              </div>
              <p className="text-xs text-slate-400">
                Immediately discontinue zolpidem, eszopiclone, or zaleplon if parasomnias or amnesic sleep events occur. Document drug allergy/intolerance.
              </p>
            </div>

            {/* Item 3 */}
            <div className="bg-[#111327] border border-[#2c2f5a] rounded-2xl p-3.5 space-y-1">
              <div className="flex items-center justify-between font-semibold text-slate-100 text-xs">
                <span className="flex items-center gap-1.5 text-red-400">
                  <PhoneCall className="w-3.5 h-3.5" /> 3. Acute Psychiatric / Suicidal Ideation Crisis
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-950/60 text-red-300 border border-red-800/60">STAT 988</span>
              </div>
              <p className="text-xs text-slate-400">
                Initiate emergency psychiatric consultation. Connect with Crisis Line (Dial 988) or local emergency department.
              </p>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-[#111327] border-t border-[#2c2f5a] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#22264c] hover:bg-[#2c3160] text-slate-200 text-xs font-semibold transition-all"
          >
            Acknowledge & Close
          </button>
        </div>
      </div>
    </div>
  );
};
