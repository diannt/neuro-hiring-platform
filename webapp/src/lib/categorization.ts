// Comprehensive categorization system for all candidates
import { PerformanceMetrics } from './performance-data';

export type FactorCategory = 
  | 'Integrators'
  | 'Differentiators'
  | 'Resilient Adapters'
  | 'Deep Thinkers'
  | 'Collaborators'
  | 'Balanced Performers'
  | 'Specialists'
  | 'Generalists'
  | 'High Potential'
  | 'Development Needed';

export type PerformanceArchetype = 
  | 'Architect' // High integration + depth
  | 'Innovator' // High differentiation + creativity modifiers
  | 'Stabilizer' // High resilience + emotional stability
  | 'Scholar' // High depth + low collaboration
  | 'Facilitator' // High collaboration + integration
  | 'Versatalist' // Balanced across all factors
  | 'Specialist' // Single dominant factor
  | 'Emerging' // Lower scores but positive modifiers
  | 'Foundation' // Basic competency across factors;

export interface CandidateCategory {
  primary: FactorCategory;
  archetype: PerformanceArchetype;
  strengths: string[];
  development_areas: string[];
  modifier_profile: string;
}

// Factor thresholds for categorization
const THRESHOLDS = {
  high: 0.7,
  moderate: 0.5,
  low: 0.3
};

// Categorize based on dominant factor
export function getPrimaryCategory(metrics: PerformanceMetrics): FactorCategory {
  const factors = {
    integration: metrics.integration,
    differentiation: metrics.differentiation,
    resilience: metrics.resilience,
    depth: metrics.depth,
    collaboration: metrics.collaboration
  };

  // Find dominant factor
  const maxFactor = Math.max(...Object.values(factors));
  const dominantFactors = Object.entries(factors)
    .filter(([_, value]) => value === maxFactor)
    .map(([key, _]) => key);

  // Check for balanced profile
  const allFactors = Object.values(factors);
  const avg = allFactors.reduce((a, b) => a + b, 0) / allFactors.length;
  const variance = allFactors.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / allFactors.length;
  
  if (variance < 0.05 && avg > THRESHOLDS.moderate) {
    return 'Balanced Performers';
  }

  // Check for high performers
  if (allFactors.filter(f => f > THRESHOLDS.high).length >= 3) {
    return 'High Potential';
  }

  // Check for development needed
  if (allFactors.filter(f => f < THRESHOLDS.low).length >= 3) {
    return 'Development Needed';
  }

  // Categorize by dominant factor
  switch (dominantFactors[0]) {
    case 'integration':
      return 'Integrators';
    case 'differentiation':
      return 'Differentiators';
    case 'resilience':
      return 'Resilient Adapters';
    case 'depth':
      return 'Deep Thinkers';
    case 'collaboration':
      return 'Collaborators';
    default:
      return factors.differentiation > factors.integration ? 'Specialists' : 'Generalists';
  }
}

// Determine performance archetype
export function getArchetype(metrics: PerformanceMetrics): PerformanceArchetype {
  const { integration, differentiation, resilience, depth, collaboration } = metrics;
  
  // Architect: High integration + depth
  if (integration > THRESHOLDS.high && depth > THRESHOLDS.high) {
    return 'Architect';
  }
  
  // Innovator: High differentiation + creative modifiers
  if (differentiation > THRESHOLDS.high && 
      metrics.modifiers.some(m => m.includes('versatil') || m.includes('creative'))) {
    return 'Innovator';
  }
  
  // Stabilizer: High resilience + emotional stability
  if (resilience > THRESHOLDS.high && 
      metrics.modifiers.some(m => m.includes('emotional') || m.includes('stability'))) {
    return 'Stabilizer';
  }
  
  // Scholar: High depth + low collaboration
  if (depth > THRESHOLDS.high && collaboration < THRESHOLDS.moderate) {
    return 'Scholar';
  }
  
  // Facilitator: High collaboration + integration
  if (collaboration > THRESHOLDS.high && integration > THRESHOLDS.moderate) {
    return 'Facilitator';
  }
  
  // Versatalist: Balanced high performance
  const allHigh = [integration, differentiation, resilience, depth, collaboration]
    .every(f => f > THRESHOLDS.moderate);
  if (allHigh) {
    return 'Versatalist';
  }
  
  // Specialist: Single dominant factor
  const factors = [integration, differentiation, resilience, depth, collaboration];
  const highCount = factors.filter(f => f > THRESHOLDS.high).length;
  const lowCount = factors.filter(f => f < THRESHOLDS.low).length;
  if (highCount === 1 && lowCount >= 2) {
    return 'Specialist';
  }
  
  // Emerging: Lower scores but positive modifiers
  if (metrics.instrumental_performance < 0.5 && metrics.modifiers.length > 0) {
    return 'Emerging';
  }
  
  return 'Foundation';
}

