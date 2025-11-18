'use client';

import { useCallback, useMemo, useState } from 'react';
import type { Candidate } from '@/lib/candidates';
import { scoreCandidate, clusterLabel } from '@/lib/scoring';
import { z } from 'zod';
import Link from 'next/link';

type SortKey = 'name' | 'location' | 'score' | 'cpr' | 'cluster';
type SortDir = 'asc' | 'desc';

const ClientCandidateSchema = z.object({
  name: z.string(),
  email: z.string(),
  phone: z.string().nullable().optional(),
  location: z.string(),
  submitted_at: z.string(),
  work_availability: z.array(z.string()).default([]),
  annual_salary_expectation: z.record(z.string(), z.string()).optional(),
  work_experiences: z.array(z.object({ company: z.string(), roleName: z.string() })).default([]),
  education: z.object({ highest_level: z.string(), degrees: z.array(z.any()).default([]) }).default({ highest_level: '', degrees: [] }),
  skills: z.array(z.string()).default([]),
});

export function CandidateTable({ initial }: { initial: Candidate[] }) {
  const [data, setData] = useState<Candidate[]>(initial);
  const [sortKey, setSortKey] = useState<SortKey>('score');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  const enriched = useMemo(() => (
    data.map(c => {
      const s = scoreCandidate(c);
      return {
        c,
        score: s.total,
        cpr: s.cpr,
        cluster: clusterLabel(s.total, s.pedagogyBonus, s.techBreadth),
      };
    })
  ), [data]);

  const sorted = useMemo(() => {
    const arr = [...enriched];
    arr.sort((a, b) => {
      let av: string | number = 0;
      let bv: string | number = 0;
      switch (sortKey) {
        case 'name': av = a.c.name; bv = b.c.name; break;
        case 'location': av = a.c.location; bv = b.c.location; break;
        case 'score': av = a.score; bv = b.score; break;
        case 'cpr': av = a.cpr; bv = b.cpr; break;
        case 'cluster': av = a.cluster; bv = b.cluster; break;
      }
      if (typeof av === 'string' && typeof bv === 'string') {
        return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      const diff = Number(av) - Number(bv);
      return sortDir === 'asc' ? diff : -diff;
    });
    return arr;
  }, [enriched, sortKey, sortDir]);

  const onHeaderClick = (key: SortKey) => {
    if (sortKey === key) setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  };

  const onDrop = useCallback(async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    const text = await file.text();
    try {
      const json = JSON.parse(text);
      const arr = Array.isArray(json) ? json : [json];
      const parsed: Candidate[] = arr.map((item, idx) => {
        const safe = ClientCandidateSchema.parse(item);
        const id = `${safe.email}-${safe.submitted_at}-${Date.now()}-${idx}`;
        return { ...safe, id } as Candidate;
      });
      setData(prev => [...parsed, ...prev]);
    } catch {
      // ignore parse errors
    }
  }, []);

  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-700">Total candidates: {sorted.length}</div>
        <div className="text-xs text-gray-500">Click headers to sort</div>
      </div>
      <div onDrop={onDrop} onDragOver={onDragOver} className="p-4 border border-dashed rounded bg-gray-50 text-sm text-gray-600">
        Drag & drop JSON (array of candidates) here to append
      </div>
      <div className="overflow-auto border border-gray-200 rounded" style={{ backgroundColor: 'white' }}>
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-gray-100">
              <Th label="Name" onClick={() => onHeaderClick('name')} active={sortKey==='name'} dir={sortDir} />
              <Th label="Location" onClick={() => onHeaderClick('location')} active={sortKey==='location'} dir={sortDir} />
              <th className="text-left p-2 text-gray-700 font-semibold">Availability</th>
              <th className="text-left p-2 text-gray-700 font-semibold">Top Skills</th>
              <Th label="Cluster" onClick={() => onHeaderClick('cluster')} active={sortKey==='cluster'} dir={sortDir} />
              <Th label="Score" onClick={() => onHeaderClick('score')} active={sortKey==='score'} dir={sortDir} />
              <Th label="CPR" onClick={() => onHeaderClick('cpr')} active={sortKey==='cpr'} dir={sortDir} />
            </tr>
          </thead>
          <tbody>
            {sorted.map(({ c, score, cpr, cluster }) => (
              <tr key={c.id} className="bg-white border-b border-gray-200 hover:bg-gray-50">
                <td className="p-2 bg-white"><Link href={`/candidates/${encodeURIComponent(c.id)}`} className="text-purple-600 hover:text-purple-800 underline font-medium">{c.name}</Link></td>
                <td className="p-2 bg-white text-gray-700">{c.location}</td>
                <td className="p-2 bg-white text-gray-700">{c.work_availability.join(', ')}</td>
                <td className="p-2 bg-white text-gray-700">{c.skills.slice(0,5).join(', ')}{c.skills.length>5?'…':''}</td>
                <td className="p-2 bg-white text-gray-700 font-medium">{cluster}</td>
                <td className="p-2 bg-white text-gray-900 font-semibold">{score.toFixed(1)}</td>
                <td className="p-2 bg-white text-gray-700">{cpr.toFixed(0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Th({ label, onClick, active, dir }: { label: string; onClick: () => void; active: boolean; dir: SortDir }) {
  return (
    <th className="text-left p-2 select-none cursor-pointer text-gray-700 font-semibold hover:text-gray-900" onClick={onClick}>
      <span>{label}</span>
      {active && <span className="ml-1 text-purple-600">{dir === 'asc' ? '▲' : '▼'}</span>}
    </th>
  );
}


