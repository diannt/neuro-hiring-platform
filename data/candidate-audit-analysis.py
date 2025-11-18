import json
import pandas as pd
from datetime import datetime, timedelta
from collections import defaultdict
import re

# Load the data
with open('form-submissions.json', 'r') as f:
    data = json.load(f)

def parse_submission_date(date_str):
    """Parse submission date string to datetime"""
    try:
        # Format: "2025-01-28 09:02:16.000000"
        return datetime.strptime(date_str.split('.')[0], "%Y-%m-%d %H:%M:%S")
    except:
        return None

def calculate_recency_score(submission_date):
    """Calculate recency score based on submission date"""
    if not submission_date:
        return 0
    
    now = datetime(2025, 1, 29)  # Current date for analysis
    days_ago = (now - submission_date).days
    
    if days_ago <= 1:
        return 100  # Submitted today/yesterday
    elif days_ago <= 3:
        return 90   # Within 3 days
    elif days_ago <= 7:
        return 70   # Within a week
    elif days_ago <= 14:
        return 50   # Within 2 weeks
    elif days_ago <= 30:
        return 30   # Within a month
    else:
        return 10   # Older than a month

def identify_marking_experience(candidate):
    """Identify grading/marking/assessment experience"""
    marking_keywords = [
        'grader', 'marking', 'assessment', 'evaluation', 'examiner',
        'reviewer', 'scorer', 'instructor', 'professor', 'teacher',
        'tutor', 'ta', 'teaching assistant', 'educator', 'trainer',
        'curriculum', 'course', 'mentor', 'coach'
    ]
    
    marking_exp = {
        'has_marking': False,
        'roles': [],
        'companies': [],
        'score': 0
    }
    
    # Check work experiences
    for exp in candidate.get('work_experiences', []):
        role = exp.get('roleName', '').lower()
        company = exp.get('company', '').lower()
        
        for keyword in marking_keywords:
            if keyword in role or keyword in company:
                marking_exp['has_marking'] = True
                marking_exp['roles'].append(exp.get('roleName', ''))
                marking_exp['companies'].append(exp.get('company', ''))
                
                # Score based on role type
                if any(x in role for x in ['professor', 'instructor', 'teacher']):
                    marking_exp['score'] += 30
                elif any(x in role for x in ['tutor', 'ta', 'teaching assistant', 'grader']):
                    marking_exp['score'] += 20
                elif any(x in role for x in ['reviewer', 'mentor', 'coach', 'trainer']):
                    marking_exp['score'] += 15
                else:
                    marking_exp['score'] += 10
                break
    
    # Check education for teaching/research roles
    education = candidate.get('education', {})
    for degree in education.get('degrees', []):
        if 'education' in degree.get('subject', '').lower():
            marking_exp['score'] += 10
            
    return marking_exp

def analyze_testing_skills(candidate):
    """Analyze testing and QA capabilities"""
    testing_keywords = {
        'unit_testing': ['jest', 'mocha', 'junit', 'pytest', 'unittest', 'testing'],
        'qa_tools': ['selenium', 'cypress', 'playwright', 'puppeteer', 'testcafe'],
        'qa_roles': ['qa', 'quality assurance', 'test', 'tester', 'sdet'],
        'ci_cd': ['jenkins', 'ci/cd', 'github actions', 'gitlab', 'travis', 'circleci'],
        'methodology': ['agile', 'scrum', 'tdd', 'bdd']
    }
    
    testing_profile = {
        'has_testing': False,
        'testing_skills': [],
        'qa_experience': False,
        'ci_cd_experience': False,
        'score': 0
    }
    
    # Check skills
    skills = [s.lower() for s in candidate.get('skills', [])]
    for category, keywords in testing_keywords.items():
        for keyword in keywords:
            if any(keyword in skill for skill in skills):
                testing_profile['has_testing'] = True
                testing_profile['testing_skills'].append(keyword)
                
                if category == 'unit_testing':
                    testing_profile['score'] += 15
                elif category == 'qa_tools':
                    testing_profile['score'] += 20
                elif category == 'ci_cd':
                    testing_profile['ci_cd_experience'] = True
                    testing_profile['score'] += 15
                elif category == 'methodology':
                    testing_profile['score'] += 10
    
    # Check work experience for QA roles
    for exp in candidate.get('work_experiences', []):
        role = exp.get('roleName', '').lower()
        for qa_keyword in testing_keywords['qa_roles']:
            if qa_keyword in role:
                testing_profile['qa_experience'] = True
                testing_profile['score'] += 30
                break
    
    return testing_profile

