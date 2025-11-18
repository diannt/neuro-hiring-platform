import json
import pandas as pd
import numpy as np
from collections import defaultdict

# Load candidate data
with open('form-submissions.json', 'r') as f:
    candidates = json.load(f)

# Load previous cluster analysis if available
try:
    df_clusters = pd.read_csv('candidate_clusters.csv')
    df_audit = pd.read_csv('candidate_audit_results.csv')
except:
    print("Warning: Previous analysis files not found")
    df_clusters = None
    df_audit = None

print("=" * 80)
print("COMPARATIVE ANALYSIS: CLUSTER RECOGNITION & INSTRUMENTAL PERFORMANCE")
print("=" * 80)
print("\nComparing psychological profile metrics with candidate clustering patterns\n")

# Define psychological profile metrics from the graph analysis
psychological_metrics = {
    'graph_structure': {
        'total_nodes': 200,
        'total_edges': 5276,
        'avg_connections': 52.76,
        'clustering_coefficient': 0.560,  # Integration metric
        'community_count': 5,
        'differentiation': 0.800,
        'hub_dominance': 0.945,  # Centrality bias
        'degree_entropy': 6.225  # Structural predictability
    },
    'personality_proxies': {
        'openness': 0.250,
        'conscientiousness': 0.560,
        'extraversion': 1.000,
        'agreeableness': 0.500,
        'neuroticism': 0.000
    },
    'refined_personality': {  # From synthesized profile
        'absorption': 46,  # 88th percentile
        'intellectual_openness': 42,  # Very high
        'interconnectedness': 48,
        'universalism': 43,
        'social_extraversion': 17,  # Low
        'power_dominance': 17  # Low
    }
}

# Define instrumental performance factors based on psychological insights
performance_factors = {
    'cognitive_integration': {
        'weight': 0.25,
        'target': psychological_metrics['graph_structure']['clustering_coefficient'],
        'description': 'Ability to integrate diverse concepts'
    },
    'structural_differentiation': {
        'weight': 0.20,
        'target': psychological_metrics['graph_structure']['differentiation'],
        'description': 'Ability to maintain distinct knowledge domains'
    },
    'adaptive_resilience': {
        'weight': 0.15,
        'target': 0.70,  # Derived from emotional transitions in profile
        'description': 'Capacity to shift between stress and creative states'
    },
    'intellectual_depth': {
        'weight': 0.20,
        'target': psychological_metrics['refined_personality']['intellectual_openness'] / 50,
        'description': 'Deep analytical and creative thinking'
    },
    'collaborative_balance': {
        'weight': 0.20,
        'target': 0.50,  # Balance between extraversion metrics
        'description': 'Balance between autonomy and collaboration'
    }
}

def calculate_cluster_recognition_score(candidate):
    """Calculate how well candidate fits psychological cluster patterns"""
    score = 0
    
    # Extract candidate features
    skills = candidate.get('skills', [])
    experiences = candidate.get('work_experiences', [])
    education = candidate.get('education', {})
    
    # 1. Cognitive Integration (diverse skill connections)
    skill_categories = set()
    tech_mapping = {
        'frontend': ['React', 'Angular', 'Vue', 'JavaScript', 'TypeScript'],
        'backend': ['Python', 'Django', 'Java', 'Node', 'PHP'],
        'data': ['Machine Learning', 'Data Analysis', 'SQL', 'Pandas'],
        'cloud': ['AWS', 'Azure', 'Docker', 'Kubernetes'],
        'mobile': ['React Native', 'Flutter', 'Swift']
    }
    
    for skill in skills:
        for category, keywords in tech_mapping.items():
            if any(k in skill for k in keywords):
                skill_categories.add(category)
    
    integration_score = min(len(skill_categories) / 3, 1.0)  # Normalize to 0-1
    
    # 2. Structural Differentiation (variety in roles)
    role_types = set()
    for exp in experiences:
        role = exp.get('roleName', '').lower()
        if 'engineer' in role or 'developer' in role:
            role_types.add('technical')
        if 'manager' in role or 'lead' in role:
            role_types.add('leadership')
        if 'consultant' in role:
            role_types.add('consulting')
        if 'teacher' in role or 'tutor' in role:
            role_types.add('education')
        if 'analyst' in role or 'scientist' in role:
            role_types.add('analytical')
    
    differentiation_score = min(len(role_types) / 3, 1.0)
    
    # 3. Adaptive Resilience (career transitions)
    transition_score = min(len(experiences) / 5, 1.0) if experiences else 0
    
    # 4. Intellectual Depth (education level + diversity)
    depth_score = 0
    highest_level = education.get('highest_level', '')
    if 'Doctorate' in highest_level or 'Ph.D' in highest_level:
        depth_score = 1.0
    elif 'Master' in highest_level:
        depth_score = 0.8
    elif 'Bachelor' in highest_level:
        depth_score = 0.6
    
    # Bonus for multiple degrees
    degree_count = len(education.get('degrees', []))
    if degree_count > 2:
        depth_score = min(depth_score + 0.2, 1.0)
    
    # 5. Collaborative Balance (mix of team and individual indicators)
    collab_score = 0.5  # Default balanced
    for exp in experiences:
        role = exp.get('roleName', '').lower()
        if 'team' in role or 'lead' in role or 'manager' in role:
            collab_score = min(collab_score + 0.1, 1.0)
        if 'independent' in role or 'freelance' in role.lower():
            collab_score = max(collab_score - 0.1, 0)
    
    # Calculate weighted cluster recognition score
    recognition_score = (
        integration_score * performance_factors['cognitive_integration']['weight'] +
        differentiation_score * performance_factors['structural_differentiation']['weight'] +
        transition_score * performance_factors['adaptive_resilience']['weight'] +
        depth_score * performance_factors['intellectual_depth']['weight'] +
        collab_score * performance_factors['collaborative_balance']['weight']
    )
    
    return {
        'recognition_score': recognition_score,
        'integration': integration_score,
        'differentiation': differentiation_score,
        'resilience': transition_score,
        'depth': depth_score,
        'collaboration': collab_score
    }

