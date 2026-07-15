/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { ShieldCheck, HeartPulse, Pill, Activity, Terminal, ClipboardCheck, Microscope, BookOpen, AlertCircle } from 'lucide-react';
import { getAll } from '../db';
import { User, ActivityLog, Disease, Drug, InvestigationTest, ClinicalImage } from '../types';

interface DashboardProps {
  currentUser: User;
  onNavigate: (tab: string) => void;
}

export default function Dashboard({ currentUser, onNavigate }: DashboardProps) {
  const [stats, setStats] = useState({
    diseases: 0,
    drugs: 0,
    tests: 0,
    images: 0,
    logs: 0
  });
  const [recentLogs, setRecentLogs] = useState<ActivityLog[]>([]);
  const [activeTipIdx, setActiveTipIdx] = useState(0);

  const clinicalTips = [
    {
      title: 'Pediatric Antibiotic Dosing Safety',
      text: 'Always calculate liquid suspensions based on mg/kg weight parameters, not standard age approximations, to safeguard pediatric liver clearance ratios.'
    },
    {
      title: 'Renal Function adjustments (eGFR)',
      text: 'For fluoroquinolones (e.g., Levofloxacin), check eGFR. If eGFR falls below 50 mL/min, reduce dosing frequency to avoid central nervous system toxicities.'
    },
    {
      title: 'Atypical Acute Coronary Syndrome (ACS)',
      text: 'Elderly patients, females, and diabetic patients may present without standard pleuritic chest pain. Watch out for isolated unexplained dyspnea, fatigue, or diaphoresis.'
    },
    {
      title: 'Offline Clinical Validation Principle',
      text: 'Offline reference modules act as high-accuracy clinical simulators. All interactive outputs must match official local health ministry hospital protocols.'
    }
  ];

  useEffect(() => {
    loadStats();
    const interval = setInterval(() => {
      setActiveTipIdx((prev) => (prev + 1) % clinicalTips.length);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  const loadStats = async () => {
    try {
      const dis = await getAll<Disease>('diseases');
      const dr = await getAll<Drug>('drugs');
      const t = await getAll<InvestigationTest>('tests');
      const img = await getAll<ClinicalImage>('images');
      const logsList = await getAll<ActivityLog>('activities');

      setStats({
        diseases: dis.length,
        drugs: dr.length,
        tests: t.length,
        images: img.length,
        logs: logsList.length
      });

      // Show latest 4 activities
      logsList.sort((a, b) => b.timestamp - a.timestamp);
      setRecentLogs(logsList.slice(0, 4));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 h-full overflow-y-auto pb-6" id="dashboard-root">
      {/* Welcome banner and clinician card */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shrink-0">
        <div className="absolute inset-0 bg-radial-gradient from-indigo-500/10 to-transparent pointer-events-none" />
        <div className="space-y-1 relative z-10">
          <span className="text-[10px] text-indigo-400 font-extrabold uppercase tracking-widest bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-500/20">Active Offline Environment</span>
          <h2 className="text-xl md:text-2xl font-black tracking-tight mt-2 text-slate-150">Welcome, {currentUser.fullName}</h2>
          <p className="text-xs text-slate-400">Clinical Role Credentials: <span className="font-bold text-slate-200">{currentUser.role}</span>. Secure local sandbox session active.</p>
        </div>

        <button
          onClick={() => onNavigate('diagnosis')}
          className="bg-white hover:bg-slate-50 text-slate-950 font-black px-4 py-2 rounded-xl text-xs shadow-xs transition-colors shrink-0 z-10 flex items-center gap-1.5"
        >
          <Activity className="w-4 h-4 text-indigo-600 animate-pulse" />
          Start New Diagnosis Assessment
        </button>
      </div>

      {/* Grid counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Diseases Cataloged', count: stats.diseases, icon: HeartPulse, tab: 'diseases', color: 'text-rose-600 bg-rose-50' },
          { label: 'Drug Monographs', count: stats.drugs, icon: Pill, tab: 'drugs', color: 'text-indigo-600 bg-indigo-50' },
          { label: 'Lab References', count: stats.tests, icon: Microscope, tab: 'labs', color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Imaging References', count: stats.images, icon: ClipboardCheck, tab: 'imaging', color: 'text-amber-600 bg-amber-50' }
        ].map((item, idx) => (
          <div
            key={idx}
            onClick={() => onNavigate(item.tab)}
            className="bg-white border border-slate-200/60 p-5 rounded-2xl hover:border-slate-300 shadow-xs hover:shadow-sm cursor-pointer transition-all flex items-center justify-between"
          >
            <div className="space-y-1">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">{item.label}</span>
              <span className="text-2xl font-black text-slate-900">{item.count}</span>
            </div>
            <div className={`p-3 rounded-xl ${item.color}`}>
              <item.icon className="w-5 h-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Dynamic educational guidelines and recent activity logs grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        {/* Clinician Educational carousel banner */}
        <div className="md:col-span-7 bg-indigo-600/5 border border-indigo-100 p-6 rounded-2xl flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <span className="text-[10px] text-indigo-700 font-extrabold uppercase tracking-wider flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" />
              Dynamic Clinical Practice Note
            </span>
            <h3 className="text-base font-black text-slate-950 mt-1">{clinicalTips[activeTipIdx].title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed text-justify">{clinicalTips[activeTipIdx].text}</p>
          </div>

          <div className="flex gap-1">
            {clinicalTips.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveTipIdx(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  activeTipIdx === idx ? 'bg-indigo-600 w-6' : 'bg-indigo-200 w-1.5'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Live environment logger stream preview */}
        <div className="md:col-span-5 bg-slate-950 text-slate-200 p-5 rounded-2xl border border-slate-900 flex flex-col justify-between space-y-3">
          <div className="space-y-2">
            <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-900 pb-1.5">
              <Terminal className="w-4 h-4 text-indigo-400" />
              Session Telemetry Stream
            </h4>
            
            <div className="space-y-2 overflow-y-auto max-h-[120px] pr-1">
              {recentLogs.length === 0 ? (
                <p className="text-[10px] font-mono text-slate-500 italic">No clinical actions recorded in active session state.</p>
              ) : (
                recentLogs.map((log) => (
                  <div key={log.id} className="text-[10px] font-mono leading-normal border-b border-slate-900/40 pb-1">
                    <span className="text-indigo-400 font-bold">[{new Date(log.timestamp).toLocaleTimeString()}]</span> <span className="text-slate-400">({log.actionType})</span> <span className="text-slate-200 font-medium">{log.details}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <button
            onClick={() => onNavigate('settings')}
            className="w-full bg-slate-900 hover:bg-black text-[10px] font-mono text-slate-300 hover:text-white py-1.5 rounded border border-slate-800 transition-colors block text-center uppercase"
          >
            Access Full Telemetry Terminal
          </button>
        </div>
      </div>
    </div>
  );
}
