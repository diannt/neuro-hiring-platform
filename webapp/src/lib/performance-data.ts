// Instrumental Performance Data Integration
// Generated from comparative cluster analysis

export interface PerformanceMetrics {
  recognition_score: number;
  instrumental_performance: number;
  integration: number;
  differentiation: number;
  resilience: number;
  depth: number;
  collaboration: number;
  modifiers: string[];
}

export interface CandidateProfile {
  name: string;
  email: string;
  location: string;
  salary: string;
  performance: PerformanceMetrics;
  cluster_tier: 'Elite' | 'Strong' | 'Developing' | 'Below Threshold';
}

// Psychological Profile Reference Model
export const psychologicalTargets = {
  graph_structure: {
    total_nodes: 200,
    total_edges: 5276,
    avg_connections: 52.76,
    clustering_coefficient: 0.560,  // Integration metric
    community_count: 5,
    differentiation: 0.800,
    hub_dominance: 0.945,  // Centrality bias
    degree_entropy: 6.225  // Structural predictability
  },
  personality_proxies: {
    openness: 0.250,
    conscientiousness: 0.560,
    extraversion: 1.000,
    agreeableness: 0.500,
    neuroticism: 0.000
  },
  refined_personality: {
    absorption: 46,  // 88th percentile
    intellectual_openness: 42,  // Very high
    interconnectedness: 48,
    universalism: 43,
    social_extraversion: 17,  // Low
    power_dominance: 17  // Low
  }
};

// Performance factor weights
export const performanceFactors = {
  cognitive_integration: {
    weight: 0.25,
    target: 0.560,
    description: 'Ability to integrate diverse concepts'
  },
  structural_differentiation: {
    weight: 0.20,
    target: 0.800,
    description: 'Ability to maintain distinct knowledge domains'
  },
  adaptive_resilience: {
    weight: 0.15,
    target: 0.70,
    description: 'Capacity to shift between stress and creative states'
  },
  intellectual_depth: {
    weight: 0.20,
    target: 0.84,
    description: 'Deep analytical and creative thinking'
  },
  collaborative_balance: {
    weight: 0.20,
    target: 0.50,
    description: 'Balance between autonomy and collaboration'
  }
};

// Cluster tier thresholds
export const tierThresholds = {
  elite: 0.8,
  strong: 0.6,
  developing: 0.4
};

export function getTierFromScore(score: number): CandidateProfile['cluster_tier'] {
  if (score >= tierThresholds.elite) return 'Elite';
  if (score >= tierThresholds.strong) return 'Strong';
  if (score >= tierThresholds.developing) return 'Developing';
  return 'Below Threshold';
}

// Generate radar chart data for candidate comparison
export function generateRadarData(candidate: PerformanceMetrics) {
  return {
    labels: [
      'Integration',
      'Differentiation', 
      'Resilience',
      'Depth',
      'Collaboration'
    ],
    datasets: [
      {
        label: 'Candidate',
        data: [
          candidate.integration,
          candidate.differentiation,
          candidate.resilience,
          candidate.depth,
          candidate.collaboration
        ],
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)'
      },
      {
        label: 'Target',
        data: [
          performanceFactors.cognitive_integration.target,
          performanceFactors.structural_differentiation.target,
          performanceFactors.adaptive_resilience.target,
          performanceFactors.intellectual_depth.target,
          performanceFactors.collaborative_balance.target
        ],
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.2)'
      }
    ]
  };
}

// Network graph configuration matching base analysis
export const graphConfig = {
  width: 800,
  height: 600,
  nodeRadius: 8,
  linkDistance: 50,
  chargeStrength: -300,
  centerStrength: 0.05,
  colors: {
    elite: '#2d5986',
    strong: '#557eaa',
    developing: '#e8a87c',
    below: '#d9534f'
  }
};