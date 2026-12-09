# NLAMS — National Land Acquisition & Management System

Web-based National Land Acquisition & Management System digitizing the complete land acquisition lifecycle across India—from proposal submission to final possession and mutation.

## Design System
- **Primary Canvas Background:** Pale Sage Ivory (`#e5e8ce`)
- **Primary Text & Accent:** Sage Green (`#789575`) with high-contrast Deep Forest Sage (`#2d3d2b`) for dense tabular data

## Implemented Modules
1. **National Dashboard** — Real-time metrics for Land Proposed vs. Acquired, Notifications (Sec 11 / 19), Awards, Compensation Assessed & Paid, Possession Status, Affected/Displaced Families, R&R Progress, State-wise Progress, and Timeline Adherence.
2. **Workflow & Proposals** — 8-stage digitized statutory pipeline (`Proposal` → `Scrutiny & SIA` → `Sec 11/3A` → `Sec 19/3D` → `Award` → `DBT Payout` → `R&R` → `Possession`) with online Proposal Submission and RBAC-gated stage routing.
3. **GIS & Cadastral Map** — Interactive vector cadastral parcel polygons, National Corridor alignment view, DGPS geo-tagging, and mobile-friendly Field Surveyor boundary verification.
4. **Document Vault & Audit Trail** — Version-controlled notifications/awards/JMCs with SHA-256 checksums, e-Sign status, and immutable audit history.
5. **Gov-Tech API Gateway** — Simulated bi-directional integrations for DILRMP/Bhulekh, PM Gati Shakti NMP, PFMS DBT, DigiLocker e-Sign, PARIVESH 2.0, and e-Courts NJDG.
6. **MIS Reports & Predictive AI** — Customizable column selector, CSV export, Print/PDF export, and predictive delay risk scoring.
7. **Study & Tech Architecture** — Includes the **Scope of Study** table, **Suggested Component-wise Technology** table, and **RBAC Permissions Matrix**.

## Local Development & Vercel Deployment
```bash
npm install
npm run dev
npm run build
```

Includes `vercel.json` configured for Vite static output (`dist`) and SPA rewrites. Push to GitHub and import into Vercel, or run `vercel --prod`.
