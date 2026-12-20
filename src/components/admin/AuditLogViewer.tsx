import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { ShieldAlert, Search, Filter, Clock, ChevronDown, ChevronUp, FileCode } from 'lucide-react';

export const AuditLogViewer: React.FC = () => {
  const { auditLogs } = useData();
  const [filterAction, setFilterAction] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = auditLogs.filter((log) => {
    const matchesAction = filterAction === 'ALL' || log.action === filterAction;
    const matchesSearch =
      log.changes_summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.admin_email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.target_entity.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesAction && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900">
                Administrative & Security Audit Trails
              </h2>
              <p className="text-xs text-slate-500">
                Immutable chronological event ledger of administrative actions, edits, and result publications.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono px-3 py-1 rounded-full bg-slate-100 text-slate-700">
              Total Logged Events: {auditLogs.length}
            </span>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search audit trail by admin, entity, or keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs placeholder-slate-400 focus:outline-hidden focus:border-slate-900"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={filterAction}
              onChange={(e) => setFilterAction(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 focus:outline-hidden"
            >
              <option value="ALL">All Actions</option>
              <option value="PUBLISH_RESULTS">PUBLISH_RESULTS</option>
              <option value="UNPUBLISH_RESULTS">UNPUBLISH_RESULTS</option>
              <option value="SAVE_DRAFT_RESULTS">SAVE_DRAFT_RESULTS</option>
              <option value="LOCK_ROLL_NUMBERS">LOCK_ROLL_NUMBERS</option>
              <option value="UNLOCK_ROLL_NUMBERS">UNLOCK_ROLL_NUMBERS</option>
              <option value="UPDATE_STUDENT">UPDATE_STUDENT</option>
              <option value="DEACTIVATE_STUDENT">DEACTIVATE_STUDENT</option>
            </select>
          </div>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Action Type</th>
                <th className="py-3 px-4">Target Entity</th>
                <th className="py-3 px-4">Administrator</th>
                <th className="py-3 px-4">Description of Changes</th>
                <th className="py-3 px-4 text-center">Diff Inspector</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-slate-400">
                    No audit records match the current filter.
                  </td>
                </tr>
              ) : (
                filtered.map((log) => {
                  const isExpanded = expandedId === log.id;
                  const hasDiff = log.old_values || log.new_values;

                  return (
                    <React.Fragment key={log.id}>
                      <tr className="hover:bg-slate-50/70 transition">
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {new Date(log.created_at).toLocaleString()}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] ${
                              log.action.includes('PUBLISH')
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : log.action.includes('LOCK')
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-slate-100 text-slate-800 border border-slate-200'
                            }`}
                          >
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono font-semibold text-slate-700">
                          {log.target_entity}
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-600">{log.admin_email}</td>
                        <td className="py-3 px-4 text-slate-800 max-w-md">{log.changes_summary}</td>
                        <td className="py-3 px-4 text-center">
                          {hasDiff ? (
                            <button
                              onClick={() => setExpandedId(isExpanded ? null : log.id)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-mono cursor-pointer transition"
                            >
                              <FileCode className="w-3 h-3" />
                              <span>{isExpanded ? 'Hide Diff' : 'View Diff'}</span>
                              {isExpanded ? (
                                <ChevronUp className="w-3 h-3" />
                              ) : (
                                <ChevronDown className="w-3 h-3" />
                              )}
                            </button>
                          ) : (
                            <span className="text-slate-300 font-mono text-[10px]">—</span>
                          )}
                        </td>
                      </tr>

                      {/* Diff Drawer */}
                      {isExpanded && hasDiff && (
                        <tr className="bg-slate-900 text-slate-200">
                          <td colSpan={6} className="p-4 font-mono text-xs">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <span className="text-[10px] uppercase font-bold text-rose-400 block mb-1">
                                  Previous State (Old Values)
                                </span>
                                <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] overflow-x-auto text-rose-300">
                                  {JSON.stringify(log.old_values || {}, null, 2)}
                                </pre>
                              </div>
                              <div>
                                <span className="text-[10px] uppercase font-bold text-emerald-400 block mb-1">
                                  Updated State (New Values)
                                </span>
                                <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] overflow-x-auto text-emerald-300">
                                  {JSON.stringify(log.new_values || {}, null, 2)}
                                </pre>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
