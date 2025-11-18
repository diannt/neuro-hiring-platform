import json
import pandas as pd
from collections import Counter
import numpy as np

# Load the data
with open('form-submissions.json', 'r') as f:
    data = json.load(f)

# Convert to DataFrame for easier analysis
df = pd.DataFrame(data)

# Analysis functions
def extract_tech_stack(skills):
    """Categorize technical skills"""
    if not skills:
        return []
    
    categories = {
        'frontend': ['React', 'Angular', 'Vue JS', 'Next JS', 'TypeScript', 'JavaScript', 'HTML/CSS', 'TailwindCSS', 'Bootstrap'],
        'backend': ['Python', 'Django', 'Flask', 'Node JS', 'Express', 'Java', 'GoLang', 'PHP', 'Ruby', 'C#', 'NET'],
        'mobile': ['React Native', 'Flutter', 'Swift', 'Kotlin'],
        'database': ['SQL', 'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'Elasticsearch'],
        'cloud': ['Amazon Web Services', 'Azure', 'Google Cloud Platform', 'Docker', 'Kubernetes'],
        'data_science': ['Machine Learning', 'Data Analysis', 'Pandas', 'NumPy', 'TensorFlow', 'PyTorch'],
        'devops': ['Jenkins', 'Terraform', 'Ansible', 'CI/CD', 'GitLab']
    }
    
    found_categories = []
    for skill in skills:
        for category, keywords in categories.items():
            if any(keyword in skill for keyword in keywords):
                found_categories.append(category)
    return list(set(found_categories))

def calculate_experience_score(experiences):
    """Calculate experience score based on roles and companies"""
    if not experiences:
        return 0
    
    score = len(experiences) * 10
    for exp in experiences:
        role = exp.get('roleName', '').lower()
        if any(x in role for x in ['senior', 'lead', 'principal', 'chief', 'cto', 'director', 'manager']):
            score += 20
        elif any(x in role for x in ['engineer', 'developer', 'architect']):
            score += 15
        elif 'intern' in role:
            score += 5
    return min(score, 100)

def calculate_education_score(education):
    """Calculate education score"""
    if not education or not education.get('degrees'):
        return 0
    
    highest = education.get('highest_level', '')
    score = 0
    
    level_scores = {
        'Doctorate': 100,
        'Ph.D': 100,
        'Master\'s Degree': 80,
        'Bachelor\'s Degree': 60,
        'Associate\'s Degree': 40,
        'High School Diploma': 20
    }
    
    score = level_scores.get(highest, 0)
    
    # Bonus for top schools
    for degree in education.get('degrees', []):
        if degree.get('isTop50'):
            score += 10
        if degree.get('isTop25'):
            score += 10
            
    return min(score, 100)

def has_pedagogical_experience(candidate):
    """Check for teaching/tutoring experience"""
    experiences = candidate.get('work_experiences', [])
    for exp in experiences:
        role = exp.get('roleName', '').lower()
        if any(x in role for x in ['tutor', 'teacher', 'instructor', 'professor', 'educator', 'trainer']):
            return True
    return False

def calculate_overall_score(candidate):
    """Calculate overall candidate score"""
    tech_stack = extract_tech_stack(candidate.get('skills', []))
    exp_score = calculate_experience_score(candidate.get('work_experiences', []))
    edu_score = calculate_education_score(candidate.get('education', {}))
    has_pedagogy = has_pedagogical_experience(candidate)
    
    # Weighted scoring
    tech_weight = len(tech_stack) * 10
    pedagogy_bonus = 20 if has_pedagogy else 0
    
    total_score = (exp_score * 0.35 + edu_score * 0.25 + tech_weight * 0.3 + pedagogy_bonus * 0.1)
    
    return {
        'name': candidate.get('name', ''),
        'email': candidate.get('email', ''),
        'location': candidate.get('location', ''),
        'salary_expectation': candidate.get('annual_salary_expectation', {}).get('full-time', '$0'),
        'tech_stack': tech_stack,
        'experience_score': exp_score,
        'education_score': edu_score,
        'has_pedagogy': has_pedagogy,
        'total_score': total_score,
        'skills_count': len(candidate.get('skills', [])),
        'work_exp_count': len(candidate.get('work_experiences', []))
    }

# Process all candidates
scored_candidates = []
for candidate in data:
    scored_candidates.append(calculate_overall_score(candidate))

# Create DataFrame for clustering
df_scored = pd.DataFrame(scored_candidates)

# Define clusters
def assign_cluster(row):
    """Assign candidates to clusters based on their profiles"""
    score = row['total_score']
    has_pedagogy = row['has_pedagogy']
    tech_depth = len(row['tech_stack'])
    
    if score >= 70 and has_pedagogy and tech_depth >= 3:
        return 'Tier 1: Elite Instructor-Developers'
    elif score >= 70 and tech_depth >= 3:
        return 'Tier 1: Elite Developers'
    elif score >= 50 and has_pedagogy:
        return 'Tier 2: Strong Instructor-Developers'
    elif score >= 50:
        return 'Tier 2: Strong Developers'
    elif score >= 30 and has_pedagogy:
        return 'Tier 3: Promising Instructor-Developers'
    elif score >= 30:
        return 'Tier 3: Promising Developers'
    else:
        return 'Tier 4: Entry Level'

df_scored['cluster'] = df_scored.apply(assign_cluster, axis=1)

# Generate summary statistics
print("=== CANDIDATE CLUSTERING ANALYSIS ===\n")
print(f"Total Candidates Analyzed: {len(df_scored)}\n")

print("CLUSTER DISTRIBUTION:")
print("-" * 50)
cluster_counts = df_scored['cluster'].value_counts()
for cluster, count in cluster_counts.items():
    percentage = (count / len(df_scored)) * 100
    print(f"{cluster}: {count} ({percentage:.1f}%)")

print("\n\nTOP CANDIDATES BY CLUSTER:")
print("=" * 80)

for cluster in sorted(df_scored['cluster'].unique()):
    print(f"\n{cluster}")
    print("-" * 80)
    cluster_df = df_scored[df_scored['cluster'] == cluster].sort_values('total_score', ascending=False).head(5)
    
    for idx, row in cluster_df.iterrows():
        print(f"\nName: {row['name']}")
        print(f"Email: {row['email']}")
        print(f"Location: {row['location']}")
        print(f"Salary: {row['salary_expectation']}")
        print(f"Tech Stack: {', '.join(row['tech_stack']) if row['tech_stack'] else 'None listed'}")
        print(f"Experience Score: {row['experience_score']:.1f}")
        print(f"Education Score: {row['education_score']:.1f}")
        print(f"Has Teaching Experience: {'Yes' if row['has_pedagogy'] else 'No'}")
        print(f"Overall Score: {row['total_score']:.1f}")
        print("-" * 40)

# Export to CSV for further analysis
df_scored.to_csv('candidate_clusters.csv', index=False)
print("\n\nDetailed results exported to: candidate_clusters.csv")

# Key insights
print("\n\nKEY INSIGHTS:")
print("=" * 80)

# Tech stack analysis
all_tech_stacks = []
for stacks in df_scored['tech_stack']:
    all_tech_stacks.extend(stacks)
tech_counter = Counter(all_tech_stacks)

print("\nMost Common Technology Categories:")
for tech, count in tech_counter.most_common(5):
    print(f"  - {tech}: {count} candidates")

# Pedagogical experience
pedagogy_count = df_scored['has_pedagogy'].sum()
print(f"\nCandidates with Teaching/Tutoring Experience: {pedagogy_count} ({(pedagogy_count/len(df_scored)*100):.1f}%)")

# Location analysis
location_counts = df['location'].value_counts().head(10)
print("\nTop 10 Locations:")
for loc, count in location_counts.items():
    print(f"  - {loc}: {count} candidates")

# Salary expectations
salary_values = []
for candidate in data:
    salary = candidate.get('annual_salary_expectation', {}).get('full-time', '')
    if salary and salary != '':
        try:
            salary_num = int(salary.replace('$', '').replace(',', ''))
            salary_values.append(salary_num)
        except:
            pass

if salary_values:
    print(f"\nSalary Expectations:")
    print(f"  - Median: ${np.median(salary_values):,.0f}")
    print(f"  - Average: ${np.mean(salary_values):,.0f}")
    print(f"  - Min: ${min(salary_values):,.0f}")
    print(f"  - Max: ${max(salary_values):,.0f}")