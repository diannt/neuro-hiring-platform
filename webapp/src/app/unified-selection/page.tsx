import { loadCandidates } from '@/lib/candidates';
import { scoreCandidate } from '@/lib/scoring';
import { loadAudit } from '@/lib/audit';
import { Navigation } from '@/components/Navigation';
import Link from 'next/link';

// Load the instrumental performance data
import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';

function loadPerformanceData() {
  const filePath = path.join('/home/maatru/dev/hiring-app/data', 'instrumental_performance_analysis.csv');
  const csv = fs.readFileSync(filePath, 'utf-8');
  return parse(csv, { columns: true, skip_empty_lines: true });
}

export default function UnifiedSelection() {
  const candidates = loadCandidates();
  const audit = loadAudit();
  const performance = loadPerformanceData();
  
  // Create unified data
  const unified = candidates.slice(0, 100).map(candidate => {
    const explorerScore = scoreCandidate(candidate);
    
    const auditEntry = audit.find(a => 
      a.candidate?.toLowerCase() === candidate.name?.toLowerCase() ||
      a.email === candidate.email
    );
    
    const perfEntry = performance.find((p: any) => 
      p.name?.toLowerCase() === candidate.name?.toLowerCase() ||
      p.email === candidate.email
    );
    
    return {
      name: candidate.name,
      email: candidate.email,
      
      // Score 1: Explorer (experience-based)
      explorerScore: explorerScore.total,
      
      // Score 2: Audit (teaching-focused)
      auditScore: auditEntry?.score || 0,
      marking: auditEntry?.marking_exp || false,
      testing: auditEntry?.testing_frameworks || false,
      tripleThread: auditEntry?.triple_threat || false,
      
      // Score 3: Performance (psychological)
      performanceScore: perfEntry ? parseFloat(perfEntry.instrumental_performance) * 100 : 0,
      integration: perfEntry ? parseFloat(perfEntry.integration) : 0,
      differentiation: perfEntry ? parseFloat(perfEntry.differentiation) : 0,
      
      // Calculate unified score
      unifiedScore: 0
    };
  });
  
  // Calculate unified scores
  unified.forEach(c => {
    // Weight the three scoring systems
    // 40% teaching capability (audit), 30% psychological fit (performance), 30% experience (explorer)
    c.unifiedScore = (
      (c.auditScore * 0.4) + 
      (c.performanceScore * 0.3) + 
      (c.explorerScore * 0.3)
    );
  });
  
  // Sort by unified score and filter out invalid entries
  const sorted = unified
    .filter(c => c.name && c.unifiedScore > 0)
    .sort((a, b) => b.unifiedScore - a.unifiedScore);
  const top5 = sorted.slice(0, 5);
  const tripleThreats = sorted.filter(c => c.tripleThread);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 to-purple-700 p-8">
      <Navigation />
      
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            🎯 Top 5 Candidate Selection Guide
          </h1>
          
          <div className="bg-green-50 border-l-4 border-green-500 p-6 mb-6">
            <h2 className="text-xl font-semibold text-green-900 mb-3">
              🎯 Your Top 5 Candidates (Unified Scoring)
            </h2>
            <p className="text-gray-700 mb-4">
              Combined all three scoring systems with weights: 40% teaching ability, 30% psychological fit, 30% experience
            </p>
            <ol className="space-y-3">
              {top5.map((c, i) => (
                <li key={i} style={{ backgroundColor: 'white', padding: '1rem', borderRadius: '0.5rem', border: '1px solid #86efac' }}>
                  <div className="flex justify-between items-start">
                    <div>
                      <span style={{ fontSize: '1.125rem', fontWeight: 'bold', color: '#111827' }}>#{i+1}: </span>
                      <span style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827' }}>
                        {c.name || c.email || `Candidate ${i+1}`}
                      </span>
                      {c.tripleThread && <span style={{ marginLeft: '0.5rem', padding: '0.25rem 0.5rem', backgroundColor: '#fef3c7', color: '#92400e', fontSize: '0.75rem', borderRadius: '0.25rem' }}>🌟 TRIPLE-THREAT</span>}
                      {c.performanceScore > 80 && (
                        <Link 
                          href={`/personas?candidate=${c.email}`}
                          style={{ marginLeft: '0.5rem', fontSize: '0.875rem', color: '#7c3aed', textDecoration: 'underline' }}
                        >
                          View Profile
                        </Link>
                      )}
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#059669' }}>
                      {c.unifiedScore.toFixed(1)}
                    </div>
                  </div>
                  <div style={{ marginTop: '0.5rem', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', fontSize: '0.875rem' }}>
                    <div>
                      <span style={{ color: '#4B5563' }}>Teaching Score:</span>
                      <span style={{ marginLeft: '0.5rem', fontWeight: '600', color: '#111827' }}>{c.auditScore.toFixed(1)}</span>
                      {c.marking && <span style={{ color: '#059669' }}> ✓</span>}
                    </div>
                    <div>
                      <span style={{ color: '#4B5563' }}>Psychology:</span>
                      <span style={{ marginLeft: '0.5rem', fontWeight: '600', color: '#111827' }}>{c.performanceScore.toFixed(1)}%</span>
                    </div>
                    <div>
                      <span style={{ color: '#4B5563' }}>Experience:</span>
                      <span style={{ marginLeft: '0.5rem', fontWeight: '600', color: '#111827' }}>{c.explorerScore.toFixed(1)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="bg-blue-50 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-4">
              📊 Understanding All Three Scoring Systems
            </h3>
            <div className="overflow-auto">
              <table className="min-w-full text-sm bg-white rounded-lg">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="text-left p-3 text-gray-700 font-semibold">Page</th>
                    <th className="text-left p-3 text-gray-700 font-semibold">Score Type</th>
                    <th className="text-left p-3 text-gray-700 font-semibold">Range</th>
                    <th className="text-left p-3 text-gray-700 font-semibold">Measures</th>
                    <th className="text-left p-3 text-gray-700 font-semibold">Best For</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="p-3 font-medium text-purple-600">
                      <Link href="/" className="underline">Explorer (/)</Link>
                    </td>
                    <td className="p-3 text-gray-900">Experience Score</td>
                    <td className="p-3 text-gray-900">20-80</td>
                    <td className="p-3 text-sm text-gray-700">Work experience (35%), Education (25%), Skills (30%)</td>
                    <td className="p-3 text-sm text-gray-600">General developer ranking</td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3 font-medium text-purple-600">
                      <Link href="/dashboard" className="underline">Dashboard</Link>
                    </td>
                    <td className="p-3 text-gray-900">Audit Score</td>
                    <td className="p-3 text-gray-900">0-100+</td>
                    <td className="p-3 text-sm text-gray-700">Base + Marking (+20) + Testing (+15) + CI/CD (+10)</td>
                    <td className="p-3 text-sm text-green-600 font-semibold">Teaching ability ✓</td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3 font-medium text-purple-600">
                      <Link href="/categories" className="underline">Categories</Link>
                    </td>
                    <td className="p-3 text-gray-900">Performance %</td>
                    <td className="p-3 text-gray-900">0-100%</td>
                    <td className="p-3 text-sm text-gray-700">Integration, Differentiation, Resilience, Depth</td>
                    <td className="p-3 text-sm text-gray-600">Psychological fit</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '0.5rem', padding: '1.5rem', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#7f1d1d', marginBottom: '0.75rem' }}>
              ⚠️ Important: Persona Profiles Limitation
            </h3>
            <p style={{ color: '#374151', marginBottom: '0.75rem' }}>
              <strong style={{ color: '#111827' }}>Only ~100 out of 975 candidates have psychological profiles.</strong> The personas page shows 
              pre-analyzed candidates with performance data. Most candidates (including many top scorers) won't have 
              persona profiles available.
            </p>
            <div style={{ backgroundColor: 'white', borderRadius: '0.25rem', padding: '1rem', marginTop: '0.75rem' }}>
              <p style={{ fontSize: '0.875rem', color: '#374151', fontWeight: '500', marginBottom: '0.5rem' }}>Why this matters:</p>
              <ul style={{ listStyleType: 'disc', paddingLeft: '1.5rem', fontSize: '0.875rem', color: '#374151' }}>
                <li style={{ marginBottom: '0.25rem' }}>Clicking candidate names won't show profiles for most candidates</li>
                <li style={{ marginBottom: '0.25rem' }}>The "View Profile" link only appears when data exists</li>
                <li style={{ marginBottom: '0.25rem' }}>Use Dashboard scores as primary selection criteria</li>
                <li style={{ marginBottom: '0.25rem' }}>Psychological profiles are supplementary, not required</li>
              </ul>
            </div>
          </div>

          <div className="bg-purple-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-purple-900 mb-3">
              🎯 Simple Selection Strategy
            </h3>
            <ol className="list-decimal list-inside space-y-2 text-gray-700">
              <li>
                <strong>Use this unified score</strong> as your primary guide (combines all factors)
              </li>
              <li>
                <strong>Prioritize Triple-Threats</strong> - only {tripleThreats.length} candidates have this
              </li>
              <li>
                <strong>Check marking experience</strong> - critical for teaching/evaluation
              </li>
              <li>
                <strong>Review psychological fit</strong> if available in personas
              </li>
              <li>
                <strong>Interview top 5-7</strong> to assess communication skills
              </li>
            </ol>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-white rounded-lg p-6 shadow-lg">
            <h4 className="font-semibold text-gray-900 mb-3">📈 Score Distribution</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-700">
                <span>Triple-Threats:</span>
                <span className="font-bold text-gray-900">{tripleThreats.length} candidates</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>With Marking Exp:</span>
                <span className="font-bold text-gray-900">{audit.filter(a => a.marking_exp).length} candidates</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>With Testing:</span>
                <span className="font-bold text-gray-900">{audit.filter(a => a.testing_frameworks).length} candidates</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>With Performance Data:</span>
                <span className="font-bold text-gray-900">{performance.length} candidates</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-lg">
            <h4 className="font-semibold text-gray-900 mb-3">✅ Quick Actions</h4>
            <div className="space-y-2">
              <Link href="/dashboard" className="block p-3 bg-purple-100 text-purple-800 font-medium rounded hover:bg-purple-200 transition">
                View all candidates by Audit Score →
              </Link>
              <Link href="/categories" className="block p-3 bg-purple-100 text-purple-800 font-medium rounded hover:bg-purple-200 transition">
                Filter by performance categories →
              </Link>
              <Link href="/personas" className="block p-3 bg-purple-100 text-purple-800 font-medium rounded hover:bg-purple-200 transition">
                Browse psychological profiles →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}