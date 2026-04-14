import os
import math

def predict_score(profile_data):
    """
    Advanced employability scoring engine.
    
    Evaluates candidates across multiple weighted dimensions:
    - Technical skill depth & breadth
    - CGPA / academic performance
    - Experience years
    - Project count
    - Certification count
    - Skill category diversity
    
    Returns a score from 1-99.
    """
    
    # ─── Weights (tuned for IT placement) ───
    W_SKILLS     = 0.30   # 30% — number & relevance of skills
    W_CGPA       = 0.20   # 20% — academic performance
    W_EXPERIENCE = 0.20   # 20% — years of experience
    W_PROJECTS   = 0.15   # 15% — project portfolio
    W_DIVERSITY  = 0.10   # 10% — skill category diversity
    W_CERTS      = 0.05   # 5%  — certifications
    
    # ─── Extract inputs ───
    skills = profile_data.get('skills', [])
    cgpa = float(profile_data.get('cgpa', 0))
    experience = int(profile_data.get('experience', 0))
    projects = int(profile_data.get('projects', 0))
    certifications = int(profile_data.get('certifications', 0))
    skill_categories = int(profile_data.get('skillCategories', 1))
    
    # ─── Dimension Scores (each normalized to 0-100) ───
    
    # Skills: logarithmic curve — diminishing returns after 15 skills
    skill_score = min(100, (math.log(len(skills) + 1) / math.log(16)) * 100) if skills else 0
    
    # CGPA: linear scale 0-10, boosted above 8.0
    if cgpa >= 9.0:
        cgpa_score = 95 + (cgpa - 9.0) * 5  
    elif cgpa >= 8.0:
        cgpa_score = 80 + (cgpa - 8.0) * 15
    elif cgpa >= 6.0:
        cgpa_score = 40 + (cgpa - 6.0) * 20
    else:
        cgpa_score = max(0, cgpa * 6.67)
    cgpa_score = min(100, cgpa_score)
    
    # Experience: logarithmic — 1yr=40, 3yr=70, 5yr=85, 10yr=95
    if experience > 0:
        exp_score = min(100, 40 + (math.log(experience) / math.log(10)) * 55)
    else:
        exp_score = 10  # Freshers still get a base
    
    # Projects: linear with cap at 10
    project_score = min(100, projects * 12)
    
    # Skill diversity: how many different categories are covered
    diversity_score = min(100, skill_categories * 15)
    
    # Certifications: bonus points
    cert_score = min(100, certifications * 25)
    
    # ─── Weighted Composite ───
    composite = (
        skill_score     * W_SKILLS +
        cgpa_score      * W_CGPA +
        exp_score       * W_EXPERIENCE +
        project_score   * W_PROJECTS +
        diversity_score * W_DIVERSITY +
        cert_score      * W_CERTS
    )
    
    # Clamp to 1-99
    final = max(1, min(99, round(composite, 1)))
    
    # ─── Build breakdown for transparency ───
    breakdown = {
        "technical_skills": round(skill_score, 1),
        "academic": round(cgpa_score, 1),
        "experience": round(exp_score, 1),
        "projects": round(project_score, 1),
        "skill_diversity": round(diversity_score, 1),
        "certifications": round(cert_score, 1),
        "weights": {
            "technical_skills": W_SKILLS,
            "academic": W_CGPA,
            "experience": W_EXPERIENCE,
            "projects": W_PROJECTS,
            "skill_diversity": W_DIVERSITY,
            "certifications": W_CERTS
        }
    }
    
    return final, breakdown
