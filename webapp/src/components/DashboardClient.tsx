'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AuditData } from '@/lib/audit';
import { FactorCompare } from '@/components/FactorCompare';
import { Navigation } from '@/components/Navigation';

interface AuditWithVector extends AuditData {
  metaVector: number[];
}

interface DashboardClientProps {
  audit: AuditWithVector[];
}

function getScoreExplanation(a: AuditWithVector): string {
  const factors = [];
  
  if (a.marking_exp) factors.push('marking experience (+20)');
  if (a.testing_frameworks) factors.push('testing frameworks (+15)');
  if (a.cicd) factors.push('CI/CD experience (+10)');
  if (a.qa_exp) factors.push('QA expertise (+10)');
  if (a.triple_threat) factors.push('triple-threat bonus (+25)');
  if (a.recency_hours <= 24) factors.push('very recent submission (+10)');
  else if (a.recency_hours <= 72) factors.push('recent submission (+5)');
  
  const baseScore = a.metaVector[0] * 100;
  
  return `Base score: ${baseScore.toFixed(0)}. Bonuses: ${factors.length > 0 ? factors.join(', ') : 'none'}`;
}

function getMetaVectorDescription(): string {
  return 'MetaVector represents [Base Score, Recency, Marking, Testing, CI/CD, QA, Triple-Threat] normalized 0-1';
}

