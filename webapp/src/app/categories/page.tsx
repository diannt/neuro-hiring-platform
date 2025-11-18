'use client';

import { useEffect, useState } from 'react';
import { getCategoryStatistics, FilterCriteria, filterCandidates, sortCandidates, SortField } from '@/lib/categorization';
import Link from 'next/link';
import { Navigation } from '@/components/Navigation';

export default function CategoriesPage() {
  const [allCandidates, setAllCandidates] = useState<any[]>([]);
  const [filteredCandidates, setFilteredCandidates] = useState<any[]>([]);
  const [categoryStats, setCategoryStats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('instrumental_performance');

  useEffect(() => {
    fetch('/api/all-candidates')
      .then(res => res.json())
      .then(data => {
        setAllCandidates(data);
        setFilteredCandidates(data);
        setCategoryStats(getCategoryStatistics(data));
        setLoading(false);
      });
  }, []);

  const handleCategoryFilter = (category: string) => {
    setSelectedCategory(category);
    if (category === 'all') {
      setFilteredCandidates(allCandidates);
    } else {
      const filtered = allCandidates.filter(c => c.category === category);
      setFilteredCandidates(filtered);
    }
  };

  const handleSort = (field: SortField) => {
    setSortField(field);
    const sorted = sortCandidates(filteredCandidates, field);
    setFilteredCandidates(sorted);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500 to-purple-700 p-8">
        <Navigation />
        <div className="text-white text-center mt-8">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 to-purple-700 p-8">
      <Navigation />
      <header className="text-white mb-6">
        <h1 className="text-3xl font-bold">Candidate Factor Categories</h1>
        <p className="text-white/80">All {allCandidates.length} candidates categorized by instrumental performance factors</p>
      </header>

      <div className="stats-grid">
        <div 
          className={`stat-card ${selectedCategory === 'all' ? 'selected' : ''}`}
          onClick={() => handleCategoryFilter('all')}
        >
          <h3>All Candidates</h3>
          <div className="count">{allCandidates.length}</div>
        </div>
        {categoryStats.map(stat => (
          <div 
            key={stat.category}
            className={`stat-card ${selectedCategory === stat.category ? 'selected' : ''}`}
            onClick={() => handleCategoryFilter(stat.category)}
          >
            <h3>{stat.category}</h3>
            <div className="count">{stat.count}</div>
            <div className="avg">Avg: {(stat.avgPerformance * 100).toFixed(1)}%</div>
          </div>
        ))}
      </div>

      <div className="controls">
        <label>Sort by:</label>
        <select value={sortField} onChange={(e) => handleSort(e.target.value as SortField)}>
          <option value="instrumental_performance">Performance</option>
          <option value="integration">Integration</option>
          <option value="differentiation">Differentiation</option>
          <option value="resilience">Resilience</option>
          <option value="depth">Depth</option>
          <option value="collaboration">Collaboration</option>
        </select>
      </div>

      <div className="candidates-table">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Archetype</th>
              <th>Performance</th>
              <th>Strengths</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredCandidates.slice(0, 50).map((candidate, idx) => (
              <tr key={idx}>
                <td>{candidate.name}</td>
                <td><span className="category-badge">{candidate.category}</span></td>
                <td>{candidate.archetype}</td>
                <td>{(parseFloat(candidate.instrumental_performance) * 100).toFixed(1)}%</td>
                <td>{candidate.strengths?.join(', ') || '-'}</td>
                <td>
                  <Link href={`/personas?candidate=${candidate.email}`}>
                    View Profile
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <style jsx>{`
        .categories-page { 
          padding: 2rem; 
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
        }
        header { 
          margin-bottom: 2rem;
          color: white;
        }
        header h1 {
          font-size: 2.5rem;
          margin-bottom: 0.5rem;
        }
        header p {
          opacity: 0.9;
        }
        .stats-grid { 
          display: grid; 
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
          margin-bottom: 2rem;
        }
        .stat-card {
          background: rgba(255, 255, 255, 0.95);
          padding: 1.5rem;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.3s;
          border: 2px solid transparent;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .stat-card:hover { 
          transform: translateY(-4px);
          box-shadow: 0 8px 12px rgba(0, 0, 0, 0.15);
        }
        .stat-card.selected { 
          border-color: #764ba2;
          background: white;
          box-shadow: 0 8px 16px rgba(118, 75, 162, 0.3);
        }
        .stat-card h3 {
          color: #333;
          font-size: 1rem;
          margin-bottom: 0.5rem;
        }
        .count { 
          font-size: 2rem; 
          font-weight: bold; 
          color: #667eea;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .avg { 
          color: #666; 
          margin-top: 0.5rem;
          font-size: 0.875rem;
        }
        .controls { 
          margin-bottom: 1.5rem;
          background: white;
          padding: 1rem;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 1rem;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .controls label {
          font-weight: 600;
          color: #333 !important;
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        .controls select {
          padding: 0.5rem 1rem;
          border: 2px solid #e0e0e0;
          border-radius: 6px;
          font-size: 1rem;
          background: white;
          cursor: pointer;
          transition: border-color 0.2s;
        }
        .controls select:hover {
          border-color: #667eea;
        }
        .controls select:focus {
          outline: none;
          border-color: #764ba2;
        }
        .candidates-table { 
          background: white; 
          border-radius: 12px; 
          overflow: hidden;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        table { 
          width: 100%;
          border-collapse: collapse;
        }
        th, td { 
          padding: 1rem; 
          text-align: left;
          color: #333;
        }
        th { 
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          font-weight: 600;
        }
        tbody tr {
          background: white;
          border-bottom: 1px solid #e0e0e0;
          transition: background 0.2s;
        }
        tbody tr:hover {
          background: #f8f9fa;
        }
        tbody tr td {
          color: #333 !important;
          font-weight: 500;
        }
        .category-badge {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 0.3rem 0.75rem;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 500;
          display: inline-block;
        }
        a {
          color: #667eea;
          text-decoration: none;
          font-weight: 500;
          transition: color 0.2s;
        }
        a:hover {
          color: #764ba2;
          text-decoration: underline;
        }
      `}</style>
    </div>
  );
}