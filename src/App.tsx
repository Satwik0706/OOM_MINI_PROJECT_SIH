import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  FileSpreadsheet,
  GitBranch,
  HelpCircle,
  Landmark,
  LayoutDashboard,
  LogOut,
  Map as MapIcon,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  AcquisitionProject,
  AuditEntry,
  DocumentRecord,
  GovApiIntegration,
  LandParcel,
  UserRoleId,
  WorkflowStageId,
} from './types/nlams';
import {
  getStageMeta,
  GOV_API_INTEGRATIONS,
  INDIAN_STATES,
  INITIAL_AUDIT_LOGS,
  INITIAL_DOCUMENTS,
  INITIAL_PARCELS,
  INITIAL_PROJECTS,
  ROLES,
} from './data/nlamsData';
import { createStarterParcelForProject } from './utils/geoHelpers';
import { RoleLoginPortal } from './components/RoleLoginPortal';
import { LandmarkProposalModal } from './components/LandmarkProposalModal';
import { NationalDashboard } from './components/NationalDashboard';
import { WorkflowProposals } from './components/WorkflowProposals';
import { GisSpatialMap } from './components/GisSpatialMap';
import { ReportsAndGuide } from './components/ReportsAndGuide';

type TabId = 'dashboard' | 'workflow' | 'gis' | 'reports';

const NAV_ITEMS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'workflow', label: 'Projects & Steps', icon: GitBranch },
  { id: 'gis', label: 'Land Map', icon: MapIcon },
  { id: 'reports', label: 'Reports & Guide', icon: FileSpreadsheet },
];

const STORAGE_KEY = 'nlams_portal_state_v2';