// Identify strengths
export function identifyStrengths(metrics: PerformanceMetrics): string[] {
  const strengths: string[] = [];
  
  if (metrics.integration > THRESHOLDS.high) {
    strengths.push('Systems thinking');
    strengths.push('Concept integration');
  }
  
  if (metrics.differentiation > THRESHOLDS.high) {
    strengths.push('Domain expertise');
    strengths.push('Specialized knowledge');
  }
  
  if (metrics.resilience > THRESHOLDS.high) {
    strengths.push('Stress management');
    strengths.push('Adaptive capacity');
  }
  
  if (metrics.depth > THRESHOLDS.high) {
    strengths.push('Analytical thinking');
    strengths.push('Deep expertise');
  }
  
  if (metrics.collaboration > THRESHOLDS.high) {
    strengths.push('Team synergy');
    strengths.push('Communication');
  }
  
  // Add modifier-based strengths
  if (metrics.modifiers.includes('focused_execution')) {
    strengths.push('Execution focus');
  }
  
  if (metrics.modifiers.includes('deep_work_capability')) {
    strengths.push('Deep work');
  }
  
  if (metrics.modifiers.includes('versatility')) {
    strengths.push('Versatility');
  }
  
  return strengths.slice(0, 4); // Return top 4 strengths
}

// Identify development areas
export function identifyDevelopmentAreas(metrics: PerformanceMetrics): string[] {
  const areas: string[] = [];
  
  if (metrics.integration < THRESHOLDS.low) {
    areas.push('Cross-functional integration');
  }
  
  if (metrics.differentiation < THRESHOLDS.low) {
    areas.push('Specialization depth');
  }
  
  if (metrics.resilience < THRESHOLDS.low) {
    areas.push('Stress resilience');
  }
  
  if (metrics.depth < THRESHOLDS.low) {
    areas.push('Analytical depth');
  }
  
  if (metrics.collaboration < THRESHOLDS.low) {
    areas.push('Collaboration skills');
  }
  
  // Check for missing critical modifiers
  if (!metrics.modifiers.includes('emotional_stability') && metrics.resilience < THRESHOLDS.moderate) {
    areas.push('Emotional regulation');
  }
  
  return areas.slice(0, 3); // Return top 3 development areas
}

// Get modifier profile description
export function getModifierProfile(modifiers: string[]): string {
  if (modifiers.length === 0) {
    return 'Basic profile';
  }
  
  const profiles: Record<string, string> = {
    'focused_execution,versatility,emotional_stability': 'Triple-threat performer',
    'emotional_stability,deep_work_capability': 'Stable deep worker',
    'versatility,emotional_stability': 'Adaptable stabilizer',
    'focused_execution,deep_work_capability': 'Focused specialist',
    'emotional_stability': 'Emotionally grounded',
    'versatility': 'Flexible adapter',
    'focused_execution': 'Execution-oriented',
    'deep_work_capability': 'Deep focus capable'
  };
  
  const modifierKey = modifiers.sort().join(',');
  return profiles[modifierKey] || `${modifiers.length} performance modifiers`;
}

// Complete categorization
export function categorizeCandidate(metrics: PerformanceMetrics): CandidateCategory {
  return {
    primary: getPrimaryCategory(metrics),
    archetype: getArchetype(metrics),
    strengths: identifyStrengths(metrics),
    development_areas: identifyDevelopmentAreas(metrics),
    modifier_profile: getModifierProfile(metrics.modifiers)
  };
}

// Factor-based filtering
export interface FilterCriteria {
  minIntegration?: number;
  minDifferentiation?: number;
  minResilience?: number;
  minDepth?: number;
  minCollaboration?: number;
  categories?: FactorCategory[];
  archetypes?: PerformanceArchetype[];
  hasModifiers?: string[];
  minPerformance?: number;
}

