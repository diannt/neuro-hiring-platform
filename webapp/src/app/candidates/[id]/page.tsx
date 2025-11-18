import { notFound } from 'next/navigation';
import { scoreCandidate, clusterLabel } from '@/lib/scoring';
import { DEFAULT_COEFFICIENTS } from '@/lib/coefficients';
import fs from 'fs';
import path from 'path';
import z from 'zod';

const CandidateSchema = z.object({
  name: z.string(),
  email: z.string(),
  location: z.string(),
  submitted_at: z.string(),
  skills: z.array(z.string()).default([]),
  work_availability: z.array(z.string()),
  annual_salary_expectation: z.record(z.string(), z.any()).optional(),
  work_experiences: z.array(z.object({
    company: z.string(),
    roleName: z.string()
  })).default([]),
  education: z.object({
    highest_level: z.string(),
    degrees: z.array(z.any())
  }).optional(),
  university: z.string().optional(),
  degree: z.string().optional(),
  teaching_experience: z.boolean().optional(),
  marking_experience: z.boolean().optional(),
  online_course_experience: z.boolean().optional()
});

export default async function CandidatePage({ params }: { params: Promise<{ id: string }> }) {
  const p = await params;
  const rawId = p?.id ?? '';
  // Decode the URL-encoded ID and handle spaces
  const decodedId = decodeURIComponent(rawId).replace(/%20/g, ' ');
  
  // Load candidates directly here since this is a server component
  // Use the same path as in lib/candidates.ts
  const candidatesPath = path.join('/home/maatru/dev/hiring-app', 'data', 'form-submissions.json');
  const rawData = fs.readFileSync(candidatesPath, 'utf-8');
  const candidatesData = JSON.parse(rawData);
  
  // Generate IDs the same way as in lib/candidates.ts but with lenient parsing
  const candidates = candidatesData.map((c: any, idx: number) => {
    // Create a basic candidate object with required fields
    return {
      id: `${c.email}-${c.submitted_at}-${idx}`,
      name: c.name || '',
      email: c.email || '',
      location: c.location || '',
      submitted_at: c.submitted_at || '',
      skills: c.skills || [],
      work_availability: c.work_availability || [],
      annual_salary_expectation: c.annual_salary_expectation || {},
      work_experiences: c.work_experiences || [],
      education: c.education || { highest_level: '', degrees: [] },
      university: c.university,
      degree: c.degree,
      teaching_experience: c.teaching_experience,
      marking_experience: c.marking_experience,
      online_course_experience: c.online_course_experience
    };
  });
  
  const candidate = candidates.find((c: any) => c.id === decodedId);
  if (!candidate) {
    console.error(`Candidate not found. Looking for: "${decodedId}"`);
    console.error(`Total candidates: ${candidates.length}`);
    return notFound();
  }
  const s = scoreCandidate(candidate);
  const cluster = clusterLabel(s.total, s.pedagogyBonus, s.techBreadth);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{candidate.name}</h1>
        <p className="text-gray-600">{candidate.email} · {candidate.location}</p>
      </div>

      <section className="grid md:grid-cols-3 gap-4">
        <div className="border rounded p-4">
          <h2 className="font-semibold mb-2">Scores</h2>
          <div className="text-sm space-y-1">
            <div>Total: {s.total.toFixed(1)} ({cluster})</div>
            <div>Experience: {s.experience.toFixed(1)}</div>
            <div>Education: {s.education.toFixed(1)}</div>
            <div>Tech breadth: {s.techBreadth}</div>
            <div>CPR: {s.cpr.toFixed(0)}</div>
          </div>
        </div>
        <div className="border rounded p-4">
          <h2 className="font-semibold mb-2">Availability & Salary</h2>
          <div className="text-sm">
            <div>Availability: {candidate.work_availability.join(', ')}</div>
            <div>{`Salary (FT): ${candidate.annual_salary_expectation?.['full-time'] ?? '—'}`}</div>
            <div>{`Salary (PT): ${candidate.annual_salary_expectation?.['part-time'] ?? '—'}`}</div>
          </div>
        </div>
        <div className="border rounded p-4">
          <h2 className="font-semibold mb-2">Graph Coefficients</h2>
          <div className="text-sm space-y-1">
            <div>Clustering: {DEFAULT_COEFFICIENTS.clustering}</div>
            <div>Differentiation: {DEFAULT_COEFFICIENTS.differentiation}</div>
            <div>Centrality Bias: {DEFAULT_COEFFICIENTS.centralityBias}</div>
            <div>Entropy: {DEFAULT_COEFFICIENTS.entropy}</div>
            <div>Isolated Nodes: {DEFAULT_COEFFICIENTS.isolatedCount}</div>
          </div>
        </div>
      </section>

      <section className="border rounded p-4">
        <h2 className="font-semibold mb-2">Skills</h2>
        <div className="flex flex-wrap gap-2 text-sm">
          {candidate.skills.map(sk => (
            <span key={sk} className="px-2 py-1 bg-gray-100 rounded">{sk}</span>
          ))}
        </div>
      </section>

      <section className="border rounded p-4">
        <h2 className="font-semibold mb-2">Work Experiences</h2>
        <ul className="list-disc pl-6 text-sm">
          {candidate.work_experiences.map((w,i)=> (
            <li key={i}>{w.company} — {w.roleName}</li>
          ))}
        </ul>
      </section>

      <section className="border rounded p-4">
        <h2 className="font-semibold mb-2">Skills & Experience Network</h2>
        <p className="text-sm text-gray-600 mb-4">
          Visual representation of candidate's skills and experience connections
        </p>
        <div className="h-64 bg-gray-50 border rounded p-4 flex items-center justify-center">
          <div className="text-center">
            <svg width="200" height="200" viewBox="0 0 200 200" className="mx-auto mb-2">
              {/* Central node */}
              <circle cx="100" cy="100" r="20" fill="#7c3aed" />
              <text x="100" y="105" textAnchor="middle" fill="white" fontSize="12" fontWeight="bold">
                {candidate.name.split(' ').map(n => n[0]).join('')}
              </text>
              
              {/* Skill nodes */}
              {candidate.skills.slice(0, 6).map((skill, i) => {
                const angle = (i * 60) * Math.PI / 180;
                const x = 100 + 60 * Math.cos(angle);
                const y = 100 + 60 * Math.sin(angle);
                return (
                  <g key={skill}>
                    <line x1="100" y1="100" x2={x} y2={y} stroke="#cbd5e1" strokeWidth="1" />
                    <circle cx={x} cy={y} r="15" fill="#60a5fa" />
                    <text x={x} y={y + 4} textAnchor="middle" fill="white" fontSize="10">
                      {skill.slice(0, 3)}
                    </text>
                  </g>
                );
              })}
              
              {/* Score indicator */}
              <text x="100" y="190" textAnchor="middle" fill="#6b7280" fontSize="12">
                Score: {s.total.toFixed(1)} | Cluster: {cluster}
              </text>
            </svg>
            
            <div className="text-xs text-gray-500 mt-2">
              {candidate.skills.length} skills • {candidate.work_experiences.length} experiences
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