def calculate_instrumental_performance(candidate, cluster_metrics):
    """Calculate instrumental performance based on psychological factors"""
    
    # Base performance from cluster recognition
    base_performance = cluster_metrics['recognition_score']
    
    # Instrumental modifiers based on psychological profile alignment
    modifiers = []
    
    # High hub dominance (0.945) suggests focused execution
    if cluster_metrics['integration'] > 0.7:
        modifiers.append(('focused_execution', 0.1))
    
    # High differentiation (0.800) suggests versatility
    if cluster_metrics['differentiation'] > 0.6:
        modifiers.append(('versatility', 0.1))
    
    # Low neuroticism (0.000) suggests stability
    if cluster_metrics['resilience'] > 0.5:
        modifiers.append(('emotional_stability', 0.15))
    
    # High intellectual openness with low social extraversion suggests deep work
    if cluster_metrics['depth'] > 0.7 and cluster_metrics['collaboration'] < 0.7:
        modifiers.append(('deep_work_capability', 0.2))
    
    # Calculate final instrumental performance
    instrumental_score = base_performance
    for modifier_name, modifier_value in modifiers:
        instrumental_score += modifier_value
    
    instrumental_score = min(instrumental_score, 1.0)  # Cap at 1.0
    
    return instrumental_score, modifiers

# Analyze all candidates
results = []
for candidate in candidates:
    cluster_metrics = calculate_cluster_recognition_score(candidate)
    instrumental_score, modifiers = calculate_instrumental_performance(candidate, cluster_metrics)
    
    results.append({
        'name': candidate.get('name', ''),
        'email': candidate.get('email', ''),
        'location': candidate.get('location', ''),
        'cluster_recognition': cluster_metrics['recognition_score'],
        'instrumental_performance': instrumental_score,
        'integration': cluster_metrics['integration'],
        'differentiation': cluster_metrics['differentiation'],
        'resilience': cluster_metrics['resilience'],
        'depth': cluster_metrics['depth'],
        'collaboration': cluster_metrics['collaboration'],
        'modifiers': ', '.join([m[0] for m in modifiers]),
        'salary': candidate.get('annual_salary_expectation', {}).get('full-time', '')
    })

# Create DataFrame and sort by instrumental performance
df_results = pd.DataFrame(results)
df_results = df_results.sort_values('instrumental_performance', ascending=False)

print("\n1. CLUSTER RECOGNITION PATTERNS")
print("-" * 50)
print(f"Average Cluster Recognition Score: {df_results['cluster_recognition'].mean():.3f}")
print(f"Std Dev: {df_results['cluster_recognition'].std():.3f}")
print(f"Top 10%: > {df_results['cluster_recognition'].quantile(0.9):.3f}")
print(f"Top 25%: > {df_results['cluster_recognition'].quantile(0.75):.3f}")

