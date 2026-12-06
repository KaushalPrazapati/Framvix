/**
 * FRAMVIX Studio — Legal & DPDP Privacy Configuration
 * ---------------------------------------------------
 * All placeholder values enclosed in brackets must be replaced by the
 * studio owner before commercial production launch.
 * Never invent registration numbers, legal entities, or appointed DPOs.
 */

export const legalConfig = {
  privacyPolicyVersion: '2026.1',
  privacyPolicyEffectiveDate: '2026-12-07',
  cookiePolicyVersion: '2026.1',
  cookiePolicyEffectiveDate: '2026-12-07',

  businessEntity: {
    studioName: 'FRAMVIX Studio',
    operatingBase: 'Patna, Bihar, India',
    registeredLegalName: '[To be completed by studio owner — legal business/proprietorship name]',
    registeredAddress: '[To be completed by studio owner — official business address, Patna, Bihar, India]',
    registrationNote: '[Optional GSTIN / Udyam / business registration if applicable]',
  },

  grievanceContact: {
    contactTitle: 'Privacy & Grievance Contact (Studio Owner / Designated Representative)',
    contactPerson: '[To be designated by studio owner]',
    contactEmail: '[Configure dedicated privacy/grievance email in site settings]',
    contactPhone: '[Configure dedicated grievance phone/WhatsApp if applicable]',
    expectedAcknowledgement: 'Within 72 hours of receiving a complete submission',
    expectedResolution:
      'Reasonable turnaround aligned with applicable Indian timelines once operational rules take effect',
  },

  /**
   * Verified Indian DPDP Act, 2023 & DPDP Rules, 2025 (G.S.R. 846(E), notified Nov 13, 2025)
   * Phased Commencement Summary (accurate as of December 2026):
   */
  dpdpTimeline: [
    {
      phase: 'Phase 1 — Effective November 13, 2025 (In Force)',
      scope: 'Rules 1, 2, and 17–21 (Notification G.S.R. 846(E) & G.S.R. 843(E))',
      summary:
        'Institutional definitions and establishment/digital-office procedures of the Data Protection Board of India (DPBI).',
    },
    {
      phase: 'Phase 2 — Effective November 13, 2026 (In Force)',
      scope: 'Rule 4 & First Schedule',
      summary:
        'Registration and interoperability framework for Consent Managers.',
    },
    {
      phase: 'Phase 3 — Scheduled May 13, 2027 (Upcoming)',
      scope: 'Rules 3, 5–16, 22, and 23',
      summary:
        'Full operational enforcement of Data Fiduciary notice/consent obligations, Data Principal rights (access, correction, erasure, grievance), verifiable guardian consent for minors, 72-hour breach intimation, and DPBI penalty powers.',
    },
  ],

  processors: [
    {
      name: 'Supabase (PostgreSQL, Auth, Storage, Edge Functions)',
      purpose: 'Authenticated sessions, encrypted database records, and private signed media URLs.',
      location: 'Configured Supabase cloud region',
    },
    {
      name: 'Vercel (Static Frontend Hosting)',
      purpose: 'Serves the public website, PWA shell, and encrypted HTTPS delivery.',
      location: 'Global edge delivery network',
    },
  ],
} as const;