export function DashboardClient({ audit }: DashboardClientProps) {
  const [sortField, setSortField] = useState<'score' | 'recency' | 'candidate'>('score');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showTooltip, setShowTooltip] = useState<number | null>(null);

  const total = audit.length;
  const denom = total || 1;
  const recentPct = Math.round(100 * (audit.filter(a => a.recency_hours <= 72).length / denom));
  const markingPct = Math.round(100 * (audit.filter(a => a.marking_exp).length / denom));
  const testingPct = Math.round(100 * (audit.filter(a => a.testing_frameworks).length / denom));
  const cicdPct = Math.round(100 * (audit.filter(a => a.cicd).length / denom));
  const qaPct = Math.round(100 * (audit.filter(a => a.qa_exp).length / denom));
  const tripleCount = audit.filter(a => a.triple_threat).length;

  const sortedAudit = [...audit].sort((a, b) => {
    let comparison = 0;
    switch (sortField) {
      case 'score':
        comparison = a.score - b.score;
        break;
      case 'recency':
        comparison = a.recency_hours - b.recency_hours;
        break;
      case 'candidate':
        comparison = (a.candidate || '').localeCompare(b.candidate || '');
        break;
    }
    return sortOrder === 'asc' ? comparison : -comparison;
  });

  const top20 = sortedAudit.slice(0, 20);

  const handleSort = (field: 'score' | 'recency' | 'candidate') => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 to-purple-700 p-8">
      <Navigation />

      <div className="max-w-7xl mx-auto space-y-6">
        <h1 className="text-4xl font-semibold text-white mb-6">Launch Dashboard</h1>

        <FactorCompare />

        <section className="grid md:grid-cols-5 gap-4">
          <Kpi title="Candidates" value={String(total)} />
          <Kpi title="Recent (<=72h)" value={`${recentPct}%`} />
          <Kpi title="Marking Exp" value={`${markingPct}%`} />
          <Kpi title="Testing" value={`${testingPct}%`} />
          <Kpi title="CI/CD" value={`${cicdPct}%`} />
          <Kpi title="QA" value={`${qaPct}%`} />
          <Kpi title="Triple-Threat" value={String(tripleCount)} />
        </section>

        <section className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="px-4 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white font-semibold flex justify-between items-center">
            <span>Top 20 by Audit Score</span>
            <div className="text-sm font-normal">
              Sort by: 
              <button 
                onClick={() => handleSort('score')}
                className={`ml-2 px-2 py-1 rounded ${sortField === 'score' ? 'bg-white/20' : 'hover:bg-white/10'}`}
              >
                Score {sortField === 'score' && (sortOrder === 'desc' ? '↓' : '↑')}
              </button>
              <button 
                onClick={() => handleSort('recency')}
                className={`ml-2 px-2 py-1 rounded ${sortField === 'recency' ? 'bg-white/20' : 'hover:bg-white/10'}`}
              >
                Freshness {sortField === 'recency' && (sortOrder === 'desc' ? '↓' : '↑')}
              </button>
              <button 
                onClick={() => handleSort('candidate')}
                className={`ml-2 px-2 py-1 rounded ${sortField === 'candidate' ? 'bg-white/20' : 'hover:bg-white/10'}`}
              >
                Name {sortField === 'candidate' && (sortOrder === 'desc' ? '↓' : '↑')}
              </button>
            </div>
          </div>
          <div className="overflow-auto">
            <table className="min-w-full text-sm text-gray-900">
              <thead>
                <tr className="bg-gray-100">
                  <th className="text-left p-2 text-gray-900 font-semibold">Candidate</th>
                  <th className="text-left p-2 text-gray-900 font-semibold">Score</th>
                  <th className="text-left p-2 text-gray-900 font-semibold">Freshness</th>
                  <th className="text-left p-2 text-gray-900 font-semibold">Marking</th>
                  <th className="text-left p-2 text-gray-900 font-semibold">Testing</th>
                  <th className="text-left p-2 text-gray-900 font-semibold">CI/CD</th>
                  <th className="text-left p-2 text-gray-900 font-semibold">QA</th>
                  <th className="text-left p-2 text-gray-900 font-semibold">Triple</th>
                  <th className="text-left p-2 text-gray-900 font-semibold relative">
                    MetaVec[0..6]
                    <span className="ml-1 text-purple-600 cursor-help" title={getMetaVectorDescription()}>ⓘ</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {top20.map((a, i) => {
                  const v = a.metaVector;
                  const candidateEmail = a.candidate?.toLowerCase().replace(/\s+/g, '-') + '@example.com';
                  return (
                    <tr key={i} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="p-2 text-gray-900 font-medium">
                        <Link 
                          href={`/personas?candidate=${candidateEmail}`}
                          className="text-purple-600 hover:text-purple-800 underline"
                        >
                          {a.candidate}
                        </Link>
                      </td>
                      <td className="p-2 text-gray-900 relative">
                        <span 
                          className="cursor-help"
                          onMouseEnter={() => setShowTooltip(i)}
                          onMouseLeave={() => setShowTooltip(null)}
                        >
                          {a.score.toFixed(1)}
                        </span>
                        {showTooltip === i && (
                          <div 
                            className="absolute z-10 text-xs rounded p-3 left-0 top-8 w-64 shadow-lg"
                            style={{ 
                              backgroundColor: '#1f2937', 
                              color: 'white',
                              border: '1px solid #374151'
                            }}
                          >
                            <div style={{ color: 'white' }}>
                              {getScoreExplanation(a)}
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="p-2 text-gray-900">{a.recency_hours}h</td>
                      <td className="p-2 text-gray-900">{a.marking_exp ? '✓' : '—'}</td>
                      <td className="p-2 text-gray-900">{a.testing_frameworks ? '✓' : '—'}</td>
                      <td className="p-2 text-gray-900">{a.cicd ? '✓' : '—'}</td>
                      <td className="p-2 text-gray-900">{a.qa_exp ? '✓' : '—'}</td>
                      <td className="p-2 text-gray-900">{a.triple_threat ? '✓' : '—'}</td>
                      <td className="p-2 text-gray-700 text-xs">[{v.slice(0, 7).map(n => n.toFixed(2)).join(', ')}]</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <div className="text-sm text-white/90">
          Filters available on Candidate Explorer reflect these priorities: Recency, Marking, Testing, CI/CD, QA, Triple-Threat, Score thresholds.
        </div>
        <div className="text-sm">
          <Link className="text-white underline font-medium hover:opacity-80" href="/">
            Go to Candidate Explorer
          </Link>
        </div>
      </div>
    </div>
  );
}

function Kpi({ title, value }: { title: string; value: string }) {
  return (
    <div className="bg-white p-4 rounded-lg shadow-lg hover:shadow-xl transition-shadow">
      <div className="text-gray-700 text-xs font-semibold mb-1">{title}</div>
      <div className="text-2xl font-bold bg-gradient-to-r from-purple-500 to-purple-700 bg-clip-text text-transparent">
        {value}
      </div>
    </div>
  );
}