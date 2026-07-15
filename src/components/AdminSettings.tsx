/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Shield, Users, Terminal, RefreshCw, Trash2, Check, UserCheck, AlertTriangle } from 'lucide-react';
import { getAll, updateRecord, deleteRecord, clearStore, logActivity } from '../db';
import { User, ActivityLog } from '../types';

interface AdminSettingsProps {
  currentUser: User;
  onRefreshUser: () => void;
}

export default function AdminSettings({ currentUser, onRefreshUser }: AdminSettingsProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    const list = await getAll<User>('users');
    setUsers(list);

    const logList = await getAll<ActivityLog>('activities');
    // Sort logs descending (latest first)
    logList.sort((a, b) => b.timestamp - a.timestamp);
    setLogs(logList);
  };

  const handleChangeRole = async (userId: number, newRole: 'Administrator' | 'Doctor' | 'Student') => {
    // Prevent changing own role and getting locked out of Admin
    if (userId === currentUser.id) {
      alert('You cannot modify your own administrative role credentials.');
      return;
    }

    const u = users.find((x) => x.id === userId);
    if (!u) return;

    const updatedUser = { ...u, role: newRole };
    try {
      await updateRecord('users', updatedUser);
      await logActivity(
        currentUser.username,
        'Role Update',
        `Promoted user ${u.username} to role level ${newRole}`
      );
      await loadAdminData();
      alert(`User role successfully changed to ${newRole}`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteUser = async (userId: number, targetUsername: string) => {
    if (userId === currentUser.id) {
      alert('You cannot delete your own administrative account.');
      return;
    }

    if (!confirm(`Are you absolutely sure you want to delete user ${targetUsername}?`)) return;

    try {
      await deleteRecord('users', userId);
      await logActivity(
        currentUser.username,
        'User Deletion',
        `Permanently erased account profile for user ${targetUsername}`
      );
      await loadAdminData();
      alert('User account permanently deleted.');
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearAuditLogs = async () => {
    if (!confirm('Are you sure you want to clear all system audit activity logs?')) return;
    try {
      await clearStore('activities');
      await logActivity(currentUser.username, 'Logs Purged', 'System audit logs cleared by administrator.');
      await loadAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden" id="admin-settings-root">
      
      {/* Users Manager list */}
      <div className="lg:col-span-5 bg-slate-50 border-r border-slate-100 p-5 flex flex-col h-full overflow-y-auto space-y-4">
        <div className="flex items-center gap-2 px-1 shrink-0">
          <Users className="w-5 h-5 text-indigo-600" />
          <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">User Account Management</h2>
        </div>

        <div className="space-y-3 flex-1 overflow-y-auto text-xs pr-1">
          {users.map((usr) => (
            <div key={usr.id} className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <span className="font-extrabold text-slate-900 block text-xs">{usr.username}</span>
                  <span className="text-[10px] text-slate-500 font-medium">{usr.fullName}</span>
                </div>
                <span className={`text-[9px] px-2 py-0.5 rounded font-extrabold uppercase ${
                  usr.role === 'Administrator'
                    ? 'bg-rose-100 text-rose-800'
                    : usr.role === 'Doctor'
                      ? 'bg-indigo-100 text-indigo-800'
                      : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {usr.role}
                </span>
              </div>

              {/* Actions */}
              <div className="flex justify-between items-center border-t border-slate-100 pt-2 text-[10px]">
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 font-semibold">Change Role:</span>
                  <select
                    value={usr.role}
                    onChange={(e) => handleChangeRole(usr.id!, e.target.value as any)}
                    className="bg-slate-50 border p-1 rounded text-[10px] text-slate-700 focus:outline-none"
                  >
                    <option value="Administrator">Admin</option>
                    <option value="Doctor">Doctor</option>
                    <option value="Student">Student</option>
                  </select>
                </div>

                {usr.id !== currentUser.id && (
                  <button
                    onClick={() => handleDeleteUser(usr.id!, usr.username)}
                    className="flex items-center gap-1 text-rose-600 font-semibold hover:underline"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Full Audit Activity Logger Terminal */}
      <div className="lg:col-span-7 p-6 flex flex-col h-full overflow-y-auto space-y-4">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3 shrink-0">
          <div>
            <h3 className="text-base font-black text-slate-950 flex items-center gap-1.5">
              <Terminal className="w-5 h-5 text-indigo-600" />
              Real-time System Audit Logger
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Inspect raw system telemetry, logins, and clinical actions logged across the client environment.</p>
          </div>
          <button
            onClick={handleClearAuditLogs}
            className="text-[10px] bg-rose-50 hover:bg-rose-100 text-rose-700 px-2 py-1 rounded font-bold transition-all flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Logs
          </button>
        </div>

        {/* Audit terminal logs console styling */}
        <div className="flex-1 bg-slate-950 text-[11px] font-mono text-slate-200 p-4 rounded-xl border border-slate-900 overflow-y-auto space-y-2 max-h-[450px]">
          {logs.length === 0 ? (
            <div className="text-slate-500 italic text-center py-12">
              No audit activities recorded. Logs are generated dynamically on client database updates.
            </div>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="border-b border-slate-900 pb-2 space-y-1">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-indigo-400 font-bold">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                  <span className="text-emerald-400 font-semibold">{log.actionType}</span>
                  <span className="text-slate-500 font-semibold">{log.username}</span>
                </div>
                <p className="text-slate-300 pl-2 leading-relaxed">{log.details}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
