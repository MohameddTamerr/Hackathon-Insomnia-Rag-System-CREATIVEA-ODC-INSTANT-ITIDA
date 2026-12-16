"use client";

import React, { useState, useEffect } from "react";
import { X, Plus, Calendar, Moon, Clock, BarChart3, HeartPulse, Sparkles, Check, Activity } from "lucide-react";
import { PatientSleepLog } from "../lib/types";
import { getStoredSleepLogs, saveStoredSleepLog } from "../lib/supabaseClient";

interface PatientFilesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSmartWatch?: () => void;
}

export const PatientFilesModal: React.FC<PatientFilesModalProps> = ({
  isOpen,
  onClose,
  onOpenSmartWatch,
}) => {
  const [logs, setLogs] = useState<PatientSleepLog[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [patientId, setPatientId] = useState("PT-1042 (Eleanor Vance, 68yo)");
  const [logDate, setLogDate] = useState(new Date().toISOString().split("T")[0]);
  const [tst, setTst] = useState(330);
  const [tib, setTib] = useState(480);
  const [latency, setLatency] = useState(45);
  const [awakenings, setAwakenings] = useState(2);
  const [isi, setIsi] = useState(19);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (isOpen) {
      getStoredSleepLogs().then(setLogs);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const calculatedEfficiency = tib > 0 ? ((tst / tib) * 100).toFixed(1) : "0.0";

  const handleAddLog = async (e: React.FormEvent) => {
    e.preventDefault();
    const newLog: PatientSleepLog = {
      id: `log-${Date.now()}`,
      patient_id: patientId,
      log_date: logDate,
      total_sleep_hours: Number((tst / 60).toFixed(1)),
      time_in_bed_hours: Number((tib / 60).toFixed(1)),
      total_sleep_time_minutes: Number(tst),
      time_in_bed_minutes: Number(tib),
      sleep_efficiency: Number(calculatedEfficiency),
      sleep_latency_min: Number(latency),
      sleep_latency_minutes: Number(latency),
      waso_min: 30,
      awakenings_count: Number(awakenings),
      insomnia_type: "maintenance",
      chronicity: "chronic",
      estimated_isi: Number(isi),
      isi_score: Number(isi),
      cbt_adherence_score: 85,
      notes: notes.trim() || "Patient sleep diary record.",
    };

    await saveStoredSleepLog(newLog);
    const updated = await getStoredSleepLogs();
    setLogs(updated);
    setShowAddForm(false);
    setNotes("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in select-none">
      <div className="bg-[#161834] border border-[#2c2f5a] rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="bg-[#1b1e40] p-5 border-b border-[#2c2f5a] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-violet-600/20 border border-violet-500/40 flex items-center justify-center text-violet-400">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">
                Sleep Tracker & Diary
              </h2>
              <p className="text-xs text-slate-400">
                Sleep metrics, Sleep Efficiency (SE%), and ISI score trajectory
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

        {/* Patient Summary Card */}
        <div className="p-5 border-b border-[#2c2f5a] bg-[#1a1d3d] flex items-center justify-between flex-wrap gap-4">
          <div>
            <span className="text-xs text-slate-400 uppercase tracking-wider font-bold">Active Patient:</span>
            <h3 className="text-sm font-bold text-violet-300">PT-1042 — Eleanor Vance (Age 68, Female)</h3>
            <p className="text-xs text-slate-400">Diagnosis: Chronic Sleep Maintenance Insomnia | CBT-I Candidate</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-[#111327] border border-[#2c2f5a] px-3.5 py-1.5 rounded-xl text-center">
              <span className="text-[10px] text-slate-400 block">Avg Efficiency</span>
              <span className="text-sm font-mono font-bold text-violet-400">71.3%</span>
            </div>
            <div className="bg-[#111327] border border-[#2c2f5a] px-3.5 py-1.5 rounded-xl text-center">
              <span className="text-[10px] text-slate-400 block">Latest ISI</span>
              <span className="text-sm font-mono font-bold text-amber-400">20 (Mod. Severe)</span>
            </div>
            {onOpenSmartWatch && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSmartWatch();
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/50 text-cyan-300 font-bold text-xs transition-all shadow-md"
                title="Sync Live Wearable / Smart Watch Sensors"
              >
                <span>⌚</span>
                <span>Sync Smart Watch</span>
              </button>
            )}
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs transition-all shadow-md shadow-violet-600/30"
            >
              <Plus className="w-4 h-4" />
              <span>Add Log Entry</span>
            </button>
          </div>
        </div>

        {/* Add Entry Form */}
        {showAddForm && (
          <form onSubmit={handleAddLog} className="p-5 bg-[#121429] border-b border-[#2c2f5a] space-y-4 text-xs">
            <h4 className="font-bold text-slate-200 text-sm">New Sleep Diary Record</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-slate-400 block mb-1">Date</label>
                <input
                  type="date"
                  value={logDate}
                  onChange={(e) => setLogDate(e.target.value)}
                  className="w-full bg-[#1e2042] border border-[#2e3260] rounded-xl p-2 text-slate-100"
                  required
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Total Sleep (min)</label>
                <input
                  type="number"
                  value={tst}
                  onChange={(e) => setTst(Number(e.target.value))}
                  className="w-full bg-[#1e2042] border border-[#2e3260] rounded-xl p-2 text-slate-100"
                  required
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Time in Bed (min)</label>
                <input
                  type="number"
                  value={tib}
                  onChange={(e) => setTib(Number(e.target.value))}
                  className="w-full bg-[#1e2042] border border-[#2e3260] rounded-xl p-2 text-slate-100"
                  required
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Efficiency (SE%)</label>
                <div className="w-full bg-[#1e2042] border border-violet-500/40 rounded-xl p-2 text-violet-300 font-mono font-bold">
                  {calculatedEfficiency}%
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-slate-400 block mb-1">Sleep Latency (min)</label>
                <input
                  type="number"
                  value={latency}
                  onChange={(e) => setLatency(Number(e.target.value))}
                  className="w-full bg-[#1e2042] border border-[#2e3260] rounded-xl p-2 text-slate-100"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Awakenings (count)</label>
                <input
                  type="number"
                  value={awakenings}
                  onChange={(e) => setAwakenings(Number(e.target.value))}
                  className="w-full bg-[#1e2042] border border-[#2e3260] rounded-xl p-2 text-slate-100"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">ISI Score (0-28)</label>
                <input
                  type="number"
                  min="0"
                  max="28"
                  value={isi}
                  onChange={(e) => setIsi(Number(e.target.value))}
                  className="w-full bg-[#1e2042] border border-[#2e3260] rounded-xl p-2 text-slate-100"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-400 block mb-1">Clinical Notes</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Practiced stimulus control, restricted bedroom screen time."
                className="w-full bg-[#1e2042] border border-[#2e3260] rounded-xl p-2 text-slate-100"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-1.5 rounded-xl bg-[#22264c] text-slate-300 hover:bg-[#2c3160]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-violet-600 text-white font-bold hover:bg-violet-500"
              >
                Save Log Entry
              </button>
            </div>
          </form>
        )}

        {/* Logs Table */}
        <div className="p-5 overflow-y-auto flex-1">
          <div style={{ overflowX: "auto", maxWidth: "100%", minWidth: 0, width: "100%" }}><table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#2c2f5a] text-slate-400 font-semibold uppercase tracking-wider">
                <th className="pb-3 px-2">Date</th>
                <th className="pb-3 px-2">Total Sleep (TST)</th>
                <th className="pb-3 px-2">Time in Bed (TIB)</th>
                <th className="pb-3 px-2">Efficiency (SE%)</th>
                <th className="pb-3 px-2">Latency</th>
                <th className="pb-3 px-2">Awakenings</th>
                <th className="pb-3 px-2">ISI Score</th>
                <th className="pb-3 px-2">Clinical Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2c2f5a]/60">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-[#1f2246]/50 text-slate-300 transition-colors">
                  <td className="py-3 px-2 font-mono text-violet-400">{log.log_date}</td>
                  <td className="py-3 px-2">{Math.floor((log.total_sleep_time_minutes || (log.total_sleep_hours ? log.total_sleep_hours * 60 : 0)) / 60)}h {(log.total_sleep_time_minutes || 0) % 60}m</td>
                  <td className="py-3 px-2">{Math.floor((log.time_in_bed_minutes || (log.time_in_bed_hours ? log.time_in_bed_hours * 60 : 0)) / 60)}h {(log.time_in_bed_minutes || 0) % 60}m</td>
                  <td className="py-3 px-2 font-mono">
                    <span className={`px-2 py-0.5 rounded-full ${
                      log.sleep_efficiency >= 85 ? "bg-violet-950 text-violet-300 border border-violet-800" :
                      log.sleep_efficiency >= 75 ? "bg-indigo-950 text-indigo-300 border border-indigo-800" :
                      "bg-amber-950 text-amber-300 border border-amber-800"
                    }`}>
                      {log.sleep_efficiency}%
                    </span>
                  </td>
                  <td className="py-3 px-2">{log.sleep_latency_minutes} min</td>
                  <td className="py-3 px-2">{log.awakenings_count}x</td>
                  <td className="py-3 px-2 font-bold text-amber-400">{log.isi_score || 18}</td>
                  <td className="py-3 px-2 text-slate-400 italic max-w-xs truncate">{log.notes || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        </div>
      </div>
    </div>
  );
};
