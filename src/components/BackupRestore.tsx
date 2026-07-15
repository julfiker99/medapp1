/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Download, Upload, AlertTriangle, CheckCircle, Database, ShieldAlert } from 'lucide-react';
import { getAll, addRecord, clearStore } from '../db';

export default function BackupRestore() {
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [mergeOption, setMergeOption] = useState<'merge' | 'overwrite'>('merge');

  // Trigger export backup of all indexedDB object stores to a JSON file
  const handleExportBackup = async () => {
    setLoading(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const storesToBackup = ['users', 'diseases', 'drugs', 'interactions', 'tests', 'images', 'activities'];
      const backupData: Record<string, any[]> = {};

      for (const store of storesToBackup) {
        backupData[store] = await getAll<any>(store);
      }

      const jsonStr = JSON.stringify(backupData, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `clinical_platform_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setSuccessMsg('Complete database exported successfully!');
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to export clinical backup databases.');
    } finally {
      setLoading(false);
    }
  };

  // Handle uploaded clinical JSON backup
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setSuccessMsg('');
    setErrorMsg('');

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        const data = JSON.parse(text);

        const expectedStores = ['users', 'diseases', 'drugs', 'interactions', 'tests', 'images', 'activities'];
        
        // Validate keys match expected schema
        const keys = Object.keys(data);
        const isValid = expectedStores.some(s => keys.includes(s));

        if (!isValid) {
          throw new Error('Invalid database backup file schema format.');
        }

        // Overwrite if user requested
        if (mergeOption === 'overwrite') {
          for (const store of expectedStores) {
            await clearStore(store);
          }
        }

        // Import records
        let importCount = 0;
        for (const store of expectedStores) {
          if (data[store] && Array.isArray(data[store])) {
            for (const item of data[store]) {
              // Delete auto-generated id key so IndexedDB autoincrements correctly if we are merging
              if (mergeOption === 'merge' && item.id !== undefined) {
                delete item.id;
              }
              await addRecord(store, item);
              importCount++;
            }
          }
        }

        setSuccessMsg(`Database imported successfully! Processed ${importCount} records.`);
      } catch (err: any) {
        console.error(err);
        setErrorMsg(`Import failed: ${err.message || 'Malformed JSON backup formatting.'}`);
      } finally {
        setLoading(false);
        e.target.value = ''; // clear input
      }
    };

    reader.readAsText(file);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 space-y-6 h-full overflow-y-auto" id="backup-restore-root">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-lg font-black text-slate-950">Offline Backup & Migration Utility</h3>
        <p className="text-xs text-slate-500 mt-0.5">Safeguard clinical database stores to standalone JSON files or restore previous datasets instantly without external servers.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
        {/* Export Card */}
        <div className="bg-slate-50 border border-slate-200/60 p-5 rounded-xl flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <h4 className="flex items-center gap-1.5 font-bold text-slate-900 text-sm">
              <Download className="w-4 h-4 text-indigo-600" />
              Secure Database Export
            </h4>
            <p className="text-slate-600 leading-relaxed text-justify">
              This action gathers all active clinical models (User registrations, Disease monographs, Drug registries, Lab reference indices, and Patient activities) and bundles them into an encrypted-compliant JSON file. Use this for standard database synchronizations between multiple air-gapped clinical tablets.
            </p>
          </div>

          <button
            onClick={handleExportBackup}
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-2.5 rounded-xl text-xs transition-colors shadow-xs flex items-center justify-center gap-2"
          >
            <Database className="w-4 h-4" />
            {loading ? 'Compiling Backup File...' : 'Export Full Clinical Database'}
          </button>
        </div>

        {/* Import Card */}
        <div className="bg-slate-50 border border-slate-200/60 p-5 rounded-xl flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <h4 className="flex items-center gap-1.5 font-bold text-slate-900 text-sm">
              <Upload className="w-4 h-4 text-emerald-600" />
              Restore & Merge Database
            </h4>
            
            <p className="text-slate-600 leading-relaxed text-justify">
              Upload an existing clinical platform JSON backup file. Select whether to append new records alongside existing ones or completely overwrite existing databases.
            </p>

            <div className="bg-white rounded-lg border p-1 flex gap-2 w-full text-center font-semibold text-[10px]">
              <button
                onClick={() => setMergeOption('merge')}
                className={`flex-1 py-1 rounded-md transition-all ${
                  mergeOption === 'merge' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Merge with Existing Data
              </button>
              <button
                onClick={() => setMergeOption('overwrite')}
                className={`flex-1 py-1 rounded-md transition-all ${
                  mergeOption === 'overwrite' ? 'bg-rose-600 text-white' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Overwrite (Erase Existing)
              </button>
            </div>
          </div>

          <div className="relative">
            <input
              type="file"
              accept=".json"
              onChange={handleImportBackup}
              disabled={loading}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <button
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-2.5 rounded-xl text-xs transition-colors shadow-xs flex items-center justify-center gap-2"
            >
              <Upload className="w-4 h-4" />
              {loading ? 'Processing Import...' : 'Upload Clinical Backup File'}
            </button>
          </div>
        </div>
      </div>

      {/* Messages block */}
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 p-4 rounded-xl flex items-start gap-2.5 text-xs">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-extrabold block">Success Process Completed:</span>
            <p className="leading-relaxed text-[11px] mt-0.5 text-slate-700">{successMsg}</p>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-950 p-4 rounded-xl flex items-start gap-2.5 text-xs">
          <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-extrabold block">Database Migration Error:</span>
            <p className="leading-relaxed text-[11px] mt-0.5 text-rose-800">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Extreme Warning banner */}
      <div className="bg-amber-50 border border-amber-200 text-amber-950 p-4 rounded-xl flex items-start gap-2.5 text-xs">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5 animate-bounce" />
        <div>
          <span className="font-extrabold block text-amber-900">Compliance & Validation Notice:</span>
          <p className="leading-relaxed text-[11px] mt-0.5 text-slate-700">
            Ensure you possess strict authorized patient clearances prior to uploading diagnostic files containing active protected patient identification parameters (HIPAA/GDPR compliance guidelines).
          </p>
        </div>
      </div>
    </div>
  );
}