export function filterCandidates(
  candidates: any[],
  criteria: FilterCriteria
): any[] {
  return candidates.filter(candidate => {
    const metrics = candidate.performance || {
      integration: parseFloat(candidate.integration) || 0,
      differentiation: parseFloat(candidate.differentiation) || 0,
      resilience: parseFloat(candidate.resilience) || 0,
      depth: parseFloat(candidate.depth) || 0,
      collaboration: parseFloat(candidate.collaboration) || 0,
      instrumental_performance: parseFloat(candidate.instrumental_performance) || 0,
      recognition_score: parseFloat(candidate.cluster_recognition) || 0,
      modifiers: candidate.modifiers ? candidate.modifiers.split(',').map((m: string) => m.trim()) : []
    };

    // Check factor thresholds
    if (criteria.minIntegration && metrics.integration < criteria.minIntegration) return false;
    if (criteria.minDifferentiation && metrics.differentiation < criteria.minDifferentiation) return false;
    if (criteria.minResilience && metrics.resilience < criteria.minResilience) return false;
    if (criteria.minDepth && metrics.depth < criteria.minDepth) return false;
    if (criteria.minCollaboration && metrics.collaboration < criteria.minCollaboration) return false;
    if (criteria.minPerformance && metrics.instrumental_performance < criteria.minPerformance) return false;

    // Check categories
    if (criteria.categories && criteria.categories.length > 0) {
      const category = getPrimaryCategory(metrics);
      if (!criteria.categories.includes(category)) return false;
    }

    // Check archetypes
    if (criteria.archetypes && criteria.archetypes.length > 0) {
      const archetype = getArchetype(metrics);
      if (!criteria.archetypes.includes(archetype)) return false;
    }

    // Check modifiers
    if (criteria.hasModifiers && criteria.hasModifiers.length > 0) {
      const hasAll = criteria.hasModifiers.every(mod => 
        metrics.modifiers.some((m: string) => m.includes(mod))
      );
      if (!hasAll) return false;
    }

    return true;
  });
}

// Sorting functions
export type SortField = 
  | 'instrumental_performance'
  | 'recognition_score'
  | 'integration'
  | 'differentiation'
  | 'resilience'
  | 'depth'
  | 'collaboration'
  | 'modifier_count';

export function sortCandidates(
  candidates: any[],
  field: SortField,
  ascending: boolean = false
): any[] {
  return [...candidates].sort((a, b) => {
    let aVal: number, bVal: number;
    
    if (field === 'modifier_count') {
      aVal = a.modifiers ? a.modifiers.split(',').length : 0;
      bVal = b.modifiers ? b.modifiers.split(',').length : 0;
    } else {
      aVal = parseFloat(a[field]) || 0;
      bVal = parseFloat(b[field]) || 0;
    }
    
    return ascending ? aVal - bVal : bVal - aVal;
  });
}

// Category statistics
export interface CategoryStats {
  category: FactorCategory;
  count: number;
  avgPerformance: number;
  topPerformer: any;
  distribution: {
    elite: number;
    strong: number;
    developing: number;
    below: number;
  };
}

export function getCategoryStatistics(candidates: any[]): CategoryStats[] {
  const categoryMap = new Map<FactorCategory, any[]>();
  
  // Group candidates by category
  candidates.forEach(candidate => {
    const metrics = {
      integration: parseFloat(candidate.integration) || 0,
      differentiation: parseFloat(candidate.differentiation) || 0,
      resilience: parseFloat(candidate.resilience) || 0,
      depth: parseFloat(candidate.depth) || 0,
      collaboration: parseFloat(candidate.collaboration) || 0,
      instrumental_performance: parseFloat(candidate.instrumental_performance) || 0,
      recognition_score: parseFloat(candidate.cluster_recognition) || 0,
      modifiers: candidate.modifiers ? candidate.modifiers.split(',').map((m: string) => m.trim()) : []
    };
    
    const category = getPrimaryCategory(metrics);
    if (!categoryMap.has(category)) {
      categoryMap.set(category, []);
    }
    categoryMap.get(category)!.push(candidate);
  });
  
  // Calculate statistics for each category
  const stats: CategoryStats[] = [];
  
  categoryMap.forEach((candidates, category) => {
    const performances = candidates.map(c => parseFloat(c.instrumental_performance) || 0);
    const avgPerformance = performances.reduce((a, b) => a + b, 0) / performances.length;
    
    const distribution = {
      elite: candidates.filter(c => parseFloat(c.instrumental_performance) >= 0.8).length,
      strong: candidates.filter(c => parseFloat(c.instrumental_performance) >= 0.6 && parseFloat(c.instrumental_performance) < 0.8).length,
      developing: candidates.filter(c => parseFloat(c.instrumental_performance) >= 0.4 && parseFloat(c.instrumental_performance) < 0.6).length,
      below: candidates.filter(c => parseFloat(c.instrumental_performance) < 0.4).length
    };
    
    const topPerformer = candidates.reduce((best, current) => 
      parseFloat(current.instrumental_performance) > parseFloat(best.instrumental_performance) ? current : best
    );
    
    stats.push({
      category,
      count: candidates.length,
      avgPerformance,
      topPerformer,
      distribution
    });
  });
  
  return stats.sort((a, b) => b.count - a.count);
}