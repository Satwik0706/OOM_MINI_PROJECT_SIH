import React, { useMemo, useState } from 'react';
import { AlertTriangle, MapPin, Sparkles, X } from 'lucide-react';
import { AcquisitionProject, ProjectSector } from '../types/nlams';
import { INDIAN_STATES, WORKFLOW_STAGES } from '../data/nlamsData';
import {
  computeProjectConsequences,
  INDIA_LANDMARKS,
  INDIA_OUTLINE_PATH,
  mapSvgCoordsToIndiaLocation,
} from '../utils/geoHelpers';

interface LandmarkProposalModalProps {
  existingProjects: AcquisitionProject[];
  creatorName: string;
  onClose: () => void;
  onSubmitProposal: (project: AcquisitionProject) => void;
}

const SECTORS: ProjectSector[] = [
  'Highways',
  'Railways',
  'Industrial Corridor',
  'Renewable Energy',
  'Irrigation',
  'Urban Development',
];

export const LandmarkProposalModal: React.FC<LandmarkProposalModalProps> = ({
  existingProjects,
  creatorName,
  onClose,
  onSubmitProposal,
}) => {
  const [name, setName] = useState('');
  const [sector, setSector] = useState<ProjectSector>('Highways');
  const [state, setState] = useState('Maharashtra');
  const [district, setDistrict] = useState('Nagpur');
  const [landmarkName, setLandmarkName] = useState('Nagpur Logistics Hub');
  const [proposedHa, setProposedHa] = useState('180');
  const [estCompCr, setEstCompCr] = useState('420');
  const [affectedFamilies, setAffectedFamilies] = useState('340');
  const [pinX, setPinX] = useState(278);
  const [pinY, setPinY] = useState(342);
  const [lat, setLat] = useState(21.15);
  const [lng, setLng] = useState(79.09);
  const [zoneNote, setZoneNote] = useState('Central rail-road junction • Agricultural plots');

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const scaleX = 600 / rect.width;
    const scaleY = 570 / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    const mapped = mapSvgCoordsToIndiaLocation(x, y);
    setPinX(mapped.mapX);
    setPinY(mapped.mapY);
    setLat(mapped.lat);
    setLng(mapped.lng);
    setState(mapped.nearest.state);
    setDistrict(mapped.nearest.district);
    setLandmarkName(mapped.nearest.name);
    setZoneNote(mapped.nearest.zoneNote);
  };

  const selectPresetLandmark = (lm: (typeof INDIA_LANDMARKS)[number]) => {
    setPinX(lm.mapX);
    setPinY(lm.mapY);
    setLat(lm.lat);
    setLng(lm.lng);
    setState(lm.state);
    setDistrict(lm.district);
    setLandmarkName(lm.name);
    setZoneNote(lm.zoneNote);
  };

  const haNum = Math.max(1, parseFloat(proposedHa) || 100);
  const compNum = Math.max(1, parseFloat(estCompCr) || 200);
  const famNum = Math.max(1, parseInt(affectedFamilies, 10) || 120);
  const dispNum = Math.round(famNum * 0.28);

  const previewConsequences = useMemo(
    () =>
      computeProjectConsequences({
        proposedHa: haNum,
        compensationAssessedCr: compNum,
        compensationPaidCr: 0,
        affectedFamilies: famNum,
        displacedFamilies: dispNum,
        rrCompletedFamilies: 0,
        sector,
        state,
        stage: 'PROPOSAL_SUBMITTED',
        riskLevel: dispNum > 300 ? 'Moderate' : 'Low',
        riskReason: zoneNote,
      }),
    [haNum, compNum, famNum, dispNum, sector, state, zoneNote]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const stateCode = state.slice(0, 2).toUpperCase();
    const created: AcquisitionProject = {
      id: `proj-${Date.now()}`,
      code: `NLAMS-${stateCode}-2026-${String(existingProjects.length + 1).padStart(3, '0')}`,
      name: name.trim(),
      sector,
      ministry: 'Client Infrastructure Proposal',
      implementingAgency: creatorName,
      state,
      district: district.trim() || 'District HQ',
      corridorTag: landmarkName,
      stage: 'PROPOSAL_SUBMITTED',
      proposedHa: haNum,
      notifiedHa: 0,
      acquiredHa: 0,
      possessionHa: 0,
      notificationsSec11: 0,
      notificationsSec19: 0,
      awardsDeclaredCount: 0,
      compensationAssessedCr: compNum,
      compensationPaidCr: 0,
      affectedFamilies: famNum,
      displacedFamilies: dispNum,
      rrCompletedFamilies: 0,
      rrProgressPct: 0,
      startDate: '2026-12-09',
      targetDate: '2028-09-30',
      timelineAdherencePct: 100,
      predictedDelayMonths: previewConsequences.severity === 'High' ? 2.5 : 0.5,
      riskLevel: previewConsequences.severity === 'High' ? 'Moderate' : 'Low',
      riskReason: zoneNote,
      lat,
      lng,
      mapX: pinX,
      mapY: pinY,
      landmarkName,
      createdBy: creatorName,
      milestones: WORKFLOW_STAGES.map((s, idx) => ({
        stage: s.id,
        plannedDate: '2027-08-30',
        actualDate: idx === 0 ? '2026-12-09' : undefined,
        status: idx === 0 ? 'Completed' : idx === 1 ? 'In Progress' : 'Upcoming',
      })),
    };
    onSubmitProposal(created);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2d3d2b]/50 p-3 sm:p-5 backdrop-blur-sm overflow-y-auto">
      <div className="my-auto w-full max-w-5xl rounded-3xl border border-ivory-border bg-ivory-surface p-5 sm:p-7 shadow-elevated">
        <div className="flex items-center justify-between border-b border-ivory-border pb-4">
          <div>
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-sage-deep">
              Pin New Project Landmark on India Map
            </h3>
            <p className="text-xs sm:text-sm text-sage-dark">
              Click anywhere on the India Map (or select a landmark) to locate your project and preview its consequences for other departments.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-sage hover:bg-ivory-wash"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleCreate} className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Interactive India Map Landmark Picker */}
          <div className="lg:col-span-6 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-sage-deep">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-sage" />
                Click Map to Drop Landmark Pin
              </span>
              <span className="font-mono text-sage">
                {lat.toFixed(2)}° N, {lng.toFixed(2)}° E
              </span>
            </div>

            <div className="overflow-hidden rounded-2xl border border-ivory-border bg-[#ecefd9]">
              <svg
                viewBox="0 0 600 570"
                onClick={handleSvgClick}
                className="h-[320px] sm:h-[360px] w-full cursor-crosshair select-none"
              >
                <rect width="600" height="570" fill="#ecefd9" />
                <path
                  d={INDIA_OUTLINE_PATH}
                  fill="#f4f6e8"
                  stroke="#789575"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />

                {/* Existing Projects (Muted Dots) */}
                {existingProjects.map((p) => (
                  <circle
                    key={p.id}
                    cx={p.mapX}
                    cy={p.mapY}
                    r="4"
                    fill="#9bb398"
                    opacity="0.7"
                  />
                ))}

                {/* Clickable Landmark Hotspots */}
                {INDIA_LANDMARKS.map((lm) => (
                  <g
                    key={lm.name}
                    onClick={(ev) => {
                      ev.stopPropagation();
                      selectPresetLandmark(lm);
                    }}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={lm.mapX}
                      cy={lm.mapY}
                      r="5.5"
                      fill="#ffffff"
                      stroke="#789575"
                      strokeWidth="1.8"
                    />
                    <text
                      x={lm.mapX + 8}
                      y={lm.mapY + 3}
                      fontSize="9"
                      fontWeight="600"
                      fill="#485f46"
                    >
                      {lm.name.split('/')[0].trim()}
                    </text>
                  </g>
                ))}

                {/* Active Dropped Landmark Pin */}
                <g>
                  <circle cx={pinX} cy={pinY} r="18" fill="#4a7c59" fillOpacity="0.22" />
                  <circle cx={pinX} cy={pinY} r="8" fill="#2d3d2b" stroke="#fafbf3" strokeWidth="2.5" />
                  <text
                    x={pinX}
                    y={pinY - 14}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="800"
                    fill="#2d3d2b"
                  >
                    ★ NEW PIN ({state})
                  </text>
                </g>
              </svg>
            </div>

            <div className="rounded-xl border border-ivory-border bg-ivory-elevated px-3.5 py-2.5 text-xs text-sage-dark">
              Selected Zone: <strong className="text-sage-deep">{landmarkName}</strong> — {zoneNote}
            </div>
          </div>

          {/* Right: Simple Details & Live Consequences Preview */}
          <div className="lg:col-span-6 space-y-4 text-sm">
            <div>
              <label className="font-semibold text-sage-deep">Project Name *</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Nagpur–Wardha High-Speed Freight Spur"
                className="mt-1 w-full rounded-xl border border-ivory-border bg-ivory-elevated px-3.5 py-2.5 text-sage-deep focus:border-sage focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-sage-deep">Project Type</label>
                <select
                  value={sector}
                  onChange={(e) => setSector(e.target.value as ProjectSector)}
                  className="mt-1 w-full rounded-xl border border-ivory-border bg-ivory-elevated px-3 py-2 text-sage-deep"
                >
                  {SECTORS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold text-sage-deep">State</label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-ivory-border bg-ivory-elevated px-3 py-2 text-sage-deep"
                >
                  {INDIAN_STATES.filter((s) => s !== 'All States & UTs').map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="font-semibold text-sage-deep">Land (Ha)</label>
                <input
                  type="number"
                  min="1"
                  value={proposedHa}
                  onChange={(e) => setProposedHa(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-ivory-border bg-ivory-elevated px-3 py-2 text-sage-deep"
                />
              </div>
              <div>
                <label className="font-semibold text-sage-deep">Budget (₹ Cr)</label>
                <input
                  type="number"
                  min="1"
                  value={estCompCr}
                  onChange={(e) => setEstCompCr(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-ivory-border bg-ivory-elevated px-3 py-2 text-sage-deep"
                />
              </div>
              <div>
                <label className="font-semibold text-sage-deep">Families</label>
                <input
                  type="number"
                  min="1"
                  value={affectedFamilies}
                  onChange={(e) => setAffectedFamilies(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-ivory-border bg-ivory-elevated px-3 py-2 text-sage-deep"
                />
              </div>
            </div>

            {/* Live Consequences Preview */}
            <div className="rounded-2xl border border-sage/40 bg-ivory-elevated p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sage-deep">
                  <Sparkles className="h-3.5 w-3.5 text-sage" />
                  Live Consequences Preview
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    previewConsequences.severity === 'High'
                      ? 'bg-status-alert/15 text-status-alert'
                      : previewConsequences.severity === 'Moderate'
                      ? 'bg-status-warn/15 text-status-warn'
                      : 'bg-status-ok/15 text-status-ok'
                  }`}
                >
                  <AlertTriangle className="h-3 w-3" />
                  {previewConsequences.severity} Impact
                </span>
              </div>
              <p className="text-xs text-sage-dark">
                <strong>Social:</strong> {previewConsequences.socialImpact}
              </p>
              <p className="text-xs text-sage-dark">
                <strong>Financial:</strong> {previewConsequences.financialImpact}
              </p>
              <p className="text-xs text-sage-dark">
                <strong>Spatial/Env:</strong> {previewConsequences.environmentalImpact}
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-ivory-border bg-ivory-elevated px-4 py-2.5 font-semibold text-sage-dark"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-sage px-5 py-2.5 font-semibold text-[#fafbf3] shadow-sm hover:bg-sage-muted"
              >
                Pin Project & Notify Departments
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