print("\n2. INSTRUMENTAL PERFORMANCE DISTRIBUTION")
print("-" * 50)
print(f"Average Instrumental Performance: {df_results['instrumental_performance'].mean():.3f}")
print(f"Std Dev: {df_results['instrumental_performance'].std():.3f}")
print(f"Top 10%: > {df_results['instrumental_performance'].quantile(0.9):.3f}")
print(f"Top 25%: > {df_results['instrumental_performance'].quantile(0.75):.3f}")

print("\n3. PERFORMANCE FACTOR CORRELATIONS")
print("-" * 50)
correlations = {
    'Integration-Performance': df_results['integration'].corr(df_results['instrumental_performance']),
    'Differentiation-Performance': df_results['differentiation'].corr(df_results['instrumental_performance']),
    'Resilience-Performance': df_results['resilience'].corr(df_results['instrumental_performance']),
    'Depth-Performance': df_results['depth'].corr(df_results['instrumental_performance']),
    'Collaboration-Performance': df_results['collaboration'].corr(df_results['instrumental_performance'])
}

for factor, corr in correlations.items():
    print(f"{factor}: {corr:.3f}")

print("\n4. TOP 20 CANDIDATES BY INSTRUMENTAL PERFORMANCE")
print("-" * 50)
print("(Aligned with psychological profile patterns)\n")

for idx, row in df_results.head(20).iterrows():
    print(f"{row['name']} - Performance: {row['instrumental_performance']:.3f}")
    print(f"  Email: {row['email']}")
    print(f"  Location: {row['location']}")
    print(f"  Cluster Recognition: {row['cluster_recognition']:.3f}")
    print(f"  Key Factors: Int:{row['integration']:.2f} Diff:{row['differentiation']:.2f} "
          f"Res:{row['resilience']:.2f} Depth:{row['depth']:.2f} Collab:{row['collaboration']:.2f}")
    if row['modifiers']:
        print(f"  Performance Modifiers: {row['modifiers']}")
    print(f"  Salary: {row['salary']}")
    print()

print("\n5. CLUSTER QUALITY INSIGHTS")
print("-" * 50)

# Identify high-performance clusters
high_performers = df_results[df_results['instrumental_performance'] > 0.7]
print(f"High Performers (>0.7): {len(high_performers)} ({len(high_performers)/len(df_results)*100:.1f}%)")

# Analyze modifier patterns
all_modifiers = []
for mods in df_results['modifiers']:
    if mods:
        all_modifiers.extend(mods.split(', '))

from collections import Counter
modifier_counts = Counter(all_modifiers)
print("\nMost Common Performance Modifiers:")
for modifier, count in modifier_counts.most_common(5):
    print(f"  {modifier}: {count} candidates")

print("\n6. PSYCHOLOGICAL ALIGNMENT ANALYSIS")
print("-" * 50)

# Compare with target psychological metrics
avg_metrics = {
    'integration': df_results['integration'].mean(),
    'differentiation': df_results['differentiation'].mean(),
    'resilience': df_results['resilience'].mean(),
    'depth': df_results['depth'].mean(),
    'collaboration': df_results['collaboration'].mean()
}

print("Average Candidate Metrics vs Psychological Targets:")
for metric, avg_value in avg_metrics.items():
    if metric in ['integration', 'differentiation']:
        target = psychological_metrics['graph_structure'].get(
            'clustering_coefficient' if metric == 'integration' else 'differentiation'
        )
        diff = avg_value - target
        print(f"  {metric.capitalize()}: {avg_value:.3f} (target: {target:.3f}, diff: {diff:+.3f})")

print("\n7. RECOMMENDED CLUSTER FORMATION")
print("-" * 50)

# Group by performance tiers
tier1 = df_results[df_results['instrumental_performance'] >= 0.8]
tier2 = df_results[(df_results['instrumental_performance'] >= 0.6) & 
                   (df_results['instrumental_performance'] < 0.8)]
tier3 = df_results[(df_results['instrumental_performance'] >= 0.4) & 
                   (df_results['instrumental_performance'] < 0.6)]

print(f"Tier 1 (Elite Performers, ≥0.8): {len(tier1)} candidates")
print(f"Tier 2 (Strong Performers, 0.6-0.8): {len(tier2)} candidates")
print(f"Tier 3 (Developing Performers, 0.4-0.6): {len(tier3)} candidates")
print(f"Below Threshold (<0.4): {len(df_results) - len(tier1) - len(tier2) - len(tier3)} candidates")

# Export results
df_results.to_csv('instrumental_performance_analysis.csv', index=False)
print("\n" + "=" * 80)
print("Detailed results exported to: instrumental_performance_analysis.csv")