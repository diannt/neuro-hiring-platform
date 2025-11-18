import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';

export type AuditRow = {
  candidate: string;
  email?: string;
  score: number;
  recency_hours: number;
  marking_exp: boolean;
  testing_frameworks: boolean;
  cicd: boolean;
  qa_exp: boolean;
  triple_threat: boolean;
  region?: string;
};

export function loadAudit(): AuditRow[] {
  const repoRoot = '/home/maatru/dev/hiring-app';
  const filePath = path.join(repoRoot, 'data', 'candidate_audit_results.csv');
  const csv = fs.readFileSync(filePath, 'utf-8');
  const recordsRaw: Record<string,string | number | boolean>[] = parse(csv, { columns: true, skip_empty_lines: true, cast: true });
  const normalize = (s?: string) => (s||'').toString().trim().toLowerCase().replace(/[^a-z0-9]+/g,'_');
  const truthy = (v: unknown) => ['true','1','yes','y'].includes(String(v||'').toLowerCase());
  return recordsRaw.map((r) => {
    // Precompute normalized-key map
    const m: Record<string, string> = {};
    for (const [k,v] of Object.entries(r)) m[normalize(k)] = String(v ?? '');
    return {
      candidate: m['name'] || m['candidate'] || '',
      email: m['email'] || undefined,
      score: Number(m['audit_score'] || m['score'] || 0),
      recency_hours: Number(m['recency_hours'] || m['recency'] || 0),
      marking_exp: truthy(m['has_marking_exp'] || m['marking_exp'] || m['marking']),
      testing_frameworks: truthy(m['has_testing_exp'] || m['testing_frameworks'] || m['testing']),
      cicd: truthy(m['ci_cd_experience'] || m['cicd'] || m['ci_cd'] || m['ci']),
      qa_exp: truthy(m['qa_experience'] || m['qa_exp'] || m['qa']),
      triple_threat: truthy(m['triple_threat'] || ((truthy(m['has_marking_exp']) && truthy(m['has_testing_exp']) && truthy(m['ci_cd_experience'])) ? 'true' : '')),
      region: m['region'] || m['location'] || undefined,
    } as AuditRow;
  });
}

export type MetaVector = number[]; // 20-dim parameter vector

export function computeMetaVector(a: AuditRow): MetaVector {
  // 20 params derived from audit & app inputs; normalized 0..1
  const p: number[] = [];
  const clamp = (x:number) => Math.max(0, Math.min(1, x));
  p.push(clamp(a.score/100));                // 1 score
  p.push(clamp(1 - a.recency_hours/168));    // 2 recency freshness (<= 1 week)
  p.push(a.marking_exp?1:0);                 // 3 marking
  p.push(a.testing_frameworks?1:0);          // 4 testing
  p.push(a.cicd?1:0);                        // 5 ci/cd
  p.push(a.qa_exp?1:0);                      // 6 qa
  p.push(a.triple_threat?1:0);               // 7 triple
  // reserve remaining dims for app signals (zeros for now)
  while (p.length < 20) p.push(0);
  return p;
}
