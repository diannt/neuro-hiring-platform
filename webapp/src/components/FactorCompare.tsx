'use client';

type Factor = {
  name: string;
  target: number; // 0..1
  candidateAvg: number; // 0..1
};

const FACTORS: Factor[] = [
  { name: 'Cognitive Integration', target: 0.560, candidateAvg: 0.438 },
  { name: 'Differentiation', target: 0.800, candidateAvg: 0.415 },
  { name: 'Resilience', target: 0.700, candidateAvg: 0.520 },
  { name: 'Intellectual Depth', target: 0.840, candidateAvg: 0.638 },
  { name: 'Collaboration', target: 0.500, candidateAvg: 0.545 },
];

export function FactorCompare() {
  return (
    <div className="bg-white rounded-lg overflow-hidden shadow-lg">
      <div className="px-6 py-4 bg-gradient-to-r from-purple-500 to-purple-600 text-white font-semibold">
        Psychological vs Candidate Factors
      </div>
      <div className="p-6 space-y-4">
        {FACTORS.map((f) => (
          <div key={f.name} className="space-y-1">
            <div className="text-sm font-bold text-gray-900">{f.name}</div>
            <BarPair target={f.target} candidate={f.candidateAvg} />
            <div className="text-xs font-medium text-gray-700">
              Target {Math.round(f.target*100)}% vs Candidates {Math.round(f.candidateAvg*100)}%
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BarPair({ target, candidate }: { target: number; candidate: number }) {
  const t = Math.max(0, Math.min(1, target));
  const c = Math.max(0, Math.min(1, candidate));
  return (
    <div className="space-y-1">
      <div className="h-3 bg-gray-100 rounded">
        <div className="h-3 bg-blue-500 rounded" style={{ width: `${t*100}%` }} />
      </div>
      <div className="h-3 bg-gray-100 rounded">
        <div className="h-3 bg-emerald-500 rounded" style={{ width: `${c*100}%` }} />
      </div>
    </div>
  );
}


