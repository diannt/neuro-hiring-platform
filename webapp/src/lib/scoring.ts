import type { Candidate } from './candidates';
import { DEFAULT_COEFFICIENTS } from './coefficients';

export type Scores = {
  experience: number;
  education: number;
  pedagogyBonus: number;
  techBreadth: number;
  total: number;
  cpr: number;
};

function experienceScore(c: Candidate): number {
  const exps = c.work_experiences ?? [];
  let score = exps.length * 10;
  for (const e of exps) {
    const role = e.roleName.toLowerCase();
    if (/(senior|lead|principal|chief|cto|director|manager)/.test(role)) score += 20;
    else if (/(engineer|developer|architect)/.test(role)) score += 15;
    else if (/intern/.test(role)) score += 5;
  }
  return Math.min(score, 100);
}

function educationScore(c: Candidate): number {
  const highest = c.education?.highest_level ?? '';
  const levelScores: Record<string, number> = {
    'Doctorate': 100,
    'Ph.D': 100,
    "Master's Degree": 80,
    "Bachelor's Degree": 60,
    "Associate's Degree": 40,
    'High School Diploma': 20,
  };
  let score = levelScores[highest] ?? 0;
  for (const d of c.education?.degrees ?? []) {
    if (d.isTop50) score += 10;
    if (d.isTop25) score += 10;
  }
  return Math.min(score, 100);
}

function hasPedagogy(c: Candidate): boolean {
  return (c.work_experiences ?? []).some(e => /tutor|teacher|instructor|professor|educator|trainer/i.test(e.roleName));
}

function techBreadth(c: Candidate): number {
  const skills = new Set(c.skills ?? []);
  return Math.min(skills.size, 10); // cap breadth
}

export function scoreCandidate(c: Candidate): Scores {
  const exp = experienceScore(c);
  const edu = educationScore(c);
  const ped = hasPedagogy(c) ? 20 : 0;
  const breadth = techBreadth(c);
  const total = exp * 0.35 + edu * 0.25 + breadth * 10 * 0.3 + ped * 0.1;

  // CPR using coefficients from synthesized profile
  const k = DEFAULT_COEFFICIENTS;
  // proxies unavailable per-candidate; use graph-level bias to penalize centrality bias a bit
  const cpr = Math.max(0, Math.min(100, 100 * (0.35*0.56 + 0.25*k.clustering + 0.20*0.5 - 0.20*k.centralityBias)));

  return { experience: exp, education: edu, pedagogyBonus: ped, techBreadth: breadth, total, cpr };
}

export function clusterLabel(total: number, ped: number, breadth: number): string {
  if (total >= 70 && ped >= 20 && breadth >= 3) return 'Tier 1: Elite Instructor-Developers';
  if (total >= 70 && breadth >= 3) return 'Tier 1: Elite Developers';
  if (total >= 50 && ped >= 20) return 'Tier 2: Strong Instructor-Developers';
  if (total >= 50) return 'Tier 2: Strong Developers';
  if (total >= 30 && ped >= 20) return 'Tier 3: Promising Instructor-Developers';
  if (total >= 30) return 'Tier 3: Promising Developers';
  return 'Tier 4: Entry Level';
}
