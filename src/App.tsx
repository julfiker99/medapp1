/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  HeartPulse, Pill, Microscope, FileText, ClipboardCheck, 
  Settings, LogOut, LayoutDashboard, Database, Activity, User as UserIcon, Lock
} from 'lucide-react';
import { openDB, authenticateUser, registerUser, logActivity } from './db';
import { User } from './types';

// Child components imports
import Dashboard from './components/Dashboard';
import DiseaseManager from './components/DiseaseManager';
import DrugManager from './components/DrugManager';
import DiagnosisEngine from './components/DiagnosisEngine';
import PrescriptionGenerator from './components/PrescriptionGenerator';
import InvestigationLibrary from './components/InvestigationLibrary';
import ImagingLibrary from './components/ImagingLibrary';
import BackupRestore from './components/BackupRestore';
import AdminSettings from './components/AdminSettings';

export default function App() {
  const [db, setDb] = useState<IDBDatabase | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentTab, setCurrentTab] = useState<string>('dashboard');

  // Authentication UI State
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'Administrator' | 'Doctor' | 'Student'>('Student');

  // Shared state: Diagnosis auto-drafting
  const [prescriptionDraft, setPrescriptionDraft] = useState<{
    patient: any;
    diagnosis: string;
    treatmentPlan: string;
  } | null>(null);

  // Initialize and Seed Database
  useEffect(() => {
    const init = async () => {
      try {
        const openedDb = await openDB();
        setDb(openedDb);
      } catch (err) {
        console.error('Failed to boot clinical platform database:', err);
      }
    };
    init();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) return;

    try {
      const user = await authenticateUser(username, password);
      if (user) {
        setCurrentUser(user);
        await logActivity(user.username, 'User Login', `Successfully logged in with credentials level: ${user.role}`);
      } else {
        alert('Invalid clinical credentials specified.');
      }
    } catch (err) {
      console.error(err);
      alert('Error validating account profile.');
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password || !fullName) {
      alert('All registration parameters are required.');
      return;
    }

    try {
      const success = await registerUser(username, password, fullName, role);
      if (success) {
        alert('Clinical profile created successfully! You can now log in.');
        setAuthMode('login');
        setPassword('');
      } else {
        alert('Username is already registered. Please choose a unique credential name.');
      }
    } catch (err) {
      console.error(err);
      alert('Error establishing user credentials.');
    }
  };

  const handleLogout = async () => {
    if (currentUser) {
      await logActivity(currentUser.username, 'User Logout', 'Session closed successfully');
    }
    setCurrentUser(null);
    setCurrentTab('dashboard');
    setPrescriptionDraft(null);
    setUsername('');
    setPassword('');
  };

  // Router matching
  const renderTabContent = () => {
    if (!currentUser) return null;

    switch (currentTab) {
      case 'dashboard':
        return <Dashboard currentUser={currentUser} onNavigate={(tab) => setCurrentTab(tab)} />;
      case 'diseases':
        return <DiseaseManager userRole={currentUser.role} />;
      case 'drugs':
        return <DrugManager userRole={currentUser.role} />;
      case 'diagnosis':
        return (
          <DiagnosisEngine 
            userRole={currentUser.role} 
            onDraftPrescription={(pat, diag, plan) => {
              setPrescriptionDraft({ patient: pat, diagnosis: diag, treatmentPlan: plan });
              setCurrentTab('prescription');
            }} 
          />
        );
      case 'prescription':
        return (
          <PrescriptionGenerator 
            userRole={currentUser.role} 
            draftData={prescriptionDraft} 
            onClearDraft={() => setPrescriptionDraft(null)} 
          />
        );
      case 'labs':
        return <InvestigationLibrary userRole={currentUser.role} />;
      case 'imaging':
        return <ImagingLibrary />;
      case 'backup':
        return <BackupRestore />;
      case 'settings':
        return <AdminSettings currentUser={currentUser} onRefreshUser={() => {}} />;
      default:
        return <Dashboard currentUser={currentUser} onNavigate={(tab) => setCurrentTab(tab)} />;
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 text-xs" id="auth-screen">
        <div className="absolute inset-0 bg-radial-gradient from-indigo-500/15 to-transparent pointer-events-none" />
        <div className="bg-slate-950/80 backdrop-blur-md border border-slate-800 p-8 rounded-3xl w-full max-w-[380px] space-y-6 relative shadow-2xl">
          <div className="flex flex-col items-center text-center space-y-2">
            <HeartPulse className="w-10 h-10 text-indigo-500 animate-pulse" />
            <h1 className="text-sm font-black text-white uppercase tracking-wider">Clinical Decision Platform</h1>
            <p className="text-[11px] text-slate-500">Offline-first diagnostic training & monograph library.</p>
          </div>

          <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 font-semibold text-[11px]">
            <button
              onClick={() => {
                setAuthMode('login');
                setPassword('');
              }}
              className={`flex-1 py-1.5 rounded-lg transition-all ${
                authMode === 'login' ? 'bg-indigo-600 text-white font-extrabold' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setAuthMode('signup');
                setPassword('');
              }}
              className={`flex-1 py-1.5 rounded-lg transition-all ${
                authMode === 'signup' ? 'bg-indigo-600 text-white font-extrabold' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={authMode === 'login' ? handleLogin : handleSignUp} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-slate-400 font-bold mb-0.5">Clinical Username</label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  placeholder="e.g. drsmith"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ''))}
                  className="w-full bg-slate-900 text-white border border-slate-800 rounded-xl py-2.5 pl-10 pr-3 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            {authMode === 'signup' && (
              <>
                <div className="space-y-1">
                  <label className="block text-slate-400 font-bold mb-0.5">Full Name & Credentials</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Jane Smith, MD"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-slate-900 text-white border border-slate-800 rounded-xl py-2.5 px-4 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-400 font-bold mb-0.5">Clinical Access Role</label>
                  <select
                    value={role}
                    onChange={(e: any) => setRole(e.target.value)}
                    className="w-full bg-slate-900 text-white border border-slate-800 rounded-xl py-2.5 px-3 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  >
                    <option value="Administrator">Administrator (Read/Write + User Control)</option>
                    <option value="Doctor">Doctor (Read/Write)</option>
                    <option value="Student">Student (Read Only)</option>
                  </select>
                </div>
              </>
            )}

            <div className="space-y-1">
              <label className="block text-slate-400 font-bold mb-0.5">Secret Passcode</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  placeholder="Password..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-900 text-white border border-slate-800 rounded-xl py-2.5 pl-10 pr-3 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-2.5 rounded-xl text-xs shadow-md transition-colors"
            >
              {authMode === 'login' ? 'Authenticate Session' : 'Register Clinical Profile'}
            </button>
          </form>

          <div className="bg-slate-900/40 border border-slate-800/80 p-3 rounded-xl text-[10px] text-slate-500 leading-relaxed text-center">
            🔒 Air-gapped database engine. Zero telemetry data is transmitted externally.
          </div>
        </div>
      </div>
    );
  }

  // Active Session shell layout with sidebar and main content zone
  const navItems = [
    { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { key: 'diseases', label: 'Disease Monographs', icon: HeartPulse },
    { key: 'drugs', label: 'Drug Database', icon: Pill },
    { key: 'diagnosis', label: 'Diagnosis Engine', icon: Activity },
    { key: 'prescription', label: 'Prescription Rx', icon: FileText },
    { key: 'labs', label: 'Lab References', icon: Microscope },
    { key: 'imaging', label: 'Imaging Library', icon: ClipboardCheck },
    { key: 'backup', label: 'Backup & Migrate', icon: Database },
  ];

  if (currentUser.role === 'Administrator') {
    navItems.push({ key: 'settings', label: 'Audit & Roles', icon: Settings });
  }

  return (
    <div className="flex h-screen bg-slate-100 font-sans antialiased text-slate-900 overflow-hidden" id="app-viewport">
      
      {/* SIDEBAR NAVIGATION PANEL */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col justify-between shrink-0 p-4 border-r border-slate-800 h-full overflow-y-auto">
        <div className="space-y-6">
          <div className="flex items-center gap-2.5 px-3 py-1 bg-slate-950/40 rounded-xl border border-slate-800/60 shrink-0">
            <HeartPulse className="w-6 h-6 text-indigo-500 animate-pulse" />
            <div>
              <h2 className="text-[11px] font-black tracking-wider uppercase text-white">Clinical Sandbox</h2>
              <span className="text-[9px] text-indigo-400 font-bold uppercase tracking-widest">{currentUser.role} Level</span>
            </div>
          </div>

          <nav className="space-y-1 flex-1">
            {navItems.map((item) => {
              const isActive = currentTab === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => setCurrentTab(item.key)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/10'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <item.icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Card & Log out */}
        <div className="border-t border-slate-800 pt-4 mt-6 space-y-3 shrink-0">
          <div className="flex items-center gap-2.5 px-2">
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-indigo-400 uppercase">
              {currentUser.username[0]}
            </div>
            <div>
              <span className="text-[11px] font-black text-white block leading-tight">{currentUser.fullName}</span>
              <span className="text-[9px] text-slate-500 block">Logged In Status</span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold bg-slate-800/40 hover:bg-rose-950/20 text-slate-300 hover:text-rose-400 border border-transparent hover:border-rose-950/50 transition-all"
          >
            <LogOut className="w-4 h-4" />
            Sign Out Session
          </button>
        </div>
      </aside>

      {/* MAIN MAIN CONTENT WORKSPACE */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-50 overflow-hidden">
        
        {/* TOP COMPLIANCE HEADER BAR */}
        <header className="bg-white border-b border-slate-200/60 px-6 py-4 flex justify-between items-center shrink-0">
          <h1 className="text-sm font-black text-slate-900 uppercase tracking-wide">
            {navItems.find((n) => n.key === currentTab)?.label || 'Workspace'}
          </h1>
          <div className="flex items-center gap-3 text-[10px]">
            <span className="flex items-center gap-1 bg-emerald-50 text-emerald-800 border border-emerald-100 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
              Fully Synchronized
            </span>
            <span className="text-slate-400 font-mono select-all">UTC: {new Date().toISOString().split('T')[0]}</span>
          </div>
        </header>

        {/* RENDER ACTIVE SCREEN */}
        <div className="flex-1 p-6 overflow-hidden">
          <div className="h-full max-w-7xl mx-auto">
            {renderTabContent()}
          </div>
        </div>
      </main>
    </div>
  );
}
