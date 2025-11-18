import path from 'path';
import fs from 'fs';
import z from 'zod';

const CandidateSchema = z.object({
  name: z.string(),
  email: z.string(),
  phone: z.string().nullable().optional(),
  location: z.string(),
  submitted_at: z.string(),
  work_availability: z.array(z.string()),
  annual_salary_expectation: z.record(z.string(), z.string()).optional(),
  work_experiences: z.array(z.object({ company: z.string(), roleName: z.string() })).default([]),
  education: z.object({
    highest_level: z.string(),
    degrees: z.array(z.object({
      degree: z.string(), subject: z.string(), school: z.string(), gpa: z.string(),
      startDate: z.string().optional(), endDate: z.string().optional(), originalSchool: z.string().optional(),
      isTop50: z.boolean().optional(), isTop25: z.boolean().optional(),
    }))
  }),
  skills: z.array(z.string()).default([]),
});

export type Candidate = z.infer<typeof CandidateSchema> & { id: string };

export function loadCandidates(): Candidate[] {
  const repoRoot = '/home/maatru/dev/hiring-app';
  const filePath = path.join(repoRoot, 'data', 'form-submissions.json');
  const raw = fs.readFileSync(filePath, 'utf-8');
  const json = JSON.parse(raw);
  const arr = z.array(CandidateSchema).parse(json);
  return arr.map((c, idx) => ({ ...c, id: `${c.email}-${c.submitted_at}-${idx}` }));
}

export function salaryNumber(c: Candidate): number | null {
  const ft = c.annual_salary_expectation?.['full-time'];
  if (!ft) return null;
  const num = Number(ft.replace('$','').replace(/,/g,''));
  return Number.isFinite(num) ? num : null;
}
