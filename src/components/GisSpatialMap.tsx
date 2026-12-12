import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Crosshair,
  MapPin,
  Navigation,
  Plus,
  Radio,
  ShieldAlert,
} from 'lucide-react';
import { AcquisitionProject, LandParcel, RoleDefinition } from '../types/nlams';
import { getStageMeta } from '../data/nlamsData';
import { computeProjectConsequences, INDIA_OUTLINE_PATH } from '../utils/geoHelpers';

interface GisSpatialMapProps {
  projects: AcquisitionProject[];
  parcels: LandParcel[];
  selectedState: string;
  activeRole: RoleDefinition;
  onVerifyParcel: (parcelId: string, pillars: number) => void;
  onAddGeoParcel: (parcel: LandParcel) => void;
  onOpenNewProposal: () => void;
  onInspectProjectWorkflow: (project: AcquisitionProject) => void;
}

export const GisSpatialMap: React.FC<GisSpatialMapProps> = ({
  projects,
  parcels,
  selectedState,
  activeRole,
  onVerifyParcel,
  onAddGeoParcel,
  onOpenNewProposal,
  onInspectProjectWorkflow,
}) => {
  const [mapMode, setMapMode] = useState<'national' | 'cadastral'>('national');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id ?? '');
  const [selectedParcelId, setSelectedParcelId] = useState<string>(parcels[0]?.id ?? '');
  const [geoFormOpen, setGeoFormOpen] = useState(false);

  const [surveyNo, setSurveyNo] = useState('');
  const [village, setVillage] = useState('');
  const [latInput, setLatInput] = useState('19.8672');
  const [lngInput, setLngInput] = useState('72.7610');
  const [areaHa, setAreaHa] = useState('15');

  const visibleProjects = useMemo(() => {
    if (selectedState === 'All States & UTs') return projects;
    return projects.filter((p) => p.state === selectedState);
  }, [projects, selectedState]);

  const visibleParcels = useMemo(() => {
    if (selectedState === 'All States & UTs') return parcels;
    return parcels.filter((pcl) => pcl.state === selectedState);
  }, [parcels, selectedState]);

  const activeProject =
    projects.find((p) => p.id === selectedProjectId) ?? visibleProjects[0] ?? projects[0];
  const activeStageMeta = activeProject ? getStageMeta(activeProject.stage) : null;
  const selectedParcel =
    parcels.find((p) => p.id === selectedParcelId) ?? visibleParcels[0] ?? parcels[0];

  const activeProjectConsequences = useMemo(
    () => (activeProject ? computeProjectConsequences(activeProject) : null),
    [activeProject]
  );

  const getParcelFill = (pcl: LandParcel) => {
    if (pcl.litigationFlag) return 'rgba(180, 95, 72, 0.32)';
    if (pcl.stage === 'POSSESSION_HANDED') return 'rgba(74, 124, 89, 0.36)';
    return 'rgba(120, 149, 117, 0.34)';
  };

  const handleUseBrowserGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatInput(pos.coords.latitude.toFixed(4));
        setLngInput(pos.coords.longitude.toFixed(4));
      },
      () => {
        setLatInput('20.5937');
        setLngInput('78.9629');
      }
    );
  };

  const handleGeoTagSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!surveyNo.trim() || !village.trim()) return;
    const targetProject = activeProject ?? projects[0];
    const cx = 90 + ((parcels.length * 73) % 320);
    const cy = 95 + ((parcels.length * 59) % 230);
    const points = `${cx - 38},${cy - 28} ${cx + 42},${cy - 22} ${cx + 34},${cy + 32} ${cx - 44},${cy + 26}`;
    const newParcel: LandParcel = {
      id: `pcl-${Date.now()}`,
      projectId: targetProject.id,
      surveyNo: surveyNo.trim(),
      village: village.trim(),
      taluka: targetProject.district,
      district: targetProject.district,
      state: targetProject.state,
      landType: 'Agricultural',
      areaProposedHa: parseFloat(areaHa) || 15,
      areaAcquiredHa: 0,
      stage: 'SEC11_NOTIFIED',
      compensationAssessedCr: Number(((parseFloat(areaHa) || 15) * 1.8).toFixed(1)),
      compensationDisbursedCr: 0,
      affectedFamilies: 18,
      displacedFamilies: 4,
      resettledFamilies: 0,
      lat: parseFloat(latInput) || 20.12,
      lng: parseFloat(lngInput) || 75.43,
      cadastralPoints: points,
      centroidX: cx,
      centroidY: cy,
      litigationFlag: false,
      fieldVerified: true,
      boundaryPillars: 12,
      lastVerifiedBy: activeRole.shortTitle,
      lastVerifiedAt: 'Just now',
    };
    onAddGeoParcel(newParcel);
    setSelectedParcelId(newParcel.id);
    setSurveyNo('');
    setVillage('');
    setGeoFormOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Clean Header */}
      <div className="flex flex-col gap-4 rounded-3xl border border-ivory-border bg-ivory-surface p-6 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl font-bold text-sage-deep">Interactive Indian Land Map (GIS)</h2>
          <p className="mt-1 text-sm text-sage-dark">
            View live project landmarks across India, inspect departmental consequences, or verify survey plots.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-2xl border border-ivory-border bg-ivory-elevated p-1">
            <button
              onClick={() => setMapMode('national')}
              className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition ${
                mapMode === 'national' ? 'bg-sage text-[#fafbf3]' : 'text-sage-dark hover:bg-ivory-wash'
              }`}
            >
              India Map ({visibleProjects.length})
            </button>
            <button
              onClick={() => setMapMode('cadastral')}
              className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition ${
                mapMode === 'cadastral' ? 'bg-sage text-[#fafbf3]' : 'text-sage-dark hover:bg-ivory-wash'
              }`}
            >
              Plot Map ({visibleParcels.length})
            </button>
          </div>

          {activeRole.canSubmitProposal && (
            <button
              onClick={onOpenNewProposal}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-sage px-4 py-2.5 text-sm font-semibold text-[#fafbf3] shadow-sm hover:bg-sage-muted"
            >
              <Plus className="h-4 w-4" />
              Pin Landmark
            </button>
          )}
          {activeRole.canVerifyField && (
            <button
              onClick={() => {
                setMapMode('cadastral');
                setGeoFormOpen((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-sage px-4 py-2.5 text-sm font-semibold text-[#fafbf3] shadow-sm hover:bg-sage-muted"
            >
              <Plus className="h-4 w-4" />
              Add Survey Plot
            </button>
          )}
        </div>
      </div>

      {/* Map + Live Inspector */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-3xl border border-ivory-border bg-ivory-surface p-5 shadow-card">
          <div className="overflow-hidden rounded-2xl border border-ivory-border bg-[#ecefd9]">
            {mapMode === 'national' ? (
              <svg viewBox="0 0 600 570" className="h-[400px] sm:h-[450px] w-full select-none">
                <rect width="600" height="570" fill="#ecefd9" />
                <path
                  d={INDIA_OUTLINE_PATH}
                  fill="#f4f6e8"
                  stroke="#789575"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                {visibleProjects.map((proj) => {
                  const pct = Math.round((proj.acquiredHa / proj.proposedHa) * 100);
                  const isSelected = activeProject?.id === proj.id;
                  const isNew = proj.stage === 'PROPOSAL_SUBMITTED';
                  const fill = isNew
                    ? '#b58438'
                    : proj.riskLevel === 'High'
                    ? '#b45f48'
                    : proj.riskLevel === 'Moderate'
                    ? '#b58438'
                    : '#4a7c59';
                  return (
                    <g
                      key={proj.id}
                      onClick={() => {
                        setSelectedProjectId(proj.id);
                        const match = parcels.find((pcl) => pcl.projectId === proj.id);
                        if (match) setSelectedParcelId(match.id);
                      }}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={proj.mapX}
                        cy={proj.mapY}
                        r={isSelected ? '18' : '12'}
                        fill={fill}
                        fillOpacity={isSelected ? '0.28' : '0.18'}
                      />
                      <circle
                        cx={proj.mapX}
                        cy={proj.mapY}
                        r={isSelected ? '8.5' : '6.5'}
                        fill={fill}
                        stroke={isSelected ? '#2d3d2b' : '#fafbf3'}
                        strokeWidth={isSelected ? '2.5' : '1.8'}
                      />
                      <text x={proj.mapX + 11} y={proj.mapY + 4} fontSize="10" fontWeight="700" fill="#2d3d2b">
                        {proj.landmarkName ? proj.landmarkName.split('/')[0].trim() : proj.state} ({pct}%)
                      </text>
                    </g>
                  );
                })}
              </svg>
            ) : (
              <svg viewBox="0 0 520 395" className="h-[400px] sm:h-[450px] w-full select-none">
                <defs>
                  <pattern id="simple-grid" width="26" height="26" patternUnits="userSpaceOnUse">
                    <path d="M 26 0 L 0 0 0 26" fill="none" stroke="#d5dab8" strokeWidth="0.6" />
                  </pattern>
                </defs>
                <rect width="520" height="395" fill="url(#simple-grid)" />

                <path
                  d="M 25,215 Q 245,165 495,210"
                  fill="none"
                  stroke="rgba(120, 149, 117, 0.22)"
                  strokeWidth="36"
                  strokeLinecap="round"
                />

                {visibleParcels.map((pcl) => {
                  const active = selectedParcel?.id === pcl.id;
                  return (
                    <g
                      key={pcl.id}
                      onClick={() => setSelectedParcelId(pcl.id)}
                      className="cursor-pointer"
                    >
                      <polygon
                        points={pcl.cadastralPoints}
                        fill={getParcelFill(pcl)}
                        stroke={active ? '#2d3d2b' : '#5c7859'}
                        strokeWidth={active ? 2.8 : 1.5}
                      />
                      <circle
                        cx={pcl.centroidX}
                        cy={pcl.centroidY}
                        r={active ? 6 : 4.5}
                        fill={pcl.litigationFlag ? '#b45f48' : '#2d3d2b'}
                        stroke="#fafbf3"
                        strokeWidth="1.5"
                      />
                      <text
                        x={pcl.centroidX}
                        y={pcl.centroidY - 11}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="700"
                        fill="#2d3d2b"
                      >
                        {pcl.surveyNo}
                      </text>
                      <text
                        x={pcl.centroidX}
                        y={pcl.centroidY + 18}
                        textAnchor="middle"
                        fontSize="9"
                        fill="#485f46"
                      >
                        {pcl.village}
                      </text>
                    </g>
                  );
                })}
              </svg>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-5 text-xs font-medium text-sage-dark">
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-status-ok" /> On Track / Handed Over
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-status-warn" /> New Proposal / In Progress
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-status-alert" /> High Risk / Dispute
            </span>
          </div>
        </div>

        {/* Right: Project Consequences Card (India Map) OR Plot Details Card (Plot Map) */}
        <div className="lg:col-span-5 space-y-5">
          {mapMode === 'national' && activeProject && activeProjectConsequences && (
            <div className="rounded-3xl border border-ivory-border bg-ivory-surface p-6 shadow-card space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-ivory-border pb-4">
                <div>
                  <span className="text-xs font-semibold text-sage">
                    {activeProject.state} • {activeProject.sector}
                  </span>
                  <h3 className="mt-0.5 text-xl font-bold text-sage-deep">{activeProject.name}</h3>
                  <p className="mt-1 text-xs font-mono text-sage">
                    Pin: {activeProject.lat.toFixed(2)}° N, {activeProject.lng.toFixed(2)}° E • Step{' '}
                    {getStageMeta(activeProject.stage).order}/8 ({getStageMeta(activeProject.stage).shortLabel})
                  </p>
                </div>
                <span
                  className={`shrink-0 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                    activeProjectConsequences.severity === 'High'
                      ? 'bg-status-alert/15 text-status-alert'
                      : activeProjectConsequences.severity === 'Moderate'
                      ? 'bg-status-warn/15 text-status-warn'
                      : 'bg-status-ok/15 text-status-ok'
                  }`}
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {activeProjectConsequences.severity} Impact
                </span>
              </div>

              {/* Consequences Breakdown */}
              <div className="space-y-3 text-xs sm:text-sm">
                <div className="rounded-2xl border border-ivory-border bg-ivory-elevated p-3.5">
                  <div className="font-bold text-sage-deep">Social Consequence</div>
                  <p className="mt-1 text-sage-dark">{activeProjectConsequences.socialImpact}</p>
                </div>
                <div className="rounded-2xl border border-ivory-border bg-ivory-elevated p-3.5">
                  <div className="font-bold text-sage-deep">Financial Consequence</div>
                  <p className="mt-1 text-sage-dark">{activeProjectConsequences.financialImpact}</p>
                </div>
                <div className="rounded-2xl border border-ivory-border bg-ivory-elevated p-3.5">
                  <div className="font-bold text-sage-deep">Land & Clearance Consequence</div>
                  <p className="mt-1 text-sage-dark">{activeProjectConsequences.environmentalImpact}</p>
                </div>
                <div className="rounded-2xl border border-sage/35 bg-[#f6f7ea] p-3.5">
                  <div className="font-bold text-sage-deep">Action for Departments</div>
                  <p className="mt-1 text-sage-dark">{activeProjectConsequences.departmentalAction}</p>
                </div>
                {activeStageMeta && (
                  <div className="rounded-2xl border border-sage border-l-4 border-l-sage bg-[#fafbf3] p-3.5 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-sage">
                        {activeStageMeta.phaseTitle}
                      </span>
                      <span className="rounded-full bg-sage px-2 py-0.5 text-[10px] font-bold text-[#fafbf3]">
                        Step {activeStageMeta.order}: {activeStageMeta.shortLabel}
                      </span>
                    </div>
                    <p className="text-xs text-sage-deep leading-relaxed">
                      <strong>What happens:</strong> {activeStageMeta.whatHappens}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  onClick={() => onInspectProjectWorkflow(activeProject)}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-sage py-3 px-4 text-sm font-semibold text-[#fafbf3] shadow-sm hover:bg-sage-muted"
                >
                  Open Project Steps
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setMapMode('cadastral')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-ivory-border bg-ivory-elevated px-4 py-3 text-sm font-semibold text-sage-deep hover:border-sage"
                >
                  View Plots
                </button>
              </div>
            </div>
          )}

          {mapMode === 'cadastral' && selectedParcel && (
            <div className="rounded-3xl border border-ivory-border bg-ivory-surface p-6 shadow-card space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-ivory-border pb-4">
                <div>
                  <div className="text-xs font-semibold text-sage">Selected Land Plot</div>
                  <h3 className="mt-0.5 text-xl font-bold text-sage-deep">{selectedParcel.surveyNo}</h3>
                  <p className="text-sm text-sage-dark">
                    {selectedParcel.village}, {selectedParcel.state}
                  </p>
                </div>
                {selectedParcel.litigationFlag ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-status-alert/15 px-3 py-1 text-xs font-semibold text-status-alert">
                    <ShieldAlert className="h-3.5 w-3.5" /> Dispute
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-status-ok/15 px-3 py-1 text-xs font-semibold text-status-ok">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Clear
                  </span>
                )}
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-sage">Area Acquired</span>
                  <span className="font-bold text-sage-deep">
                    {selectedParcel.areaAcquiredHa} / {selectedParcel.areaProposedHa} Ha
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sage">Stage</span>
                  <span className="font-bold text-sage-deep">{getStageMeta(selectedParcel.stage).shortLabel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sage">Paid Amount</span>
                  <span className="font-bold text-sage-deep">
                    ₹{selectedParcel.compensationDisbursedCr} / ₹{selectedParcel.compensationAssessedCr} Cr
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sage">GPS Coordinates</span>
                  <span className="font-mono text-xs font-semibold text-sage-deep">
                    {selectedParcel.lat.toFixed(4)}° N, {selectedParcel.lng.toFixed(4)}° E
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sage">Field Status</span>
                  <span className="font-semibold text-sage-deep">{selectedParcel.lastVerifiedBy}</span>
                </div>
              </div>

              <button
                onClick={() => onVerifyParcel(selectedParcel.id, selectedParcel.boundaryPillars || 12)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-sage py-3 text-sm font-semibold text-[#fafbf3] shadow-sm transition hover:bg-sage-muted"
              >
                <Radio className="h-4 w-4" />
                {selectedParcel.fieldVerified ? 'Re-Verify GPS Location' : 'Verify Plot on Site'}
              </button>
            </div>
          )}

          {geoFormOpen && mapMode === 'cadastral' && (
            <form
              onSubmit={handleGeoTagSubmit}
              className="rounded-3xl border border-sage bg-ivory-surface p-5 shadow-card space-y-3.5 text-sm"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-sage-deep flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-sage" />
                  Pin New Survey Plot
                </h4>
                <button
                  type="button"
                  onClick={handleUseBrowserGps}
                  className="inline-flex items-center gap-1 rounded-xl border border-ivory-border bg-ivory-elevated px-3 py-1 text-xs font-semibold text-sage-dark"
                >
                  <Crosshair className="h-3.5 w-3.5 text-sage" />
                  Use My GPS
                </button>
              </div>
              <input
                required
                value={surveyNo}
                onChange={(e) => setSurveyNo(e.target.value)}
                placeholder="Plot / Survey Number"
                className="w-full rounded-xl border border-ivory-border bg-ivory-elevated px-3.5 py-2 text-sage-deep"
              />
              <input
                required
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                placeholder="Village Name"
                className="w-full rounded-xl border border-ivory-border bg-ivory-elevated px-3.5 py-2 text-sage-deep"
              />
              <input
                type="number"
                step="0.1"
                value={areaHa}
                onChange={(e) => setAreaHa(e.target.value)}
                placeholder="Area (Hectares)"
                className="w-full rounded-xl border border-ivory-border bg-ivory-elevated px-3.5 py-2 text-sage-deep"
              />
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-sage py-2.5 font-semibold text-[#fafbf3] hover:bg-sage-muted"
              >
                <Navigation className="h-4 w-4" />
                Save Plot to Map
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