function loadSaved<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY}_${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [activeRoleId, setActiveRoleId] = useState<UserRoleId>('PIA');
  const [loggedInName, setLoggedInName] = useState<string>('Client Project Director');

  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [showNewModal, setShowNewModal] = useState(false);
  const [showDemoTips, setShowDemoTips] = useState(false);

  const [selectedState, setSelectedState] = useState<string>('All States & UTs');

  const [projects, setProjects] = useState<AcquisitionProject[]>(() =>
    loadSaved('projects', INITIAL_PROJECTS)
  );
  const [selectedProjectId, setSelectedProjectId] = useState<string>(INITIAL_PROJECTS[0].id);
  const [parcels, setParcels] = useState<LandParcel[]>(() => loadSaved('parcels', INITIAL_PARCELS));
  const [documents, setDocuments] = useState<DocumentRecord[]>(() =>
    loadSaved('documents', INITIAL_DOCUMENTS)
  );
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>(() =>
    loadSaved('audit', INITIAL_AUDIT_LOGS)
  );
  const [integrations, setIntegrations] = useState<GovApiIntegration[]>(GOV_API_INTEGRATIONS);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_KEY}_projects`, JSON.stringify(projects));
      localStorage.setItem(`${STORAGE_KEY}_parcels`, JSON.stringify(parcels));
      localStorage.setItem(`${STORAGE_KEY}_documents`, JSON.stringify(documents));
      localStorage.setItem(`${STORAGE_KEY}_audit`, JSON.stringify(auditLogs));
    } catch {
      // Ignore storage quota issues
    }
  }, [projects, parcels, documents, auditLogs]);

  const activeRole = useMemo(
    () => ROLES.find((r) => r.id === activeRoleId) ?? ROLES[0],
    [activeRoleId]
  );

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) ?? projects[0],
    [projects, selectedProjectId]
  );

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3400);
  };

  const handleStateChange = (nextState: string) => {
    setSelectedState(nextState);
    if (nextState !== 'All States & UTs') {
      const currentMatches = selectedProject?.state === nextState;
      if (!currentMatches) {
        const firstInState = projects.find((p) => p.state === nextState);
        if (firstInState) setSelectedProjectId(firstInState.id);
      }
    }
  };

  const handleLogin = (roleId: UserRoleId, userName: string) => {
    setActiveRoleId(roleId);
    setLoggedInName(userName);
    setIsAuthenticated(true);
    setActiveTab('dashboard');
    const roleObj = ROLES.find((r) => r.id === roleId);
    notify(`Signed in to ${roleId === 'PIA' ? 'Client / PIA Portal' : `${roleObj?.shortTitle} Portal`}`);
  };

  const handleLogoutToSwitch = () => {
    setIsAuthenticated(false);
    setShowNewModal(false);
  };

  const handleResetDemo = () => {
    setProjects(INITIAL_PROJECTS);
    setSelectedProjectId(INITIAL_PROJECTS[0].id);
    setParcels(INITIAL_PARCELS);
    setDocuments(INITIAL_DOCUMENTS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setIntegrations(GOV_API_INTEGRATIONS);
    setSelectedState('All States & UTs');
    try {
      localStorage.removeItem(`${STORAGE_KEY}_projects`);
      localStorage.removeItem(`${STORAGE_KEY}_parcels`);
      localStorage.removeItem(`${STORAGE_KEY}_documents`);
      localStorage.removeItem(`${STORAGE_KEY}_audit`);
    } catch {
      // Ignore
    }
    notify('Demo data reset to clean defaults');
  };

  const appendAudit = (projectCode: string, action: string, details: string) => {
    setAuditLogs((prev) => [
      {
        id: `aud-${Date.now()}`,
        timestamp: 'Just now',
        actor: loggedInName,
        role: activeRole.id,
        projectCode,
        action,
        details,
      },
      ...prev,
    ]);
  };

  const handleAdvanceStage = (projectId: string, nextStage: WorkflowStageId, remark: string) => {
    const nextMeta = getStageMeta(nextStage);
    const today = new Date().toISOString().slice(0, 10);

    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        const updated: AcquisitionProject = { ...p, stage: nextStage };

        if (nextStage === 'SEC11_NOTIFIED') {
          updated.notifiedHa = p.proposedHa;
          updated.notificationsSec11 = p.notificationsSec11 + 2;
        } else if (nextStage === 'SEC19_DECLARED') {
          updated.notificationsSec19 = p.notificationsSec19 + 2;
        } else if (nextStage === 'AWARD_DECLARED') {
          updated.awardsDeclaredCount = p.awardsDeclaredCount + 2;
          updated.acquiredHa = Number((p.proposedHa * 0.72).toFixed(1));
        } else if (nextStage === 'COMPENSATION_DISBURSED') {
          updated.compensationPaidCr = Number((p.compensationAssessedCr * 0.85).toFixed(1));
          updated.acquiredHa = Number((p.proposedHa * 0.9).toFixed(1));
        } else if (nextStage === 'RR_IN_PROGRESS') {
          updated.rrCompletedFamilies = Math.round(p.displacedFamilies * 0.88);
          updated.rrProgressPct = 88;
        } else if (nextStage === 'POSSESSION_HANDED') {
          updated.acquiredHa = p.proposedHa;
          updated.possessionHa = p.proposedHa;
          updated.compensationPaidCr = p.compensationAssessedCr;
          updated.rrCompletedFamilies = p.displacedFamilies;
          updated.rrProgressPct = 100;
          updated.riskLevel = 'Low';
          updated.predictedDelayMonths = 0;
        }

        updated.milestones = p.milestones.map((m) =>
          m.stage === p.stage
            ? { ...m, status: 'Completed', actualDate: today }
            : m.stage === nextStage
            ? { ...m, status: nextStage === 'POSSESSION_HANDED' ? 'Completed' : 'In Progress' }
            : m
        );

        appendAudit(p.code, `Moved to ${nextMeta.shortLabel}`, remark);
        notify(`${p.name} moved to Step ${nextMeta.order}: ${nextMeta.shortLabel}`);
        return updated;
      })
    );

    setParcels((prev) =>
      prev.map((pcl) =>
        pcl.projectId === projectId
          ? {
              ...pcl,
              stage: nextStage,
              areaAcquiredHa:
                nextStage === 'POSSESSION_HANDED'
                  ? pcl.areaProposedHa
                  : nextStage === 'COMPENSATION_DISBURSED'
                  ? Number((pcl.areaProposedHa * 0.9).toFixed(1))
                  : pcl.areaAcquiredHa,
            }
          : pcl
      )
    );
  };

  const handleDisburseBatch = (projectId: string, amountCr: number) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        const nextPaid = Math.min(p.compensationAssessedCr, Number((p.compensationPaidCr + amountCr).toFixed(1)));
        const delta = Number((nextPaid - p.compensationPaidCr).toFixed(1));
        appendAudit(p.code, `Paid ₹${delta} Cr`, 'Compensation paid to verified landowner bank accounts.');
        notify(`Paid ₹${delta} Cr for ${p.name}`);
        return { ...p, compensationPaidCr: nextPaid };
      })
    );
  };

  const handleCreateProposal = (project: AcquisitionProject) => {
    const starterParcel = createStarterParcelForProject(project, parcels.length + 1);
    setProjects((prev) => [project, ...prev]);
    setParcels((prev) => [starterParcel, ...prev]);
    setSelectedProjectId(project.id);
    appendAudit(
      project.code,
      'Landmark Proposal Created',
      `Pinned at ${project.landmarkName ?? project.state} (${project.proposedHa} Ha, ${project.affectedFamilies} families).`
    );
    notify(`Pinned "${project.name}" on India Map & notified departments`);
    setActiveTab('workflow');
  };

  const handleVerifyParcel = (parcelId: string, pillars: number) => {
    setParcels((prev) =>
      prev.map((pcl) => {
        if (pcl.id !== parcelId) return pcl;
        appendAudit(pcl.surveyNo, 'GPS Verified', `Plot ${pcl.surveyNo} verified on site.`);
        notify(`Verified plot ${pcl.surveyNo} on site`);
        return {
          ...pcl,
          fieldVerified: true,
          boundaryPillars: pillars,
          lastVerifiedBy: loggedInName,
          lastVerifiedAt: 'Just now',
        };
      })
    );
  };

  const handleAddGeoParcel = (parcel: LandParcel) => {
    setParcels((prev) => [parcel, ...prev]);
    appendAudit(parcel.surveyNo, 'New Plot Pinned', `Added ${parcel.surveyNo} in ${parcel.village}.`);
    notify(`Saved ${parcel.surveyNo} to Land Map`);
  };

  const handleAddDocVersion = (docId: string, notes: string) => {
    setDocuments((prev) =>
      prev.map((d) => {
        if (d.id !== docId) return d;
        const num = parseFloat(d.currentVersion.replace('v', '')) || 1.0;
        const nextVer = `v${(num + 0.1).toFixed(1)}`;
        appendAudit(d.projectCode, `Updated ${d.title} (${nextVer})`, notes);
        notify(`Saved ${nextVer} of ${d.title}`);
        return {
          ...d,
          currentVersion: nextVer,
          versions: [
            {
              version: nextVer,
              uploadedBy: loggedInName,
              role: activeRole.title,
              timestamp: 'Just now',
              notes,
              checksum: 'sha256:verified',
            },
            ...d.versions,
          ],
        };
      })
    );
  };

  const handleSyncApi = (apiId: string) => {
    setIntegrations((prev) =>
      prev.map((api) => {
        if (api.id !== apiId) return api;
        notify(`Synced ${api.shortName}`);
        return {
          ...api,
          status: 'Connected',
          lastSync: 'Just now',
          recordsSynced: api.recordsSynced + 12,
        };
      })
    );
  };

  if (!isAuthenticated) {
    return <RoleLoginPortal projects={projects} onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-ivory-bg text-sage flex flex-col">
      {/* Clean Top Bar */}
      <header className="sticky top-0 z-40 border-b border-ivory-border bg-ivory-surface/95 backdrop-blur-md no-print">
        <div className="mx-auto flex max-w-[1360px] flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sage text-[#fafbf3] shadow-sm">
                <Landmark className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-serif text-xl font-bold text-sage-deep leading-tight">NLAMS India</h1>
                <p className="text-xs font-medium text-sage">
                  {activeRole.id === 'PIA' ? 'Client / PIA Portal' : `${activeRole.shortTitle} Portal`}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 lg:hidden">
              <select
                value={selectedState}
                onChange={(e) => handleStateChange(e.target.value)}
                className="rounded-xl border border-ivory-border bg-ivory-elevated px-2.5 py-1.5 text-xs font-semibold text-sage-deep"
                aria-label="Filter by State"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st === 'All States & UTs' ? 'All India' : st}
                  </option>
                ))}
              </select>
              <button
                onClick={handleLogoutToSwitch}
                className="inline-flex items-center gap-1 rounded-xl border border-ivory-border bg-ivory-elevated px-2.5 py-1.5 text-xs font-semibold text-sage-deep"
              >
                <LogOut className="h-3.5 w-3.5 text-sage" />
                Switch Portal
              </button>
            </div>
          </div>

          {/* 4 Simple Navigation Tabs */}
          <nav className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-ivory-border bg-ivory-elevated p-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition ${
                    active
                      ? 'bg-sage text-[#fafbf3] shadow-sm'
                      : 'text-sage-dark hover:bg-ivory-wash hover:text-sage-deep'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Desktop State, Demo Tips, and Switch Portal / Logout */}
          <div className="hidden lg:flex items-center gap-2">
            <select
              value={selectedState}
              onChange={(e) => handleStateChange(e.target.value)}
              className="rounded-xl border border-ivory-border bg-ivory-elevated px-3 py-2 text-xs font-semibold text-sage-deep focus:border-sage focus:outline-none"
              aria-label="Filter by State"
            >
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st === 'All States & UTs' ? 'All India' : st}
                </option>
              ))}
            </select>

            <button
              onClick={() => setShowDemoTips(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-ivory-border bg-ivory-elevated px-3 py-2 text-xs font-semibold text-sage-deep transition hover:border-sage"
            >
              <HelpCircle className="h-4 w-4 text-sage" />
              Flow
            </button>

            <button
              onClick={handleLogoutToSwitch}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sage px-3.5 py-2 text-xs font-semibold text-[#fafbf3] shadow-sm transition hover:bg-sage-muted"
            >
              <LogOut className="h-3.5 w-3.5" />
              Switch Role
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-8 sm:px-6">
        {activeTab === 'dashboard' && (
          <NationalDashboard
            projects={projects}
            selectedState={selectedState}
            activeRole={activeRole}
            loggedInName={loggedInName}
            onSelectProject={(p) => setSelectedProjectId(p.id)}
            onNavigate={(tab) => setActiveTab(tab as TabId)}
            onOpenNewProposal={() => setShowNewModal(true)}
            onRequestSwitchPortal={handleLogoutToSwitch}
          />
        )}

        {activeTab === 'workflow' && (
          <WorkflowProposals
            projects={projects}
            selectedProject={selectedProject}
            selectedState={selectedState}
            activeRole={activeRole}
            onOpenNewProposal={() => setShowNewModal(true)}
            onSelectProject={(p) => setSelectedProjectId(p.id)}
            onAdvanceStage={handleAdvanceStage}
            onDisburseBatch={handleDisburseBatch}
            onRequestSwitchPortal={handleLogoutToSwitch}
          />
        )}

        {activeTab === 'gis' && (
          <GisSpatialMap
            projects={projects}
            parcels={parcels}
            selectedState={selectedState}
            activeRole={activeRole}
            onVerifyParcel={handleVerifyParcel}
            onAddGeoParcel={handleAddGeoParcel}
            onOpenNewProposal={() => setShowNewModal(true)}
            onInspectProjectWorkflow={(proj) => {
              setSelectedProjectId(proj.id);
              setActiveTab('workflow');
            }}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsAndGuide
            projects={projects}
            documents={documents}
            auditLogs={auditLogs}
            integrations={integrations}
            selectedState={selectedState}
            activeRole={activeRole}
            onAddDocumentVersion={handleAddDocVersion}
            onSyncApi={handleSyncApi}
          />
        )}
      </main>

      <footer className="border-t border-ivory-border bg-ivory-surface/70 py-4 px-4 no-print">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-3 text-xs text-sage">
          <span>
            NLAMS India • Logged in as <strong>{loggedInName}</strong> ({activeRole.shortTitle})
          </span>
          <button
            onClick={handleResetDemo}
            className="inline-flex items-center gap-1.5 rounded-lg border border-ivory-border bg-ivory-elevated px-3 py-1 font-semibold text-sage-dark hover:border-sage"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>
        </div>
      </footer>

      {/* Landmark Proposal Creation Modal */}
      {showNewModal && (
        <LandmarkProposalModal
          existingProjects={projects}
          creatorName={loggedInName}
          onClose={() => setShowNewModal(false)}
          onSubmitProposal={handleCreateProposal}
        />
      )}

      {/* Quick In-App Demo Guide Modal */}
      {showDemoTips && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2d3d2b]/45 p-4 backdrop-blur-sm no-print">
          <div className="w-full max-w-lg rounded-3xl border border-ivory-border bg-ivory-surface p-6 shadow-elevated space-y-4">
            <div className="flex items-center justify-between border-b border-ivory-border pb-3">
              <div>
                <h3 className="font-serif text-xl font-bold text-sage-deep">Role-Based Portal Demo Flow</h3>
                <p className="text-xs text-sage">Default password for all role portals: 1234</p>
              </div>
              <button
                onClick={() => setShowDemoTips(false)}
                className="rounded-xl p-1.5 text-sage hover:bg-ivory-wash"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <ol className="space-y-2.5 text-sm text-sage-dark">
              <li className="rounded-2xl border border-ivory-border bg-ivory-elevated p-3.5">
                <strong className="text-sage-deep">1. Sign in as Client / PIA (1234):</strong> Click <strong>Pin New Proposal</strong>, pick any landmark on the India Map, check the live consequences preview, and submit.
              </li>
              <li className="rounded-2xl border border-ivory-border bg-ivory-elevated p-3.5">
                <strong className="text-sage-deep">2. Check India Map & Overview:</strong> Your new project appears automatically on both Overview and India Map!
              </li>
              <li className="rounded-2xl border border-ivory-border bg-ivory-elevated p-3.5">
                <strong className="text-sage-deep">3. Switch Role → State Govt (1234):</strong> See the incoming alert banner, inspect the project&apos;s Social/Financial/Land consequences, and approve Step 1 → Step 2 → Step 3.
              </li>
              <li className="rounded-2xl border border-ivory-border bg-ivory-elevated p-3.5">
                <strong className="text-sage-deep">4. Switch Role → District CALA / Field Officer (1234):</strong> Declare awards, pay ₹50 Cr batch, verify plots on site, and watch Overview & India Map update live!
              </li>
            </ol>
            <div className="flex justify-end">
              <button
                onClick={() => setShowDemoTips(false)}
                className="rounded-xl bg-sage px-5 py-2 text-sm font-semibold text-[#fafbf3] hover:bg-sage-muted"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-2xl border border-sage bg-[#2d3d2b] px-4 py-3 text-sm font-semibold text-[#e5e8ce] shadow-elevated">
          <CheckCircle2 className="h-4 w-4 text-[#9bb398]" />
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
