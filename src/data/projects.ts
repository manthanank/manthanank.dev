export type ProjectKind =
  | 'Client Production'
  | 'Interactive Demo'
  | 'Open Source'
  | 'Academic';

export interface PortfolioProject {
  title: string;
  description: string;
  tags: string[];
  github?: string;
  live?: string;
  company?: string;
  kind?: ProjectKind;
  slug?: string;
  stars?: number;
}

export const workProjects: PortfolioProject[] = [
  {
    title: 'Handoff',
    description:
      'Test-drive and service-pickup damage proof for automotive dealerships: mobile-first vehicle condition capture, loaner tracking, and dispute-proof claim packets.',
    tags: ['TypeScript', 'PostgreSQL', 'Supabase', 'Next.js', 'Automotive'],
    live: 'https://handoff.3-130-85-220.sslip.io/',
    company: 'Tech Ventures Group',
    kind: 'Client Production',
    slug: 'handoff',
  },
  {
    title: 'CarePulse',
    description:
      '20-second patient check-ins and remote patient monitoring for clinics: daily check-ins, alert triage queue, and automated CMS CPT billing time tracking.',
    tags: ['TypeScript', 'PostgreSQL', 'Supabase', 'Healthcare', 'Next.js'],
    live: 'https://carepulse.3-130-85-220.sslip.io/',
    company: 'Tech Ventures Group',
    kind: 'Client Production',
    slug: 'carepulse',
  },
  {
    title: 'ReconOS',
    description:
      'Reconditioning software for used-car dealerships: the shop Kanban board, stage SLA timers, legacy DMS migration engine, and self-hosted Docker/EC2 infrastructure.',
    tags: ['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL', 'Docker', 'AWS'],
    company: 'Tech Ventures Group',
    kind: 'Client Production',
    slug: 'reconos',
  },
  {
    title: 'DealerDash AI',
    description:
      'AI-powered, human-driven dealership KPI dashboard and operational intelligence platform with predictive scoring, expense analysis, and industry benchmark analytics.',
    tags: ['Next.js', 'TypeScript', 'AI', 'Automotive', 'Analytics'],
    live: 'https://dealerdash.ai/',
    company: 'Tech Ventures Group',
    kind: 'Client Production',
    slug: 'dealerdash',
  },
];

export const careerProductionProjects: PortfolioProject[] = [
  {
    title: 'Patient Discharge and Call Monitoring Web App',
    description:
      'Part of a multi-role hospital management system. Implemented real-time communication using Socket.IO and deployed on AWS for scalability.',
    tags: ['Angular', 'Node.js', 'MySQL', 'Socket.IO', 'AWS'],
    company: 'Blackcoffer',
    kind: 'Client Production',
  },
  {
    title: 'API Admin & Client Dashboard',
    description:
      'Developed comprehensive admin and client dashboards from the ground up, integrating over 150 APIs with robust Authentication and Authorization mechanisms.',
    tags: ['Angular', 'REST APIs', 'UI/UX', 'Dashboard'],
    company: 'Blackcoffer',
    kind: 'Client Production',
  },
];

export const landingProjects: PortfolioProject[] = [
  {
    title: 'CoverDrive Cricket Academy',
    description:
      'Elite cricket performance platform featuring interactive bat swing telemetry and 22-yard pitch simulation.',
    tags: ['Next.js', 'React', 'Tailwind CSS', 'Framer Motion', 'SportsTech'],
    github: 'https://github.com/manthanank/coverdrive-cricket',
    live: 'https://coverdrive-cricket.vercel.app',
    kind: 'Interactive Demo',
    slug: 'coverdrive-cricket',
  },
  {
    title: 'Nexus Agents',
    description:
      'Autonomous multi-agent AI orchestration and deterministic governance platform with sub-100ms MCP tool calling.',
    tags: ['Next.js', 'React', 'Framer Motion', 'AI Agents', 'MCP'],
    github: 'https://github.com/manthanank/nexus-landing',
    live: 'https://nexus-landing-app.vercel.app',
    kind: 'Interactive Demo',
    slug: 'nexus-landing',
  },
  {
    title: 'Aegis Zero-Trust',
    description:
      'Cloud security posture management and zero-trust runtime policy compiler engine.',
    tags: ['Next.js', 'React', 'Tailwind CSS', 'Cybersecurity', 'Zero-Trust'],
    github: 'https://github.com/manthanank/aegis-landing',
    live: 'https://aegis-landing-app.vercel.app',
    kind: 'Interactive Demo',
    slug: 'aegis-landing',
  },
  {
    title: 'Trace Observability',
    description:
      'Sub-millisecond OpenTelemetry distributed span ingestion powered by eBPF kernel probes and ClickHouse.',
    tags: ['Next.js', 'React', 'eBPF', 'Observability', 'OpenTelemetry'],
    github: 'https://github.com/manthanank/trace-landing',
    live: 'https://trace-landing-app.vercel.app',
    kind: 'Interactive Demo',
    slug: 'trace-landing',
  },
  {
    title: 'FreshCart Grocers',
    description:
      'Hyper-local farm-fresh grocery delivery within 30 minutes, featuring live cart drawer and grower traceability.',
    tags: ['React', 'Tailwind CSS', 'E-Commerce', 'UX Design'],
    github: 'https://github.com/manthanank/freshcart-landing',
    live: 'https://freshcart-landing.vercel.app',
    kind: 'Interactive Demo',
    slug: 'freshcart-landing',
  },
  {
    title: 'Landing Forge',
    description:
      'Production-ready Next.js landing page scaffolding and preset architecture engine for high-velocity software engineering.',
    tags: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Developer Tools'],
    github: 'https://github.com/manthanank/landing-forge',
    live: 'https://landing-forge-app.vercel.app',
    kind: 'Interactive Demo',
    slug: 'landing-forge',
  },
];

export const academicProjects: PortfolioProject[] = [
  {
    title: 'Brain Tumor Detection',
    description:
      'Final year project involving image detection and classification using MRI images. Utilized Flask for the frontend and specialized in testing and training methods.',
    tags: ['Flask', 'Python', 'Machine Learning', 'Healthcare'],
    kind: 'Academic',
  },
  {
    title: 'Complaint Management System',
    description:
      'A web development project featuring a responsive interface for registering and storing complaints in a structured database.',
    tags: ['PHP', 'MySQL', 'Web Development'],
    kind: 'Academic',
  },
  {
    title: 'Census Management System',
    description:
      'A DBMS project designed to store and manage census data with high performance and thorough testing.',
    tags: ['DBMS', 'SQL', 'Data Management'],
    kind: 'Academic',
  },
];
