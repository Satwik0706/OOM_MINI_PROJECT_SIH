import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Download,
  FileText,
  Printer,
  RefreshCw,
  Upload,
  X,
} from 'lucide-react';
import {
  AcquisitionProject,
  AuditEntry,
  DocumentRecord,
  GovApiIntegration,
  RoleDefinition,
} from '../types/nlams';
import {
  getStageMeta,
  ROLES,
  SCOPE_OF_STUDY_TABLE,
  TECH_STACK_TABLE,
} from '../data/nlamsData';

interface ReportsAndGuideProps {
  projects: AcquisitionProject[];
  documents: DocumentRecord[];
  auditLogs: AuditEntry[];
  integrations: GovApiIntegration[];
  selectedState: string;
  activeRole: RoleDefinition;
  onAddDocumentVersion: (docId: string, notes: string) => void;
  onSyncApi: (id: string) => void;
}

type SubTab = 'mis' | 'docs' | 'apis' | 'study';

export const ReportsAndGuide: React.FC<ReportsAndGuideProps> = ({
  projects,
  documents,
  auditLogs,
  integrations,
  selectedState,
  onAddDocumentVersion,
  onSyncApi,
}) => {
  const [subTab, setSubTab] = useState<SubTab>('mis');
  const [selectedDocId, setSelectedDocId] = useState<string>(documents[0]?.id ?? '');
  const [versionNote, setVersionNote] = useState('');
  const [syncingId, setSyncingId] = useState<string | null>(null);

  const rows = useMemo(() => {
    if (selectedState === 'All States & UTs') return projects;
    return projects.filter((p) => p.state === selectedState);
  }, [projects, selectedState]);

  const activeDoc = documents.find((d) => d.id === selectedDocId) ?? documents[0];

  const handleExportCsv = () => {
    const header = [
      'Code',
      'Project Name',
      'State',
      'Sector',
      'Current Step',
      'Proposed (Ha)',
      'Acquired (Ha)',
      'Paid (Cr)',
      'Assessed (Cr)',
      'R&R %',
      'Status',
    ].join(',');
    const body = rows
      .map((p) =>
        [
          p.code,
          `"${p.name.replace(/"/g, '""')}"`,
          p.state,
          p.sector,
          `"${getStageMeta(p.stage).shortLabel}"`,
          p.proposedHa,
          p.acquiredHa,
          p.compensationPaidCr,
          p.compensationAssessedCr,
          `${p.rrProgressPct}%`,
          p.riskLevel === 'Low' ? 'On Track' : `${p.riskLevel} Risk`,
        ].join(',')
      )
      .join('\n');
    const blob = new Blob([`${header}\n${body}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NLAMS_Report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddVersion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDoc || !versionNote.trim()) return;
    onAddDocumentVersion(activeDoc.id, versionNote.trim());
    setVersionNote('');
  };

  const triggerSync = (id: string) => {
    setSyncingId(id);
    setTimeout(() => {
      onSyncApi(id);
      setSyncingId(null);
    }, 400);
  };

  return (
    <div className="space-y-6">
      {/* Header + 4 Simple Sub-Tabs */}
      <div className="rounded-3xl border border-ivory-border bg-ivory-surface p-6 shadow-card space-y-5">
        <div>
          <h2 className="font-serif text-2xl font-bold text-sage-deep">Reports, Files & System Guide</h2>
          <p className="mt-1 text-sm text-sage-dark">
            Export summary reports, check project documents, inspect connected portals, or read the Study Tables.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 no-print">
          {[
            { id: 'mis', label: 'Summary Report (CSV / Print)' },
            { id: 'docs', label: 'Documents & Activity' },
            { id: 'apis', label: 'Connected Gov Portals' },
            { id: 'study', label: 'Study & Tech Tables' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setSubTab(item.id as SubTab)}
              className={`rounded-2xl px-4 py-2 text-sm font-semibold transition ${
                subTab === item.id
                  ? 'bg-sage text-[#fafbf3] shadow-sm'
                  : 'border border-ivory-border bg-ivory-elevated text-sage-dark hover:bg-ivory-wash'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. Summary Report */}
      {subTab === 'mis' && (
        <div className="rounded-3xl border border-ivory-border bg-ivory-surface p-6 shadow-card space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-sage-deep">Project Progress Report</h3>
              <p className="text-sm text-sage">Showing {rows.length} projects ({selectedState})</p>
            </div>
            <div className="flex gap-2.5 no-print">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-2xl border border-ivory-border bg-ivory-elevated px-4 py-2.5 text-sm font-semibold text-sage-deep hover:border-sage"
              >
                <Printer className="h-4 w-4 text-sage" />
                Print
              </button>
              <button
                onClick={handleExportCsv}
                className="inline-flex items-center gap-2 rounded-2xl bg-sage px-5 py-2.5 text-sm font-semibold text-[#fafbf3] shadow-sm hover:bg-sage-muted"
              >
                <Download className="h-4 w-4" />
                Download CSV
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-ivory-border bg-ivory-elevated">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-ivory-border bg-ivory-wash/70 text-xs uppercase tracking-wider text-sage-deep">
                  <th className="px-4 py-3.5 font-bold">Project</th>
                  <th className="px-4 py-3.5 font-bold">State</th>
                  <th className="px-4 py-3.5 font-bold">Current Step</th>
                  <th className="px-4 py-3.5 font-bold">Land (Ha)</th>
                  <th className="px-4 py-3.5 font-bold">Paid (₹ Cr)</th>
                  <th className="px-4 py-3.5 font-bold">R&R</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-border/70">
                {rows.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3.5 font-semibold text-sage-deep">{p.name}</td>
                    <td className="px-4 py-3.5 text-sage-dark">{p.state}</td>
                    <td className="px-4 py-3.5 text-sage-dark">{getStageMeta(p.stage).shortLabel}</td>
                    <td className="px-4 py-3.5 text-sage-dark">
                      {p.acquiredHa} / {p.proposedHa}
                    </td>
                    <td className="px-4 py-3.5 text-sage-dark">
                      ₹{p.compensationPaidCr} / ₹{p.compensationAssessedCr}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-sage-deep">{p.rrProgressPct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. Documents & Activity */}
      {subTab === 'docs' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-3xl border border-ivory-border bg-ivory-surface p-5 shadow-card space-y-3">
            <h3 className="text-base font-bold text-sage-deep">Project Files ({documents.length})</h3>
            {documents.map((doc) => {
              const active = activeDoc?.id === doc.id;
              return (
                <button
                  key={doc.id}
                  onClick={() => setSelectedDocId(doc.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    active
                      ? 'border-sage bg-ivory-elevated ring-1 ring-sage/30'
                      : 'border-ivory-border/70 bg-ivory-elevated/50 hover:bg-ivory-elevated'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-sage">
                    <span>{doc.category}</span>
                    <span>{doc.currentVersion}</span>
                  </div>
                  <div className="mt-1 flex items-start gap-2 text-sm font-bold text-sage-deep">
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
                    <span>{doc.title}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 space-y-6">
            {activeDoc && (
              <div className="rounded-3xl border border-ivory-border bg-ivory-surface p-6 shadow-card space-y-4">
                <div>
                  <span className="text-xs font-semibold text-sage">{activeDoc.projectCode}</span>
                  <h3 className="mt-1 text-lg font-bold text-sage-deep">{activeDoc.title}</h3>
                  <p className="text-sm text-sage-dark">{activeDoc.signedBy}</p>
                </div>

                <div className="space-y-2.5">
                  {activeDoc.versions.map((ver) => (
                    <div
                      key={ver.version}
                      className="rounded-2xl border border-ivory-border bg-ivory-elevated p-3.5 text-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sage-deep">
                          {ver.version} — {ver.uploadedBy}
                        </span>
                        <span className="text-xs text-sage">{ver.timestamp}</span>
                      </div>
                      <p className="mt-1 text-sage-dark">{ver.notes}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddVersion} className="flex flex-col gap-2.5 sm:flex-row pt-2">
                  <input
                    value={versionNote}
                    onChange={(e) => setVersionNote(e.target.value)}
                    placeholder="Add an update note to save a new file version..."
                    className="flex-1 rounded-xl border border-ivory-border bg-ivory-elevated px-3.5 py-2.5 text-sm text-sage-deep"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-sage px-4 py-2.5 text-sm font-semibold text-[#fafbf3] hover:bg-sage-muted"
                  >
                    <Upload className="h-4 w-4" />
                    Save Version
                  </button>
                </form>
              </div>
            )}

            <div className="rounded-3xl border border-ivory-border bg-ivory-surface p-6 shadow-card space-y-3">
              <h3 className="text-base font-bold text-sage-deep">Recent Activity History</h3>
              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {auditLogs.map((log) => (
                  <div key={log.id} className="rounded-2xl border border-ivory-border/70 bg-ivory-elevated p-3.5 text-sm">
                    <div className="flex items-center justify-between font-semibold text-sage-deep">
                      <span>{log.action}</span>
                      <span className="text-xs text-sage">{log.timestamp}</span>
                    </div>
                    <p className="mt-1 text-xs text-sage-dark">{log.details}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Connected Gov Portals */}
      {subTab === 'apis' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {integrations.map((api) => (
            <div key={api.id} className="rounded-3xl border border-ivory-border bg-ivory-surface p-6 shadow-card space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-sage-deep">{api.shortName}</h3>
                  <p className="text-xs text-sage">{api.agency}</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-status-ok/15 px-2.5 py-1 text-xs font-semibold text-status-ok">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {api.status}
                </span>
              </div>
              <p className="text-sm text-sage-dark">{api.description}</p>
              <div className="flex items-center justify-between border-t border-ivory-border/70 pt-3 text-xs text-sage-dark">
                <span>Synced {api.lastSync}</span>
                <button
                  onClick={() => triggerSync(api.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-ivory-border bg-ivory-elevated px-3 py-1.5 font-semibold text-sage-deep hover:border-sage"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${syncingId === api.id ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. Study & Tech Tables */}
      {subTab === 'study' && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-ivory-border bg-ivory-surface p-6 shadow-card space-y-4">
            <h3 className="font-serif text-xl font-bold text-sage-deep">Scope of Study</h3>
            <div className="overflow-x-auto rounded-2xl border border-ivory-border bg-ivory-elevated">
              <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-ivory-border bg-ivory-wash/70 text-xs uppercase text-sage-deep">
                    <th className="px-4 py-3 font-bold">Area</th>
                    <th className="px-4 py-3 font-bold">What It Covers</th>
                    <th className="px-4 py-3 font-bold">Deliverables</th>
                    <th className="px-4 py-3 font-bold">Expected Impact</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-border/70">
                  {SCOPE_OF_STUDY_TABLE.map((r) => (
                    <tr key={r.domain}>
                      <td className="px-4 py-3.5 font-bold text-sage-deep align-top">{r.domain}</td>
                      <td className="px-4 py-3.5 text-sage-dark align-top">{r.scopeCoverage}</td>
                      <td className="px-4 py-3.5 text-sage-dark align-top">{r.deliverables}</td>
                      <td className="px-4 py-3.5 font-semibold text-status-ok align-top">{r.targetOutcome}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-3xl border border-ivory-border bg-ivory-surface p-6 shadow-card space-y-4">
            <h3 className="font-serif text-xl font-bold text-sage-deep">
              Suggested Component-wise Technology
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-ivory-border bg-ivory-elevated">
              <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-ivory-border bg-ivory-wash/70 text-xs uppercase text-sage-deep">
                    <th className="px-4 py-3 font-bold">Component</th>
                    <th className="px-4 py-3 font-bold">Technology</th>
                    <th className="px-4 py-3 font-bold">Purpose</th>
                    <th className="px-4 py-3 font-bold">Standards</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-border/70">
                  {TECH_STACK_TABLE.map((r) => (
                    <tr key={r.component}>
                      <td className="px-4 py-3.5 font-bold text-sage-deep align-top">{r.component}</td>
                      <td className="px-4 py-3.5 font-medium text-sage align-top">{r.technology}</td>
                      <td className="px-4 py-3.5 text-sage-dark align-top">{r.purpose}</td>
                      <td className="px-4 py-3.5 text-sage-deep align-top">{r.standardsCompliance}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-3xl border border-ivory-border bg-ivory-surface p-6 shadow-card space-y-4">
            <h3 className="font-serif text-xl font-bold text-sage-deep">User Role Permissions</h3>
            <div className="overflow-x-auto rounded-2xl border border-ivory-border bg-ivory-elevated">
              <table className="w-full min-w-[650px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-ivory-border bg-ivory-wash/70 text-xs uppercase text-sage-deep">
                    <th className="px-4 py-3 font-bold">Role</th>
                    <th className="px-3 py-3 text-center font-bold">Submit</th>
                    <th className="px-3 py-3 text-center font-bold">Review</th>
                    <th className="px-3 py-3 text-center font-bold">Notice</th>
                    <th className="px-3 py-3 text-center font-bold">Award</th>
                    <th className="px-3 py-3 text-center font-bold">Pay</th>
                    <th className="px-3 py-3 text-center font-bold">GPS</th>
                    <th className="px-3 py-3 text-center font-bold">Handover</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-border/70">
                  {ROLES.map((r) => (
                    <tr key={r.id}>
                      <td className="px-4 py-3 font-bold text-sage-deep">{r.title}</td>
                      {[
                        r.canSubmitProposal,
                        r.canScrutinize,
                        r.canIssueNotification,
                        r.canDeclareAward,
                        r.canDisburse,
                        r.canVerifyField,
                        r.canGrantPossession,
                      ].map((ok, idx) => (
                        <td key={idx} className="px-3 py-3 text-center">
                          {ok ? (
                            <Check className="mx-auto h-4 w-4 text-status-ok" />
                          ) : (
                            <X className="mx-auto h-4 w-4 text-sage/35" />
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