def calculate_recent_activity_score(candidate):
    """Calculate score based on recent professional activity"""
    activity_score = 0
    current_year = 2025
    
    # Check for current/recent work
    for exp in candidate.get('work_experiences', []):
        # Assuming most recent experience is current if no end date
        activity_score += 20
        break
    
    # Check for recent education
    education = candidate.get('education', {})
    for degree in education.get('degrees', []):
        end_date = degree.get('endDate', '')
        if 'present' in end_date.lower() or 'current' in end_date.lower() or 'progress' in end_date.lower():
            activity_score += 30  # Currently studying
        elif end_date and end_date.isdigit():
            try:
                year = int(end_date)
                if year >= current_year - 1:
                    activity_score += 25  # Graduated recently
                elif year >= current_year - 3:
                    activity_score += 15
            except:
                pass
    
    return activity_score

# Process all candidates
audit_results = []
for candidate in data:
    submission_date = parse_submission_date(candidate.get('submitted_at', ''))
    recency_score = calculate_recency_score(submission_date)
    marking_exp = identify_marking_experience(candidate)
    testing_profile = analyze_testing_skills(candidate)
    activity_score = calculate_recent_activity_score(candidate)
    
    # Calculate composite audit score
    audit_score = (
        recency_score * 0.25 +  # 25% weight for submission recency
        marking_exp['score'] * 0.35 +  # 35% weight for marking/grading experience
        testing_profile['score'] * 0.25 +  # 25% weight for testing capabilities
        activity_score * 0.15  # 15% weight for recent professional activity
    )
    
    audit_results.append({
        'name': candidate.get('name', ''),
        'email': candidate.get('email', ''),
        'location': candidate.get('location', ''),
        'submitted_at': candidate.get('submitted_at', ''),
        'submission_date': submission_date,
        'recency_score': recency_score,
        'has_marking_exp': marking_exp['has_marking'],
        'marking_roles': ', '.join(marking_exp['roles'][:3]) if marking_exp['roles'] else '',
        'marking_score': marking_exp['score'],
        'has_testing_exp': testing_profile['has_testing'],
        'qa_experience': testing_profile['qa_experience'],
        'ci_cd_experience': testing_profile['ci_cd_experience'],
        'testing_skills': ', '.join(list(set(testing_profile['testing_skills']))[:5]),
        'testing_score': testing_profile['score'],
        'activity_score': activity_score,
        'audit_score': audit_score,
        'salary_expectation': candidate.get('annual_salary_expectation', {}).get('full-time', ''),
        'work_exp_count': len(candidate.get('work_experiences', [])),
        'skills_count': len(candidate.get('skills', []))
    })

# Create DataFrame for analysis
df_audit = pd.DataFrame(audit_results)

# Sort by audit score
df_audit = df_audit.sort_values('audit_score', ascending=False)

print("=" * 80)
print("CANDIDATE AUDIT ANALYSIS - MARKING & TESTING PIPELINE")
print("=" * 80)
print(f"\nTotal Candidates Analyzed: {len(df_audit)}")
print(f"Analysis Date: January 29, 2025\n")

# Submission Recency Analysis
print("\n1. SUBMISSION RECENCY ANALYSIS")
print("-" * 50)
recency_groups = {
    100: "Last 24 hours",
    90: "Last 3 days", 
    70: "Last week",
    50: "Last 2 weeks",
    30: "Last month",
    10: "Over a month ago"
}

for score, label in recency_groups.items():
    count = len(df_audit[df_audit['recency_score'] == score])
    if count > 0:
        percentage = (count / len(df_audit)) * 100
        print(f"{label}: {count} candidates ({percentage:.1f}%)")

# Marking/Grading Experience Analysis
print("\n2. MARKING/GRADING EXPERIENCE ANALYSIS")
print("-" * 50)
marking_candidates = df_audit[df_audit['has_marking_exp'] == True]
print(f"Candidates with marking/grading experience: {len(marking_candidates)} ({len(marking_candidates)/len(df_audit)*100:.1f}%)")

