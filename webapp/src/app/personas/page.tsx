'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import PersonaProfile from '@/components/PersonaProfile';
import { PerformanceMetrics } from '@/lib/performance-data';
import { Navigation } from '@/components/Navigation';

interface CandidateData {
  name: string;
  email: string;
  location: string;
  salary: string;
  cluster_recognition: string;
  instrumental_performance: string;
  integration: string;
  differentiation: string;
  resilience: string;
  depth: string;
  collaboration: string;
  modifiers: string;
}

export default function PersonasPage() {
  const searchParams = useSearchParams();
  const candidateParam = searchParams.get('candidate');
  
  const [candidates, setCandidates] = useState<CandidateData[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [requestedCandidate, setRequestedCandidate] = useState<string | null>(null);

  useEffect(() => {
    // Load instrumental performance analysis data
    fetch('/api/performance-data')
      .then(res => res.json())
      .then(data => {
        setCandidates(data);
        
        // Try to find the candidate from URL parameter
        if (candidateParam) {
          setRequestedCandidate(candidateParam);
          const found = data.find((c: CandidateData) => 
            c.email === candidateParam || 
            c.name?.toLowerCase() === candidateParam.toLowerCase()
          );
          if (found) {
            setSelectedCandidate(found);
            setNotFound(false);
          } else {
            // If not found, show first candidate but set notFound flag
            setSelectedCandidate(data[0]);
            setNotFound(true);
          }
        } else if (data.length > 0) {
          setSelectedCandidate(data[0]);
          setNotFound(false);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Error loading data:', err);
        // Fallback to loading CSV directly
        loadCSVData();
      });
  }, [candidateParam]);

  const loadCSVData = async () => {
    try {
      const response = await fetch('/instrumental_performance_analysis.csv');
      const text = await response.text();
      const lines = text.split('\n');
      const headers = lines[0].split(',');
      
      const data = lines.slice(1, 21).map(line => {
        const values = line.split(',');
        const obj: any = {};
        headers.forEach((header, index) => {
          obj[header.trim()] = values[index]?.trim() || '';
        });
        return obj;
      }).filter(obj => obj.name);
      
      setCandidates(data);
      
      // Try to find the candidate from URL parameter
      if (candidateParam) {
        setRequestedCandidate(candidateParam);
        const found = data.find((c: any) => 
          c.email === candidateParam || 
          c.name?.toLowerCase() === candidateParam.toLowerCase()
        );
        if (found) {
          setSelectedCandidate(found);
          setNotFound(false);
        } else {
          setSelectedCandidate(data[0]);
          setNotFound(true);
        }
      } else if (data.length > 0) {
        setSelectedCandidate(data[0]);
        setNotFound(false);
      }
      setLoading(false);
    } catch (err) {
      console.error('Error loading CSV:', err);
      setLoading(false);
    }
  };

  const formatCandidateData = (candidate: CandidateData) => {
    const performance: PerformanceMetrics = {
      recognition_score: parseFloat(candidate.cluster_recognition) || 0,
      instrumental_performance: parseFloat(candidate.instrumental_performance) || 0,
      integration: parseFloat(candidate.integration) || 0,
      differentiation: parseFloat(candidate.differentiation) || 0,
      resilience: parseFloat(candidate.resilience) || 0,
      depth: parseFloat(candidate.depth) || 0,
      collaboration: parseFloat(candidate.collaboration) || 0,
      modifiers: candidate.modifiers ? candidate.modifiers.split(',').map(m => m.trim()) : []
    };

    return {
      name: candidate.name,
      email: candidate.email,
      location: candidate.location,
      salary: candidate.salary,
      performance
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500 to-purple-700 p-8">
        <Navigation />
        <div className="loading-container">
          <div className="spinner"></div>
          <p className="text-white">Loading performance data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 to-purple-700 p-8">
      <Navigation />
      <header className="text-white mb-6">
        <h1 className="text-3xl font-bold">Candidate Persona Profiles</h1>
        <p className="text-white/80">Psychological Network Analysis with Instrumental Performance Metrics</p>
      </header>

      {notFound && requestedCandidate && (
        <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-800 p-4 mb-6 rounded-r">
          <p className="font-semibold mb-2">⚠️ Candidate Not Found</p>
          <p>The requested candidate "{requestedCandidate}" doesn't have psychological profile data.</p>
          <p className="text-sm mt-2">Only ~100 of 975 candidates have pre-computed psychological profiles. Showing available profiles below.</p>
        </div>
      )}

      <div className="content-container">
        <aside className="candidates-list">
          <h2>Top Performers</h2>
          <div className="candidates-scroll">
            {candidates.map((candidate, idx) => (
              <div
                key={idx}
                className={`candidate-item ${selectedCandidate?.email === candidate.email ? 'selected' : ''}`}
                onClick={() => setSelectedCandidate(candidate)}
              >
                <div className="candidate-name">{candidate.name}</div>
                <div className="candidate-score">
                  {(parseFloat(candidate.instrumental_performance) * 100).toFixed(0)}%
                </div>
                <div className="candidate-location">{candidate.location}</div>
              </div>
            ))}
          </div>
        </aside>

        <main className="profile-container">
          {selectedCandidate ? (
            <PersonaProfile candidateData={formatCandidateData(selectedCandidate)} />
          ) : (
            <div className="no-selection">
              <p>Select a candidate to view their persona profile</p>
            </div>
          )}
        </main>
      </div>

      <style jsx>{`
        .content-container {
          display: flex;
          gap: 2rem;
          max-width: 1600px;
          margin: 0 auto;
        }
        
        .candidates-list {
          width: 300px;
          background: white;
          border-radius: 8px;
          padding: 1.5rem;
          box-shadow: 0 4px 6px rgba(0,0,0,0.1);
          height: fit-content;
          max-height: 70vh;
          display: flex;
          flex-direction: column;
        }
        
        .candidates-list h2 {
          margin: 0 0 1rem 0;
          color: #333;
          font-weight: bold;
        }
        
        .candidates-scroll {
          overflow-y: auto;
          flex: 1;
        }
        
        .candidate-item {
          padding: 1rem;
          border: 2px solid #e0e0e0;
          border-radius: 6px;
          margin-bottom: 0.5rem;
          cursor: pointer;
          transition: all 0.2s;
          background: white;
        }
        
        .candidate-item:hover {
          background: #f0f4ff;
          border-color: #667eea;
          transform: translateX(4px);
        }
        
        .candidate-item.selected {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border-color: #764ba2;
          box-shadow: 0 4px 8px rgba(118, 75, 162, 0.3);
        }
        
        .candidate-name {
          font-weight: 600;
          margin-bottom: 0.25rem;
        }
        
        .candidate-item:not(.selected) .candidate-name {
          color: #333;
        }
        
        .candidate-item.selected .candidate-name {
          color: white;
        }
        
        .candidate-score {
          font-size: 1.25rem;
          font-weight: bold;
          margin-bottom: 0.25rem;
        }
        
        .candidate-item:not(.selected) .candidate-score {
          color: #667eea;
        }
        
        .candidate-item.selected .candidate-score {
          color: white;
        }
        
        .candidate-location {
          font-size: 0.875rem;
        }
        
        .candidate-item:not(.selected) .candidate-location {
          color: #666;
        }
        
        .candidate-item.selected .candidate-location {
          color: rgba(255, 255, 255, 0.8);
        }
        
        .profile-container {
          flex: 1;
          background: white;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          overflow: hidden;
        }
        
        .no-selection {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 400px;
          color: #666;
        }
        
        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
        }
        
        .spinner {
          width: 50px;
          height: 50px;
          border: 4px solid #f3f3f3;
          border-top: 4px solid #2d5986;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}