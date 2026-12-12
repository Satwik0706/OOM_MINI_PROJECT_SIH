import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Coins,
  Leaf,
  Lock,
  Plus,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  AcquisitionProject,
  RoleDefinition,
  WorkflowStageId,
} from '../types/nlams';
import { getNextStage, getStageMeta, ROLES, WORKFLOW_STAGES } from '../data/nlamsData';
import { computeProjectConsequences } from '../utils/geoHelpers';
import { WorkflowPhaseGuide } from './WorkflowPhaseGuide';

interface WorkflowProposalsProps {
  projects: AcquisitionProject[];
  selectedProject: AcquisitionProject;
  selectedState: string;
  activeRole: RoleDefinition;
  onOpenNewProposal: () => void;
  onSelectProject: (project: AcquisitionProject) => void;
  onAdvanceStage: (projectId: string, nextStage: WorkflowStageId, remark: string) => void;
  onDisburseBatch: (projectId: string, amountCr: number) => void;
  onRequestSwitchPortal: () => void;
}

export const WorkflowProposals: React.FC<WorkflowProposalsProps> = ({
  projects,
  selectedProject,
  selectedState,
  activeRole,
  onOpenNewProposal,
  onSelectProject,
  onAdvanceStage,
  onDisburseBatch,
  onRequestSwitchPortal,
}) => {
  const [search, setSearch] = useState('');
  const [remark, setRemark] = useState('');
  const [inspectedStage, setInspectedStage] = useState<WorkflowStageId | null>(null);

  useEffect(() => {
    setInspectedStage(null);
  }, [selectedProject.id, selectedProject.stage]);

  const highlightedStageId = inspectedStage ?? selectedProject.stage;

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      if (selectedState !== 'All States & UTs' && p.state !== selectedState) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.state.toLowerCase().includes(q) ||
          p.district.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [projects, selectedState, search]);

  const currentStageMeta = getStageMeta(selectedProject.stage);
  const nextStageId = getNextStage(selectedProject.stage);
  const nextStageMeta = nextStageId ? getStageMeta(nextStageId) : null;
  const consequences = useMemo(() => computeProjectConsequences(selectedProject), [selectedProject]);

  const canRoleAdvanceCurrent = (stage: WorkflowStageId): boolean => {
    switch (stage) {
      case 'PROPOSAL_SUBMITTED':
        return activeRole.canScrutinize;
      case 'DIGITAL_SCRUTINY':
      case 'SEC11_NOTIFIED':
        return activeRole.canIssueNotification;
      case 'SEC19_DECLARED':
        return activeRole.canDeclareAward;
      case 'AWARD_DECLARED':
        return activeRole.canDisburse;
      case 'COMPENSATION_DISBURSED':
        return activeRole.canDeclareAward || activeRole.canGrantPossession || activeRole.canVerifyField;
      case 'RR_IN_PROGRESS':
        return activeRole.canGrantPossession;
      default:
        return false;
    }
  };

  const requiredRoleForNext = (stage: WorkflowStageId): RoleDefinition => {
    if (stage === 'PROPOSAL_SUBMITTED' || stage === 'DIGITAL_SCRUTINY' || stage === 'SEC11_NOTIFIED') {
      return ROLES.find((r) => r.id === 'STATE_NODAL')!;
    }
    return ROLES.find((r) => r.id === 'DISTRICT_CALA')!;
  };

  const handleAdvance = () => {
    if (!nextStageId) return;
    onAdvanceStage(
      selectedProject.id,
      nextStageId,
      remark.trim() || `Approved by ${activeRole.shortTitle} -> ${getStageMeta(nextStageId).label}`
    );
    setRemark('');
  };

  const canAdvance = nextStageId ? canRoleAdvanceCurrent(selectedProject.stage) : false;
  const neededRole = requiredRoleForNext(selectedProject.stage);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-3xl border border-ivory-border bg-ivory-surface p-6 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl font-bold text-sage-deep">Projects, Steps & Consequences</h2>
          <p className="mt-1 text-sm text-sage-dark">
            Inspect any pinned project, review its social/financial/spatial consequences, and approve your department&apos;s step.
          </p>
        </div>
        {activeRole.canSubmitProposal ? (
          <button
            onClick={onOpenNewProposal}
            className="inline-flex items-center gap-2 rounded-2xl bg-sage px-5 py-3 text-sm font-semibold text-[#fafbf3] shadow-sm transition hover:bg-sage-muted"
          >
            <Plus className="h-4 w-4" />
            Pin New Proposal on Map
          </button>
        ) : (
          <button
            onClick={onRequestSwitchPortal}
            className="inline-flex items-center gap-2 rounded-2xl border border-ivory-border bg-ivory-elevated px-4 py-2.5 text-xs sm:text-sm font-semibold text-sage-deep hover:border-sage"
          >
            <Lock className="h-4 w-4 text-sage" />
            Switch Portal (Client / PIA creates proposals)
          </button>
        )}
      </div>

      {/* Three-Column Layout: Projects/States | Details & Steps | Hardcoded Phase Guide */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left: Project Selector */}
        <div className="lg:col-span-3 rounded-3xl border border-ivory-border bg-ivory-surface p-4 shadow-card space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-sage" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search project or state..."
              className="w-full rounded-2xl border border-ivory-border bg-ivory-elevated py-2.5 pl-10 pr-4 text-sm text-sage-deep placeholder:text-sage/70 focus:border-sage focus:outline-none"
            />
          </div>

          <div className="space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
            {filteredProjects.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-ivory-border bg-ivory-elevated/50 p-4 text-center text-xs text-sage-dark">
                No projects found for {selectedState === 'All States & UTs' ? 'this search' : selectedState}.
              </div>
            ) : (
              filteredProjects.map((p) => {
                const active = p.id === selectedProject.id;
                const stage = getStageMeta(p.stage);
                const isNewProposal = p.stage === 'PROPOSAL_SUBMITTED';
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onSelectProject(p);
                      setInspectedStage(null);
                    }}
                    className={`w-full rounded-2xl border p-3.5 text-left transition ${
                      active
                        ? 'border-sage bg-ivory-elevated shadow-sm ring-2 ring-sage/30'
                        : 'border-ivory-border/70 bg-ivory-elevated/50 hover:bg-ivory-elevated'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-sage">
                      <span className={active ? 'font-bold text-sage-deep' : ''}>{p.state}</span>
                      <span className="flex items-center gap-1.5">
                        {isNewProposal && (
                          <span className="rounded-full bg-status-warn/20 px-2 py-0.5 text-[10px] font-bold text-status-warn">
                            NEW
                          </span>
                        )}
                        Step {stage.order}/8
                      </span>
                    </div>
                    <div className="mt-1 text-sm font-bold text-sage-deep line-clamp-2">{p.name}</div>
                    <div className="mt-2 text-xs text-sage-dark">
                      {p.acquiredHa} / {p.proposedHa} Ha • {p.affectedFamilies} families
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Center: Selected Project + Consequences + Action */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl border border-ivory-border bg-ivory-surface p-5 sm:p-6 shadow-card space-y-6">
            <div className="border-b border-ivory-border pb-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-sage">
                <span>{selectedProject.code}</span>
                <span>•</span>
                <span>{selectedProject.sector}</span>
                <span>•</span>
                <span>
                  {selectedProject.district}, {selectedProject.state}
                </span>
                {selectedProject.landmarkName && (
                  <>
                    <span>•</span>
                    <span className="text-sage-deep">Pin: {selectedProject.landmarkName}</span>
                  </>
                )}
              </div>
              <h3 className="mt-1.5 font-serif text-2xl font-bold text-sage-deep">{selectedProject.name}</h3>
              <p className="mt-1 text-sm text-sage-dark">
                Submitted by: <strong>{selectedProject.implementingAgency}</strong> • Coordinates:{' '}
                <span className="font-mono text-xs">
                  {selectedProject.lat.toFixed(2)}° N, {selectedProject.lng.toFixed(2)}° E
                </span>
              </p>
            </div>

            {/* Project Consequences Card (Visible to All Departments) */}
            <div className="rounded-2xl border border-sage/35 bg-gradient-to-br from-[#f6f7ea] to-[#eef1da] p-4 sm:p-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="flex items-center gap-2 text-xs sm:text-sm font-bold uppercase tracking-wider text-sage-deep">
                  <AlertTriangle className="h-4 w-4 text-status-warn" />
                  Departmental Consequences & Impact Analysis
                </h4>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    consequences.severity === 'High'
                      ? 'bg-status-alert/15 text-status-alert'
                      : consequences.severity === 'Moderate'
                      ? 'bg-status-warn/15 text-status-warn'
                      : 'bg-status-ok/15 text-status-ok'
                  }`}
                >
                  {consequences.severity} Consequence Level
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3 text-xs">
                <div className="rounded-xl border border-ivory-border bg-[#fafbf3] p-3.5">
                  <div className="flex items-center gap-1.5 font-bold text-sage-deep">
                    <Users className="h-3.5 w-3.5 text-sage" /> Social Impact
                  </div>
                  <p className="mt-1.5 text-sage-dark leading-relaxed">{consequences.socialImpact}</p>
                </div>
                <div className="rounded-xl border border-ivory-border bg-[#fafbf3] p-3.5">
                  <div className="flex items-center gap-1.5 font-bold text-sage-deep">
                    <Coins className="h-3.5 w-3.5 text-sage" /> Financial Liability
                  </div>
                  <p className="mt-1.5 text-sage-dark leading-relaxed">{consequences.financialImpact}</p>
                </div>
                <div className="rounded-xl border border-ivory-border bg-[#fafbf3] p-3.5">
                  <div className="flex items-center gap-1.5 font-bold text-sage-deep">
                    <Leaf className="h-3.5 w-3.5 text-sage" /> Land & Clearance
                  </div>
                  <p className="mt-1.5 text-sage-dark leading-relaxed">{consequences.environmentalImpact}</p>
                </div>
              </div>

              <div className="rounded-xl border border-ivory-border bg-[#fafbf3] px-3.5 py-2.5 text-xs text-sage-dark">
                <strong className="text-sage-deep">Required Departmental Action:</strong> {consequences.departmentalAction}
              </div>
            </div>

            {/* 8 Steps Grid */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-sage-deep">
                  Current Progress: Step {currentStageMeta.order} of 8 — {currentStageMeta.label}
                </h4>
                <span className="text-[11px] font-medium text-sage">
                  Click any step to highlight on right
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
                {WORKFLOW_STAGES.map((st) => {
                  const isDone = st.order < currentStageMeta.order || selectedProject.stage === 'POSSESSION_HANDED';
                  const isCurrent = st.id === selectedProject.stage && selectedProject.stage !== 'POSSESSION_HANDED';
                  const isHighlighted = st.id === highlightedStageId;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setInspectedStage(st.id === selectedProject.stage ? null : st.id)}
                      className={`rounded-2xl border p-3 text-left transition ${
                        isHighlighted
                          ? 'border-sage bg-ivory-elevated ring-2 ring-sage/40 shadow-sm'
                          : isCurrent
                          ? 'border-sage bg-ivory-elevated ring-2 ring-sage/30'
                          : isDone
                          ? 'border-status-ok/40 bg-status-ok/10 hover:border-sage'
                          : 'border-ivory-border/70 bg-ivory-elevated/40 opacity-80 hover:opacity-100 hover:border-sage/60'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-sage-dark">
                        <span>Step {st.order}</span>
                        {isDone ? (
                          <CheckCircle2 className="h-4 w-4 text-status-ok" />
                        ) : isCurrent || isHighlighted ? (
                          <Sparkles className="h-4 w-4 text-sage" />
                        ) : null}
                      </div>
                      <div className="mt-1.5 text-sm font-bold text-sage-deep leading-snug">{st.shortLabel}</div>
                      <div className="mt-0.5 text-[11px] text-sage">{st.legalRef}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Role-Gated Action Box */}
            <div className="rounded-2xl border border-sage/40 bg-ivory-elevated p-5">
              {nextStageMeta ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wide text-sage">Next Department Step</div>
                      <div className="mt-0.5 text-base font-bold text-sage-deep">
                        Step {nextStageMeta.order}: {nextStageMeta.label}
                      </div>
                    </div>
                    <span className="rounded-full border border-ivory-border bg-[#fafbf3] px-3 py-1 text-xs font-semibold text-sage-dark">
                      Your Portal: {activeRole.shortTitle}
                    </span>
                  </div>

                  {canAdvance ? (
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <input
                        type="text"
                        value={remark}
                        onChange={(e) => setRemark(e.target.value)}
                        placeholder="Add your department review/order note..."
                        className="flex-1 rounded-xl border border-ivory-border bg-[#fafbf3] px-4 py-2.5 text-sm text-sage-deep placeholder:text-sage/70 focus:border-sage focus:outline-none"
                      />
                      <button
                        onClick={handleAdvance}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-sage px-5 py-2.5 text-sm font-semibold text-[#fafbf3] shadow-sm transition hover:bg-sage-muted"
                      >
                        Approve & Advance
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-status-warn/40 bg-status-warn/10 p-3.5">
                      <div className="text-xs sm:text-sm text-sage-deep">
                        <strong>Portal Restricted:</strong> Step {nextStageMeta.order} must be approved by{' '}
                        <strong>{neededRole.shortTitle}</strong>. Log in to their portal (password: <code>1234</code>).
                      </div>
                      <button
                        onClick={onRequestSwitchPortal}
                        className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-sage px-4 py-2 text-xs font-semibold text-[#fafbf3] hover:bg-sage-muted"
                      >
                        <Lock className="h-3.5 w-3.5" />
                        Switch Portal Login
                      </button>
                    </div>
                  )}

                  {activeRole.canDisburse &&
                    selectedProject.compensationPaidCr < selectedProject.compensationAssessedCr && (
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ivory-border/70 pt-3">
                        <span className="text-sm text-sage-dark">
                          Remaining payout due: ₹
                          {(selectedProject.compensationAssessedCr - selectedProject.compensationPaidCr).toFixed(1)} Cr
                        </span>
                        <button
                          onClick={() => onDisburseBatch(selectedProject.id, 50)}
                          className="rounded-xl border border-status-ok/40 bg-status-ok/15 px-4 py-2 text-sm font-semibold text-status-ok hover:bg-status-ok/25"
                        >
                          Pay ₹50 Cr Batch Now
                        </button>
                      </div>
                    )}
                </div>
              ) : (
                <div className="flex items-center gap-2.5 text-sm font-semibold text-status-ok">
                  <CheckCircle2 className="h-5 w-5" />
                  All 8 steps are complete! Land possession has been handed over.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Hardcoded 4-Phase & 8-Step Legal Guide */}
        <div className="lg:col-span-4">
          <WorkflowPhaseGuide
            project={selectedProject}
            highlightedStageId={highlightedStageId}
            onSelectStage={(stageId) =>
              setInspectedStage(stageId === selectedProject.stage ? null : stageId)
            }
            onResetToProjectStage={() => setInspectedStage(null)}
          />
        </div>
      </div>
    </div>
  );
};