if len(marking_candidates) > 0:
    print("\nTop 10 Candidates with Marking Experience:")
    print("-" * 50)
    for idx, row in marking_candidates.head(10).iterrows():
        print(f"\n{row['name']}")
        print(f"  Email: {row['email']}")
        print(f"  Location: {row['location']}")
        print(f"  Marking Roles: {row['marking_roles']}")
        print(f"  Marking Score: {row['marking_score']}")
        print(f"  Submitted: {row['submitted_at']}")
        print(f"  Overall Audit Score: {row['audit_score']:.1f}")

# Testing Pipeline Analysis
print("\n3. TESTING PIPELINE CAPABILITIES")
print("-" * 50)
testing_candidates = df_audit[df_audit['has_testing_exp'] == True]
qa_candidates = df_audit[df_audit['qa_experience'] == True]
cicd_candidates = df_audit[df_audit['ci_cd_experience'] == True]

print(f"Candidates with testing skills: {len(testing_candidates)} ({len(testing_candidates)/len(df_audit)*100:.1f}%)")
print(f"Candidates with QA experience: {len(qa_candidates)} ({len(qa_candidates)/len(df_audit)*100:.1f}%)")
print(f"Candidates with CI/CD experience: {len(cicd_candidates)} ({len(cicd_candidates)/len(df_audit)*100:.1f}%)")

# Combined Excellence - Recent submissions with both marking and testing
print("\n4. TOP CANDIDATES - RECENT + MARKING + TESTING")
print("-" * 50)
elite_audit = df_audit[
    (df_audit['recency_score'] >= 70) &  # Submitted within last week
    (df_audit['has_marking_exp'] == True) &
    (df_audit['has_testing_exp'] == True)
].head(10)

if len(elite_audit) > 0:
    print(f"\nFound {len(elite_audit)} candidates with recent submissions + marking + testing experience:\n")
    for idx, row in elite_audit.iterrows():
        print(f"\n{row['name']}")
        print(f"  Email: {row['email']}")
        print(f"  Location: {row['location']}")
        print(f"  Submitted: {row['submitted_at']}")
        print(f"  Marking Roles: {row['marking_roles']}")
        print(f"  Testing Skills: {row['testing_skills']}")
        print(f"  Salary: {row['salary_expectation']}")
        print(f"  Audit Score: {row['audit_score']:.1f}")
else:
    print("No candidates found with all three criteria")

# Overall Top 20 by Audit Score
print("\n5. TOP 20 CANDIDATES BY COMPREHENSIVE AUDIT SCORE")
print("-" * 50)
print("(Weighted: 25% recency, 35% marking exp, 25% testing, 15% recent activity)\n")

for idx, row in df_audit.head(20).iterrows():
    marking_flag = "✓" if row['has_marking_exp'] else "✗"
    testing_flag = "✓" if row['has_testing_exp'] else "✗"
    qa_flag = "✓" if row['qa_experience'] else "✗"
    
    print(f"\n{row['name']} - Score: {row['audit_score']:.1f}")
    print(f"  Email: {row['email']}")
    print(f"  Location: {row['location']}")
    print(f"  Submitted: {row['submitted_at']}")
    print(f"  Marking: {marking_flag} | Testing: {testing_flag} | QA: {qa_flag}")
    if row['marking_roles']:
        print(f"  Roles: {row['marking_roles']}")
    if row['testing_skills']:
        print(f"  Testing: {row['testing_skills']}")

# Export detailed audit results
df_audit.to_csv('candidate_audit_results.csv', index=False)
print("\n" + "=" * 80)
print("Detailed audit results exported to: candidate_audit_results.csv")

# Summary Statistics
print("\n6. SUMMARY STATISTICS")
print("-" * 50)
print(f"Average Audit Score: {df_audit['audit_score'].mean():.1f}")
print(f"Median Audit Score: {df_audit['audit_score'].median():.1f}")
print(f"Max Audit Score: {df_audit['audit_score'].max():.1f}")

# Identify gaps
print("\n7. IDENTIFIED GAPS")
print("-" * 50)
no_marking_no_testing = df_audit[
    (df_audit['has_marking_exp'] == False) & 
    (df_audit['has_testing_exp'] == False)
]
print(f"Candidates with neither marking nor testing experience: {len(no_marking_no_testing)} ({len(no_marking_no_testing)/len(df_audit)*100:.1f}%)")

old_submissions = df_audit[df_audit['recency_score'] <= 30]
print(f"Candidates with stale submissions (>2 weeks old): {len(old_submissions)} ({len(old_submissions)/len(df_audit)*100:.1f}%)")