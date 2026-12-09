import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  IndianRupee,
  Landmark,
  Lock,
  MapPin,
  Plus,
  Users,
} from 'lucide-react';
import { AcquisitionProject, ProjectSector, RoleDefinition } from '../types/nlams';
import { getStageMeta } from '../data/nlamsData';

interface NationalDashboardProps {
  projects: AcquisitionProject[];
  selectedState: string;
  activeRole: RoleDefinition;
  loggedInName: string;
  onSelectProject: (project: AcquisitionProject) => void;
  onNavigate: (tab: string) => void;
  onOpenNewProposal: () => void;
  onRequestSwitchPortal: () => void;
}

const SECTOR_PILLS: ('All' | ProjectSector)[] = [
  'All',
  'Highways',
  'Railways',
  'Industrial Corridor',
  'Renewable Energy',
  'Urban Development',
  'Irrigation',
];

export const NationalDashboard: React.FC<NationalDashboardProps> = ({
  projects,
  selectedState,
  activeRole,
  loggedInName,
  onSelectProject,
  onNavigate,
  onOpenNewProposal,
  onRequestSwitchPortal,
}) => {
  const [sectorFilter, setSectorFilter] = useState<'All' | ProjectSector>('All');

  const stateFiltered = useMemo(() => {
    if (selectedState === 'All States & UTs') return projects;
    return projects.filter((p) => p.state === selectedState);
  }, [projects, selectedState]);

  const filtered = useMemo(() => {
    if (sectorFilter === 'All') return stateFiltered;
    return stateFiltered.filter((p) => p.sector === sectorFilter);
  }, [stateFiltered, sectorFilter]);

  const pendingForRole = useMemo(() => {
    if (activeRole.id === 'STATE_NODAL') {
      return stateFiltered.filter(
        (p) => p.stage === 'PROPOSAL_SUBMITTED' || p.stage === 'DIGITAL_SCRUTINY'
      );
    }
    if (activeRole.id === 'DISTRICT_CALA') {
      return stateFiltered.filter(
        (p) =>
          p.stage === 'SEC11_NOTIFIED' ||
          p.stage === 'SEC19_DECLARED' ||
          p.stage === 'AWARD_DECLARED' ||
          p.stage === 'COMPENSATION_DISBURSED' ||
          p.stage === 'RR_IN_PROGRESS'
      );
    }
    if (activeRole.id === 'FIELD_SURVEYOR') {
      return stateFiltered.filter((p) => p.stage !== 'POSSESSION_HANDED');
    }
    if (activeRole.id === 'CENTRAL_MINISTRY') {
      return stateFiltered.filter((p) => p.riskLevel !== 'Low');
    }
    return stateFiltered.filter((p) => p.stage === 'PROPOSAL_SUBMITTED');
  }, [stateFiltered, activeRole.id]);

  const totals = useMemo(() => {
    return filtered.reduce(
      (acc, p) => {
        acc.proposedHa += p.proposedHa;
        acc.acquiredHa += p.acquiredHa;
        acc.possessionHa += p.possessionHa;
        acc.sec11 += p.notificationsSec11;
        acc.sec19 += p.notificationsSec19;
        acc.awards += p.awardsDeclaredCount;
        acc.compAssessed += p.compensationAssessedCr;
        acc.compPaid += p.compensationPaidCr;
        acc.affected += p.affectedFamilies;
        acc.displaced += p.displacedFamilies;
        acc.rrDone += p.rrCompletedFamilies;
        return acc;
      },
      {
        proposedHa: 0,
        acquiredHa: 0,
        possessionHa: 0,
        sec11: 0,
        sec19: 0,
        awards: 0,
        compAssessed: 0,
        compPaid: 0,
        affected: 0,
        displaced: 0,
        rrDone: 0,
      }
    );
  }, [filtered]);

  const acquiredPct = totals.proposedHa ? Math.round((totals.acquiredHa / totals.proposedHa) * 100) : 0;
  const compPct = totals.compAssessed ? Math.round((totals.compPaid / totals.compAssessed) * 100) : 0;
  const rrPct = totals.displaced ? Math.round((totals.rrDone / totals.displaced) * 100) : 100;
  const onTrackCount = filtered.filter((p) => p.riskLevel === 'Low').length;

  return (
    <div className="space-y-7">
      {/* Portal Hero Banner */}
      <div className="rounded-3xl border border-ivory-border bg-gradient-to-br from-[#f6f7ea] to-[#ecf0d8] p-6 sm:p-8 shadow-card">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-ivory-border bg-[#fafbf3] px-3 py-1 text-xs font-semibold text-sage">
              <span className="h-2 w-2 rounded-full bg-status-ok" />
              {activeRole.id === 'PIA' ? 'Client / PIA Portal' : `${activeRole.shortTitle} Portal`} • Signed in as{' '}
              <span className="text-sage-deep">{loggedInName}</span>
            </div>
            <h2 className="mt-3 font-serif text-2xl sm:text-3xl font-bold tracking-tight text-sage-deep">
              Live National Land Acquisition Overview
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm sm:text-base text-sage-dark leading-relaxed">
              Every project pinned on the Indian Map and every approval across departments automatically updates these live metrics.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            {activeRole.canSubmitProposal ? (
              <button
                onClick={onOpenNewProposal}
                className="inline-flex items-center gap-2 rounded-2xl bg-sage px-5 py-3 text-sm font-semibold text-[#fafbf3] shadow-sm transition hover:bg-sage-muted"
              >
                <Plus className="h-4 w-4" />
                Pin New Proposal
              </button>
            ) : (
              <button
                onClick={onRequestSwitchPortal}
                className="inline-flex items-center gap-2 rounded-2xl border border-ivory-border bg-[#fafbf3] px-4 py-3 text-sm font-semibold text-sage-deep transition hover:border-sage"
              >
                <Lock className="h-4 w-4 text-sage" />
                Switch Portal
              </button>
            )}
            <button
              onClick={() => onNavigate('gis')}
              className="inline-flex items-center gap-2 rounded-2xl border border-ivory-border bg-[#fafbf3] px-5 py-3 text-sm font-semibold text-sage-deep transition hover:border-sage"
            >
              <MapPin className="h-4 w-4 text-sage" />
              Open India Map
            </button>
          </div>
        </div>
      </div>

      {/* Department Action Alert Strip */}
      {pendingForRole.length > 0 && (
        <div className="rounded-3xl border border-sage/40 bg-ivory-surface p-5 shadow-card flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-status-warn/15 text-status-warn">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-sage-deep">
                {pendingForRole.length} Project{pendingForRole.length > 1 ? 's' : ''} Awaiting{' '}
                {activeRole.id === 'PIA' ? 'Client / PIA Tracking' : `${activeRole.shortTitle} Review & Consequences`}
              </div>
              <p className="text-xs sm:text-sm text-sage-dark">
                Latest: <strong>{pendingForRole[0].name}</strong> ({pendingForRole[0].state} •{' '}
                {pendingForRole[0].proposedHa} Ha • {pendingForRole[0].affectedFamilies} families affected)
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              onSelectProject(pendingForRole[0]);
              onNavigate('workflow');
            }}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-2xl bg-sage px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#fafbf3] hover:bg-sage-muted"
          >
            Inspect Consequences
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 4 Crisp KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border border-ivory-border bg-ivory-surface p-5 sm:p-6 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-sage">Land Acquired</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-ivory-elevated border border-ivory-border text-sage">
              <Landmark className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-extrabold text-sage-deep">{acquiredPct}%</div>
          <p className="mt-1 text-sm text-sage-dark">
            {Math.round(totals.acquiredHa).toLocaleString('en-IN')} /{' '}
            {Math.round(totals.proposedHa).toLocaleString('en-IN')} Hectares
          </p>
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-ivory-wash">
            <div className="h-full rounded-full bg-sage transition-all duration-500" style={{ width: `${acquiredPct}%` }} />
          </div>
        </div>

        <div className="rounded-3xl border border-ivory-border bg-ivory-surface p-5 sm:p-6 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-sage">Money Paid (DBT)</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-ivory-elevated border border-ivory-border text-sage">
              <IndianRupee className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-extrabold text-sage-deep">
            ₹{Math.round(totals.compPaid).toLocaleString('en-IN')} Cr
          </div>
          <p className="mt-1 text-sm text-sage-dark">
            {compPct}% of ₹{Math.round(totals.compAssessed).toLocaleString('en-IN')} Cr assessed
          </p>
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-ivory-wash">
            <div className="h-full rounded-full bg-sage transition-all duration-500" style={{ width: `${compPct}%` }} />
          </div>
        </div>

        <div className="rounded-3xl border border-ivory-border bg-ivory-surface p-5 sm:p-6 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-sage">Families Resettled</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-ivory-elevated border border-ivory-border text-sage">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-extrabold text-sage-deep">{rrPct}%</div>
          <p className="mt-1 text-sm text-sage-dark">
            {totals.rrDone.toLocaleString('en-IN')} / {totals.displaced.toLocaleString('en-IN')} displaced (
            {totals.affected.toLocaleString('en-IN')} affected)
          </p>
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-ivory-wash">
            <div className="h-full rounded-full bg-sage transition-all duration-500" style={{ width: `${rrPct}%` }} />
          </div>
        </div>

        <div className="rounded-3xl border border-ivory-border bg-ivory-surface p-5 sm:p-6 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-sage">Awards & Timelines</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-ivory-elevated border border-ivory-border text-sage">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-extrabold text-sage-deep">{totals.awards} Awards</div>
          <p className="mt-1 text-sm text-sage-dark">
            {totals.sec11 + totals.sec19} notices • {onTrackCount}/{filtered.length} on track
          </p>
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-ivory-wash">
            <div
              className="h-full rounded-full bg-status-ok transition-all duration-500"
              style={{ width: `${filtered.length ? Math.round((onTrackCount / filtered.length) * 100) : 0}%` }}
            />
          </div>
        </div>
      </div>

      {/* Sector Pills & Live Project Cards */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3 className="font-serif text-xl font-bold text-sage-deep">
              Active Infrastructure Projects ({filtered.length})
            </h3>
            <p className="text-sm text-sage">Click any project to inspect its consequences and advance stages</p>
          </div>
          <button
            onClick={() => onNavigate('reports')}
            className="text-sm font-semibold text-sage hover:underline self-start sm:self-auto"
          >
            Reports & Study Tables →
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {SECTOR_PILLS.map((sec) => (
            <button
              key={sec}
              onClick={() => setSectorFilter(sec)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                sectorFilter === sec
                  ? 'bg-sage text-[#fafbf3] shadow-sm'
                  : 'border border-ivory-border bg-ivory-surface text-sage-dark hover:bg-ivory-wash'
              }`}
            >
              {sec === 'All' ? 'All Sectors' : sec}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((p) => {
            const stage = getStageMeta(p.stage);
            const landPct = Math.round((p.acquiredHa / p.proposedHa) * 100);
            const paidPct = p.compensationAssessedCr
              ? Math.round((p.compensationPaidCr / p.compensationAssessedCr) * 100)
              : 0;

            return (
              <div
                key={p.id}
                onClick={() => {
                  onSelectProject(p);
                  onNavigate('workflow');
                }}
                className="group cursor-pointer rounded-3xl border border-ivory-border bg-ivory-surface p-6 shadow-card transition hover:-translate-y-0.5 hover:border-sage hover:bg-ivory-elevated"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wide text-sage">
                      {p.state} • {p.sector} {p.landmarkName ? `• ${p.landmarkName}` : ''}
                    </span>
                    <h4 className="mt-1 text-lg font-bold text-sage-deep group-hover:text-sage-muted">
                      {p.name}
                    </h4>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                      p.stage === 'PROPOSAL_SUBMITTED'
                        ? 'bg-status-warn/15 text-status-warn'
                        : p.riskLevel === 'Low'
                        ? 'bg-status-ok/15 text-status-ok'
                        : p.riskLevel === 'Moderate'
                        ? 'bg-status-warn/15 text-status-warn'
                        : 'bg-status-alert/15 text-status-alert'
                    }`}
                  >
                    {p.stage === 'PROPOSAL_SUBMITTED'
                      ? 'New Proposal'
                      : p.riskLevel === 'Low'
                      ? 'On Track'
                      : `${p.riskLevel} Risk`}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3 rounded-2xl border border-ivory-border/70 bg-ivory-elevated p-3.5 text-center">
                  <div>
                    <div className="text-xs text-sage">Land</div>
                    <div className="mt-0.5 text-sm font-bold text-sage-deep">{landPct}%</div>
                  </div>
                  <div>
                    <div className="text-xs text-sage">Paid</div>
                    <div className="mt-0.5 text-sm font-bold text-sage-deep">{paidPct}%</div>
                  </div>
                  <div>
                    <div className="text-xs text-sage">R&R</div>
                    <div className="mt-0.5 text-sm font-bold text-sage-deep">{p.rrProgressPct}%</div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between pt-1">
                  <div className="flex items-center gap-2 text-sm font-medium text-sage-dark">
                    <CheckCircle2 className="h-4 w-4 text-sage" />
                    <span>
                      Step {stage.order}/8: <strong>{stage.shortLabel}</strong>
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-sage group-hover:translate-x-0.5 transition">
                    Consequences & Steps <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
