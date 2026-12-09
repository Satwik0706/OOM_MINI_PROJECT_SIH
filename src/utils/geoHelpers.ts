import { AcquisitionProject, LandParcel } from '../types/nlams';

export const INDIA_OUTLINE_PATH =
  'M 235,45 L 265,52 L 285,82 L 308,108 L 320,132 L 352,148 L 395,162 L 425,172 L 455,165 L 485,175 L 522,190 L 535,212 L 510,235 L 488,255 L 468,268 L 442,272 L 430,295 L 415,322 L 395,355 L 368,382 L 335,412 L 315,442 L 295,485 L 278,522 L 262,542 L 246,528 L 232,490 L 218,448 L 204,408 L 194,368 L 182,332 L 152,315 L 138,292 L 155,272 L 142,248 L 160,218 L 182,185 L 205,152 L 218,118 L 222,82 Z';

export interface IndiaLandmark {
  name: string;
  state: string;
  district: string;
  mapX: number;
  mapY: number;
  lat: number;
  lng: number;
  zoneNote: string;
}

export const INDIA_LANDMARKS: IndiaLandmark[] = [
  { name: 'Delhi NCR / Jewar', state: 'Uttar Pradesh', district: 'Gautam Buddha Nagar', mapX: 280, mapY: 185, lat: 28.13, lng: 77.61, zoneNote: 'High urban density • Higher R&R plot requirement' },
  { name: 'Bikaner Solar Belt', state: 'Rajasthan', district: 'Bikaner', mapX: 185, mapY: 195, lat: 28.50, lng: 72.79, zoneNote: 'Arid / Barren zone • Low displacement impact' },
  { name: 'Dholera / Ahmedabad', state: 'Gujarat', district: 'Ahmedabad', mapX: 165, mapY: 298, lat: 22.25, lng: 72.20, zoneNote: 'DMIC Industrial Belt • Fast revenue mutation' },
  { name: 'Mumbai / Palghar', state: 'Maharashtra', district: 'Palghar', mapX: 195, mapY: 365, lat: 19.70, lng: 72.77, zoneNote: 'Coastal & forest-fringe checks via PARIVESH' },
  { name: 'Nagpur Logistics Hub', state: 'Maharashtra', district: 'Nagpur', mapX: 278, mapY: 342, lat: 21.15, lng: 79.09, zoneNote: 'Central rail-road junction • Agricultural plots' },
  { name: 'Cuttack / Paradip', state: 'Odisha', district: 'Cuttack', mapX: 392, mapY: 348, lat: 20.46, lng: 85.88, zoneNote: 'River basin corridor • Seasonal survey window' },
  { name: 'Guwahati / Brahmaputra', state: 'Assam', district: 'Kamrup', mapX: 492, mapY: 222, lat: 26.14, lng: 91.74, zoneNote: 'Forest-fringe & bridge approach • SIA mandatory' },
  { name: 'Bengaluru / Tumakuru', state: 'Karnataka', district: 'Bengaluru Rural', mapX: 252, mapY: 482, lat: 13.20, lng: 77.40, zoneNote: 'Peri-urban belt • High circle rate & arbitration risk' },
  { name: 'Chennai / Hosur', state: 'Tamil Nadu', district: 'Krishnagiri', mapX: 282, mapY: 505, lat: 12.53, lng: 78.22, zoneNote: 'Industrial corridor • Strong DBT payout velocity' },
];

export function mapSvgCoordsToIndiaLocation(mapX: number, mapY: number) {
  const clampedX = Math.max(140, Math.min(530, Math.round(mapX)));
  const clampedY = Math.max(55, Math.min(535, Math.round(mapY)));
  const lat = Number((36 - ((clampedY - 45) / (542 - 45)) * (36 - 8)).toFixed(4));
  const lng = Number((68 + ((clampedX - 138) / (535 - 138)) * (97 - 68)).toFixed(4));

  let nearest = INDIA_LANDMARKS[0];
  let bestDist = Infinity;
  for (const lm of INDIA_LANDMARKS) {
    const d = (lm.mapX - clampedX) ** 2 + (lm.mapY - clampedY) ** 2;
    if (d < bestDist) {
      bestDist = d;
      nearest = lm;
    }
  }

  return {
    mapX: clampedX,
    mapY: clampedY,
    lat,
    lng,
    nearest,
  };
}

export interface ProjectConsequences {
  socialImpact: string;
  financialImpact: string;
  environmentalImpact: string;
  departmentalAction: string;
  severity: 'Low' | 'Moderate' | 'High';
  solatiumNote: string;
  forestClearanceRequired: boolean;
  estimatedPlots: number;
}

