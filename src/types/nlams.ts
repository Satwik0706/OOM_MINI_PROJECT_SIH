export type UserRoleId =
  | 'CENTRAL_MINISTRY'
  | 'STATE_NODAL'
  | 'DISTRICT_CALA'
  | 'PIA'
  | 'FIELD_SURVEYOR';

export interface RoleDefinition {
  id: UserRoleId;
  title: string;
  shortTitle: string;
  organization: string;
  canSubmitProposal: boolean;
  canScrutinize: boolean;
  canIssueNotification: boolean;
  canDeclareAward: boolean;
  canDisburse: boolean;
  canVerifyField: boolean;
  canGrantPossession: boolean;
  description: string;
}

export type WorkflowStageId =
  | 'PROPOSAL_SUBMITTED'
  | 'DIGITAL_SCRUTINY'
  | 'SEC11_NOTIFIED'
  | 'SEC19_DECLARED'
  | 'AWARD_DECLARED'
  | 'COMPENSATION_DISBURSED'
  | 'RR_IN_PROGRESS'
  | 'POSSESSION_HANDED';

export interface WorkflowStageMeta {
  id: WorkflowStageId;
  order: number;
  phaseOrder: number;
  phaseTitle: string;
  label: string;
  shortLabel: string;
  legalRef: string;
  whatHappens: string;
  ownerRole: UserRoleId;
  slaDays: number;
}

export interface WorkflowPhaseMeta {
  order: number;
  title: string;
  stageIds: WorkflowStageId[];
}

export type ProjectSector =
  | 'Highways'
  | 'Railways'
  | 'Industrial Corridor'
  | 'Renewable Energy'
  | 'Irrigation'
  | 'Urban Development';

export interface ProjectMilestone {
  stage: WorkflowStageId;
  plannedDate: string;
  actualDate?: string;
  status: 'Completed' | 'In Progress' | 'Delayed' | 'Upcoming';
}

export interface AcquisitionProject {
  id: string;
  code: string;
  name: string;
  sector: ProjectSector;
  ministry: string;
  implementingAgency: string;
  state: string;
  district: string;
  corridorTag: string;
  stage: WorkflowStageId;
  proposedHa: number;
  notifiedHa: number;
  acquiredHa: number;
  possessionHa: number;
  notificationsSec11: number;
  notificationsSec19: number;
  awardsDeclaredCount: number;
  compensationAssessedCr: number;
  compensationPaidCr: number;
  affectedFamilies: number;
  displacedFamilies: number;
  rrCompletedFamilies: number;
  rrProgressPct: number;
  startDate: string;
  targetDate: string;
  timelineAdherencePct: number;
  predictedDelayMonths: number;
  riskLevel: 'Low' | 'Moderate' | 'High';
  riskReason: string;
  lat: number;
  lng: number;
  mapX: number;
  mapY: number;
  landmarkName?: string;
  createdBy?: string;
  milestones: ProjectMilestone[];
}

export interface LandParcel {
  id: string;
  projectId: string;
  surveyNo: string;
  village: string;
  taluka: string;
  district: string;
  state: string;
  landType: 'Agricultural' | 'Barren / Govt' | 'Industrial' | 'Residential' | 'Forest-Fringe';
  areaProposedHa: number;
  areaAcquiredHa: number;
  stage: WorkflowStageId;
  compensationAssessedCr: number;
  compensationDisbursedCr: number;
  affectedFamilies: number;
  displacedFamilies: number;
  resettledFamilies: number;
  lat: number;
  lng: number;
  cadastralPoints: string;
  centroidX: number;
  centroidY: number;
  litigationFlag: boolean;
  fieldVerified: boolean;
  boundaryPillars: number;
  lastVerifiedBy: string;
  lastVerifiedAt: string;
}

export interface DocumentVersion {
  version: string;
  uploadedBy: string;
  role: string;
  timestamp: string;
  notes: string;
  checksum: string;
}

export interface DocumentRecord {
  id: string;
  projectId: string;
  projectCode: string;
  title: string;
  category:
    | 'Gazette Notification'
    | 'Award Sheet'
    | 'Joint Measurement Certificate'
    | 'Social Impact Assessment'
    | 'R&R Action Plan'
    | 'Possession Certificate';
  currentVersion: string;
  signedBy: string;
  sizeKb: number;
  status: 'Verified & e-Signed' | 'Pending Signature' | 'Under Scrutiny';
  versions: DocumentVersion[];
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: UserRoleId;
  projectCode: string;
  action: string;
  details: string;
}

export interface GovApiIntegration {
  id: string;
  shortName: string;
  name: string;
  agency: string;
  protocol: string;
  endpoint: string;
  status: 'Connected' | 'Syncing' | 'Degraded';
  lastSync: string;
  recordsSynced: number;
  latencyMs: number;
  description: string;
  samplePayload: string;
}

export interface AlertItem {
  id: string;
  severity: 'High' | 'Medium' | 'Info';
  title: string;
  projectCode: string;
  state: string;
  timestamp: string;
  read: boolean;
}
