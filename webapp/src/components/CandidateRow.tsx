'use client';
import Link from 'next/link';
import { scoreCandidate, clusterLabel } from '@/lib/scoring';
import type { Candidate } from '@/lib/candidates';

export function CandidateRow({ c }: { c: Candidate }) {
  const s = scoreCandidate(c);
  const cluster = clusterLabel(s.total, s.pedagogyBonus, s.techBreadth);
  return (
    <tr className="border-b">
      <td className="p-2"><Link href={`/candidates/${encodeURIComponent(c.id)}`} className="text-blue-600 underline">{c.name}</Link></td>
      <td className="p-2">{c.location}</td>
      <td className="p-2">{c.work_availability.join(', ')}</td>
      <td className="p-2">{c.skills.slice(0,5).join(', ')}{c.skills.length>5?'…':''}</td>
      <td className="p-2">{cluster}</td>
      <td className="p-2">{s.total.toFixed(1)}</td>
      <td className="p-2">{s.cpr.toFixed(0)}</td>
    </tr>
  );
}