export function computeProjectConsequences(
  project: Pick<
    AcquisitionProject,
    | 'proposedHa'
    | 'compensationAssessedCr'
    | 'compensationPaidCr'
    | 'affectedFamilies'
    | 'displacedFamilies'
    | 'rrCompletedFamilies'
    | 'sector'
    | 'state'
    | 'stage'
    | 'riskLevel'
    | 'riskReason'
  >
): ProjectConsequences {
  const remainingComp = Math.max(0, Number((project.compensationAssessedCr - project.compensationPaidCr).toFixed(1)));
  const remainingRr = Math.max(0, project.displacedFamilies - project.rrCompletedFamilies);
  const forestClearanceRequired =
    project.sector === 'Highways' ||
    project.sector === 'Railways' ||
    project.state === 'Assam' ||
    project.state === 'Maharashtra' ||
    project.state === 'Odisha';
  const estimatedPlots = Math.max(12, Math.round(project.proposedHa * 0.45));

  const severity: 'Low' | 'Moderate' | 'High' =
    project.displacedFamilies > 400 || project.compensationAssessedCr > 1000
      ? 'High'
      : project.displacedFamilies > 150 || project.proposedHa > 300
      ? 'Moderate'
      : 'Low';

  let departmentalAction = 'Monitor national milestones and SLA timelines.';
  if (project.stage === 'PROPOSAL_SUBMITTED') {
    departmentalAction =
      'State Govt must verify alignment & trigger Social Impact Assessment (SIA) within 15 days.';
  } else if (project.stage === 'DIGITAL_SCRUTINY' || project.stage === 'SEC11_NOTIFIED') {
    departmentalAction =
      'State Govt / CALA must hear landowner objections and publish statutory Gazette notification.';
  } else if (project.stage === 'SEC19_DECLARED') {
    departmentalAction =
      'District CALA must complete Joint Measurement Survey and declare Award valuation.';
  } else if (project.stage === 'AWARD_DECLARED' || project.stage === 'COMPENSATION_DISBURSED') {
    departmentalAction =
      `District CALA & PIA must settle remaining ₹${remainingComp} Cr via PFMS DBT and start R&R allotment.`;
  } else if (project.stage === 'RR_IN_PROGRESS') {
    departmentalAction =
      `Complete resettlement for ${remainingRr} remaining displaced families before physical possession.`;
  } else {
    departmentalAction =
      'Final possession handed over; Revenue department maintains mutated Bhulekh records.';
  }

  return {
    socialImpact: `${project.affectedFamilies.toLocaleString('en-IN')} families affected • ${project.displacedFamilies.toLocaleString('en-IN')} displaced requiring R&R housing & livelihood (${remainingRr} pending).`,
    financialImpact: `₹${project.compensationAssessedCr.toLocaleString('en-IN')} Cr total obligation (includes 100% solatium under RFCTLARR) • ₹${remainingComp.toLocaleString('en-IN')} Cr pending payout.`,
    environmentalImpact: forestClearanceRequired
      ? `Approx. ${estimatedPlots} cadastral survey plots affected • PARIVESH forest-fringe & utility crossing verification required.`
      : `Approx. ${estimatedPlots} cadastral survey plots affected • Standard revenue & agricultural land conversion check.`,
    departmentalAction,
    severity,
    solatiumNote: project.riskReason,
    forestClearanceRequired,
    estimatedPlots,
  };
}

export function createStarterParcelForProject(project: AcquisitionProject, indexSeed: number): LandParcel {
  const cx = 85 + ((indexSeed * 71) % 325);
  const cy = 85 + ((indexSeed * 53) % 235);
  const pts = `${cx - 38},${cy - 26} ${cx + 40},${cy - 20} ${cx + 34},${cy + 30} ${cx - 42},${cy + 24}`;
  return {
    id: `pcl-${project.id}`,
    projectId: project.id,
    surveyNo: `Survey ${100 + indexSeed}/1A`,
    village: project.landmarkName?.split('/')[0]?.trim() || project.district,
    taluka: project.district,
    district: project.district,
    state: project.state,
    landType: project.sector === 'Renewable Energy' ? 'Barren / Govt' : 'Agricultural',
    areaProposedHa: project.proposedHa,
    areaAcquiredHa: project.acquiredHa,
    stage: project.stage,
    compensationAssessedCr: project.compensationAssessedCr,
    compensationDisbursedCr: project.compensationPaidCr,
    affectedFamilies: project.affectedFamilies,
    displacedFamilies: project.displacedFamilies,
    resettledFamilies: project.rrCompletedFamilies,
    lat: project.lat,
    lng: project.lng,
    cadastralPoints: pts,
    centroidX: cx,
    centroidY: cy,
    litigationFlag: false,
    fieldVerified: false,
    boundaryPillars: 0,
    lastVerifiedBy: 'Pending Field Survey',
    lastVerifiedAt: 'Awaiting GPS Check-in',
  };
}
