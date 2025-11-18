export type GraphCoefficients = {
  clustering: number;
  differentiation: number;
  centralityBias: number;
  entropy: number;
  isolatedCount: number;
};

// From synthesized_psychological_profile.md and llm_analysis_output.md
export const DEFAULT_COEFFICIENTS: GraphCoefficients = {
  clustering: 0.560,
  differentiation: 0.800,
  centralityBias: 0.945,
  entropy: 6.225,
  isolatedCount: 4,
};
