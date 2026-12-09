import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Compass,
  Eye,
  EyeOff,
  Landmark,
  Lock,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { AcquisitionProject, UserRoleId } from '../types/nlams';
import { ROLES } from '../data/nlamsData';

interface RoleLoginPortalProps {
  projects: AcquisitionProject[];
  onLogin: (roleId: UserRoleId, userName: string) => void;
}

const DEFAULT_NAMES: Record<UserRoleId, string> = {
  PIA: 'Client Project Director (PIA)',
  STATE_NODAL: 'State Revenue Officer',
  DISTRICT_CALA: 'District Collector / CALA',
  FIELD_SURVEYOR: 'Field Surveyor / Patwari',
  CENTRAL_MINISTRY: 'Central Ministry Officer',
};

const ROLE_ICONS: Record<UserRoleId, React.ComponentType<{ className?: string }>> = {
  PIA: Building2,
  STATE_NODAL: Landmark,
  DISTRICT_CALA: ShieldCheck,
  FIELD_SURVEYOR: Compass,
  CENTRAL_MINISTRY: UserCheck,
};

export const RoleLoginPortal: React.FC<RoleLoginPortalProps> = ({ projects, onLogin }) => {
  const [selectedRoleId, setSelectedRoleId] = useState<UserRoleId>('PIA');
  const [userName, setUserName] = useState<string>(DEFAULT_NAMES.PIA);
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string>('');

  const selectedRole = ROLES.find((r) => r.id === selectedRoleId) ?? ROLES[0];

  const getPendingCount = (roleId: UserRoleId): number => {
    if (roleId === 'PIA') return projects.length;
    if (roleId === 'STATE_NODAL')
      return projects.filter((p) => p.stage === 'PROPOSAL_SUBMITTED' || p.stage === 'DIGITAL_SCRUTINY').length;
    if (roleId === 'DISTRICT_CALA')
      return projects.filter(
        (p) =>
          p.stage === 'SEC11_NOTIFIED' ||
          p.stage === 'SEC19_DECLARED' ||
          p.stage === 'AWARD_DECLARED' ||
          p.stage === 'COMPENSATION_DISBURSED' ||
          p.stage === 'RR_IN_PROGRESS'
      ).length;
    if (roleId === 'FIELD_SURVEYOR')
      return projects.filter((p) => p.stage !== 'POSSESSION_HANDED').length;
    return projects.filter((p) => p.riskLevel !== 'Low').length;
  };

  const handleSelectRole = (roleId: UserRoleId) => {
    setSelectedRoleId(roleId);
    setUserName(DEFAULT_NAMES[roleId]);
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim() !== '1234') {
      setError('Invalid password. Please use default password: 1234');
      return;
    }
    setError('');
    onLogin(selectedRoleId, userName.trim() || DEFAULT_NAMES[selectedRoleId]);
  };

  return (
    <div className="min-h-screen bg-ivory-bg text-sage flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl rounded-3xl border border-ivory-border bg-ivory-surface shadow-elevated overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Choose Role Portal */}
        <div className="lg:col-span-7 p-6 sm:p-8 space-y-5 border-b lg:border-b-0 lg:border-r border-ivory-border">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sage text-[#fafbf3] shadow-sm">
              <Landmark className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold text-sage-deep">NLAMS India Portal</h1>
              <p className="text-xs font-medium text-sage">
                National Land Acquisition & Management System • Role-Based Access
              </p>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-sage">
              1. Select Your Department / Role Portal
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {ROLES.map((role) => {
                const Icon = ROLE_ICONS[role.id];
                const active = selectedRoleId === role.id;
                const count = getPendingCount(role.id);
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => handleSelectRole(role.id)}
                    className={`rounded-2xl border p-3.5 text-left transition ${
                      active
                        ? 'border-sage bg-ivory-elevated ring-2 ring-sage/30 shadow-sm'
                        : 'border-ivory-border/80 bg-ivory-elevated/50 hover:bg-ivory-elevated'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4 text-sage" />
                        <span className="text-sm font-bold text-sage-deep">
                          {role.id === 'PIA' ? 'Client / PIA Portal' : role.shortTitle}
                        </span>
                      </div>
                      <span className="rounded-full bg-ivory-wash px-2 py-0.5 text-[11px] font-bold text-sage-deep">
                        {count} active
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-sage-dark line-clamp-2">{role.description}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Sign In Form */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#f6f7ea] to-[#edf0d9] p-6 sm:p-8 flex flex-col justify-between">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ivory-border bg-[#fafbf3] px-3 py-1 text-xs font-semibold text-sage">
                <Lock className="h-3 w-3" /> Secure Portal Login
              </span>
              <h2 className="mt-3 font-serif text-2xl font-bold text-sage-deep">
                {selectedRole.id === 'PIA' ? 'Client / PIA Portal' : selectedRole.title}
              </h2>
              <p className="mt-1 text-xs text-sage-dark">{selectedRole.organization}</p>
            </div>

            <div className="space-y-3.5 text-sm">
              <div>
                <label className="font-semibold text-sage-deep">Officer / Client Name</label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-ivory-border bg-[#fafbf3] px-3.5 py-2.5 text-sage-deep focus:border-sage focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-sage-deep">Portal Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      setPassword('1234');
                      setError('');
                    }}
                    className="text-xs font-semibold text-sage hover:underline"
                  >
                    Fill default (1234)
                  </button>
                </div>
                <div className="relative mt-1">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError('');
                    }}
                    placeholder="Enter 1234"
                    className="w-full rounded-xl border border-ivory-border bg-[#fafbf3] px-3.5 py-2.5 pr-10 text-sage-deep focus:border-sage focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-2.5 text-sage hover:text-sage-deep"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {error ? (
                  <p className="mt-1.5 text-xs font-semibold text-status-alert">{error}</p>
                ) : (
                  <p className="mt-1.5 text-xs text-sage">Default demo password for all role portals: <strong>1234</strong></p>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-sage py-3 text-sm font-semibold text-[#fafbf3] shadow-sm transition hover:bg-sage-muted"
            >
              Sign In to Portal
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 rounded-2xl border border-ivory-border bg-[#fafbf3]/80 p-3.5 text-xs text-sage-dark">
            <strong className="text-sage-deep">Demo Tip:</strong> Start as <strong>Client / PIA</strong> to pin a new project landmark on the India Map, then switch to <strong>State Govt</strong> or <strong>District CALA</strong> to inspect its consequences and approve steps!
          </div>
        </div>
      </div>
    </div>
  );
};
