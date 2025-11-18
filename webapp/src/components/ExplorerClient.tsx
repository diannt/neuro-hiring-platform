'use client';

import { CandidateTable } from '@/components/CandidateTable';
import { Navigation } from '@/components/Navigation';

interface ExplorerClientProps {
  candidates: any[];
}

export function ExplorerClient({ candidates }: ExplorerClientProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 to-purple-700 p-8">
      <Navigation />
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-semibold text-gray-900">Candidate Explorer</h1>
          <span className="text-gray-600">{candidates.length} candidates</span>
        </div>
        <CandidateTable initial={candidates} />
      </div>
    </div>
  );
}