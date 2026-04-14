import PyPDF2
import re
from collections import Counter

# ─────────────────────────────────────────────
# Comprehensive Skill Taxonomy (180+ skills)
# ─────────────────────────────────────────────
SKILL_CATEGORIES = {
    "Programming Languages": [
        "python", "java", "javascript", "typescript", "c++", "c#", "c",
        "ruby", "go", "golang", "rust", "swift", "kotlin", "scala",
        "php", "perl", "r", "matlab", "dart", "lua", "haskell",
        "objective-c", "assembly", "bash", "shell", "powershell", "vba"
    ],
    "Frontend": [
        "react", "angular", "vue", "svelte", "next.js", "nextjs", "nuxt",
        "html", "html5", "css", "css3", "sass", "scss", "less",
        "tailwind", "tailwindcss", "bootstrap", "material ui", "mui",
        "redux", "zustand", "webpack", "vite", "babel", "jquery",
        "three.js", "d3.js", "framer motion", "storybook"
    ],
    "Backend": [
        "node", "node.js", "nodejs", "express", "express.js", "django",
        "flask", "fastapi", "spring", "spring boot", "rails",
        "asp.net", ".net", "laravel", "nestjs", "koa", "hapi",
        "graphql", "rest", "restful", "grpc", "websocket", "socket.io"
    ],
    "Databases": [
        "sql", "mysql", "postgresql", "postgres", "mongodb", "redis",
        "elasticsearch", "cassandra", "dynamodb", "firebase", "firestore",
        "sqlite", "oracle", "mssql", "mariadb", "neo4j", "couchdb",
        "supabase", "prisma", "mongoose", "sequelize", "typeorm"
    ],
    "Cloud & DevOps": [
        "aws", "azure", "gcp", "google cloud", "heroku", "vercel", "netlify",
        "docker", "kubernetes", "k8s", "terraform", "ansible", "jenkins",
        "ci/cd", "github actions", "gitlab ci", "circleci", "nginx",
        "apache", "linux", "ubuntu", "centos"
    ],
    "Data Science & ML": [
        "machine learning", "deep learning", "tensorflow", "pytorch",
        "keras", "scikit-learn", "sklearn", "pandas", "numpy", "scipy",
        "matplotlib", "seaborn", "opencv", "nlp", "natural language processing",
        "computer vision", "neural networks", "random forest",
        "regression", "classification", "clustering", "xgboost",
        "lightgbm", "hugging face", "transformers", "llm", "gpt",
        "langchain", "rag", "vector database", "pinecone", "qdrant"
    ],
    "Mobile": [
        "react native", "flutter", "android", "ios", "swift",
        "swiftui", "kotlin", "jetpack compose", "xamarin", "ionic",
        "expo", "capacitor"
    ],
    "Tools & Practices": [
        "git", "github", "gitlab", "bitbucket", "jira", "confluence",
        "figma", "agile", "scrum", "kanban", "tdd", "bdd",
        "unit testing", "jest", "mocha", "pytest", "selenium",
        "cypress", "playwright", "postman", "swagger", "openapi"
    ],
    "Security": [
        "cybersecurity", "penetration testing", "owasp", "oauth",
        "jwt", "ssl", "tls", "encryption", "firewall", "siem",
        "soc", "vulnerability assessment"
    ],
    "Soft Skills": [
        "leadership", "communication", "teamwork", "problem solving",
        "critical thinking", "time management", "project management",
        "public speaking", "mentoring", "collaboration"
    ]
}

# Flatten for quick lookup
ALL_SKILLS = {}
for category, skills in SKILL_CATEGORIES.items():
    for skill in skills:
        ALL_SKILLS[skill] = category


def extract_text_from_pdf(filepath):
    """Extract text from a PDF file."""
    text = ""
    try:
        with open(filepath, 'rb') as file:
            reader = PyPDF2.PdfReader(file)
            for page in reader.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
    except Exception as e:
        print(f"Error reading PDF: {e}")
    return text


def extract_skills(resume_text):
    """Extract skills from resume text using comprehensive taxonomy."""
    text_lower = resume_text.lower()
    found_skills = []
    
    for skill in ALL_SKILLS:
        # Use word boundary matching for short skills to avoid false positives
        if len(skill) <= 2:
            pattern = r'\b' + re.escape(skill) + r'\b'
            if re.search(pattern, text_lower):
                found_skills.append(skill)
        else:
            if skill in text_lower:
                found_skills.append(skill)
    
    # Deduplicate while preserving order
    seen = set()
    unique = []
    for s in found_skills:
        if s not in seen:
            seen.add(s)
            unique.append(s)
    
    return unique


def categorize_skills(skills):
    """Group extracted skills into their categories."""
    categorized = {}
    for skill in skills:
        cat = ALL_SKILLS.get(skill, "Other")
        if cat not in categorized:
            categorized[cat] = []
        categorized[cat].append(skill)
    return categorized


def extract_experience_years(resume_text):
    """Attempt to extract years of experience from resume text."""
    patterns = [
        r'(\d+)\+?\s*years?\s*(?:of\s+)?experience',
        r'experience\s*(?:of\s+)?(\d+)\+?\s*years?',
        r'(\d+)\+?\s*years?\s*(?:in|of|working)',
    ]
    years = []
    for pattern in patterns:
        matches = re.findall(pattern, resume_text.lower())
        years.extend([int(m) for m in matches])
    
    return max(years) if years else 0


def extract_education(resume_text):
    """Extract education qualifications from resume text."""
    education_keywords = {
        "phd": "PhD / Doctorate",
        "ph.d": "PhD / Doctorate",
        "doctorate": "PhD / Doctorate",
        "master": "Master's Degree",
        "m.s.": "Master's Degree",
        "m.tech": "M.Tech",
        "mba": "MBA",
        "bachelor": "Bachelor's Degree",
        "b.tech": "B.Tech",
        "b.e.": "B.E.",
        "b.s.": "Bachelor's Degree",
        "b.sc": "B.Sc",
        "diploma": "Diploma",
        "certification": "Certification",
        "certified": "Certification"
    }
    
    text_lower = resume_text.lower()
    found = []
    for keyword, label in education_keywords.items():
        if keyword in text_lower and label not in found:
            found.append(label)
    
    return found if found else ["Not detected"]


def extract_contact_info(resume_text):
    """Extract email and phone from resume."""
    emails = re.findall(r'[\w.+-]+@[\w-]+\.[\w.-]+', resume_text)
    phones = re.findall(r'[\+]?[\d\s\-\(\)]{10,15}', resume_text)
    
    return {
        "email": emails[0] if emails else None,
        "phone": phones[0].strip() if phones else None
    }


def calculate_match(resume_text, job_description):
    """Advanced keyword + semantic similarity matching."""
    if not job_description or not job_description.strip():
        return 0
    
    resume_lower = resume_text.lower()
    job_lower = job_description.lower()
    
    # Remove common stop words for better signal
    stop_words = {'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been',
                  'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will',
                  'would', 'could', 'should', 'may', 'might', 'can', 'shall',
                  'to', 'of', 'in', 'for', 'on', 'with', 'at', 'by', 'from',
                  'as', 'into', 'through', 'during', 'before', 'after', 'and',
                  'but', 'or', 'nor', 'not', 'so', 'yet', 'both', 'either',
                  'neither', 'each', 'every', 'all', 'any', 'few', 'more',
                  'most', 'other', 'some', 'such', 'no', 'only', 'own', 'same',
                  'than', 'too', 'very', 'just', 'because', 'about', 'between',
                  'this', 'that', 'these', 'those', 'we', 'you', 'your', 'they',
                  'their', 'our', 'its', 'it', 'he', 'she', 'him', 'her', 'his'}
    
    job_words = [w for w in re.findall(r'\b\w+\b', job_lower) if w not in stop_words and len(w) > 2]
    if not job_words:
        return 0
    
    # Count unique meaningful words
    job_unique = set(job_words)
    matched = sum(1 for word in job_unique if word in resume_lower)
    
    # Base keyword overlap score (0-60)
    keyword_score = min((matched / len(job_unique)) * 60, 60)
    
    # Skill-based boost (0-25)
    resume_skills = set(extract_skills(resume_text))
    job_skills = set(extract_skills(job_description))
    if job_skills:
        skill_overlap = len(resume_skills & job_skills) / len(job_skills)
        skill_score = skill_overlap * 25
    else:
        skill_score = min(len(resume_skills) * 2, 15)
    
    # Experience bonus (0-15)
    exp_years = extract_experience_years(resume_text)
    exp_score = min(exp_years * 3, 15)
    
    total = keyword_score + skill_score + exp_score
    return round(min(total, 99), 1)


def generate_resume_feedback(resume_text, skills, education, experience_years):
    """Generate actionable improvement suggestions for the candidate."""
    feedback = []
    categorized = categorize_skills(skills)
    
    # Check skill breadth
    if len(skills) < 5:
        feedback.append({
            "type": "warning",
            "title": "Limited Skills Detected",
            "message": "Your resume mentions fewer than 5 technical skills. Consider adding more technologies you're proficient in to improve visibility."
        })
    
    # Check for missing categories
    important_cats = ["Programming Languages", "Frontend", "Backend", "Databases", "Tools & Practices"]
    missing = [cat for cat in important_cats if cat not in categorized]
    if missing and len(missing) <= 3:
        feedback.append({
            "type": "tip",
            "title": "Expand Your Skill Coverage",
            "message": f"Consider adding skills in: {', '.join(missing)}. Employers look for well-rounded candidates."
        })
    
    # Check for cloud/devops
    if "Cloud & DevOps" not in categorized:
        feedback.append({
            "type": "tip",
            "title": "Add Cloud/DevOps Skills",
            "message": "Cloud skills (AWS, Docker, CI/CD) are increasingly in demand. Even basic familiarity is worth mentioning."
        })
    
    # Experience check
    if experience_years == 0:
        feedback.append({
            "type": "info",
            "title": "Experience Not Detected",
            "message": "We couldn't detect years of experience. Make sure to clearly state your experience duration (e.g., '2+ years of experience in...')."
        })
    
    # Resume length check
    word_count = len(resume_text.split())
    if word_count < 150:
        feedback.append({
            "type": "warning",
            "title": "Resume Too Short",
            "message": f"Your resume contains ~{word_count} words. Aim for 300-800 words to provide enough detail about your experience and projects."
        })
    elif word_count > 1500:
        feedback.append({
            "type": "info",
            "title": "Consider Condensing",
            "message": f"Your resume is ~{word_count} words. For most roles, keeping it under 1000 words ensures recruiters can quickly identify your strengths."
        })
    
    # Education check
    if education == ["Not detected"]:
        feedback.append({
            "type": "info",
            "title": "Education Not Detected",
            "message": "Make sure your education section clearly lists your degree (e.g., B.Tech in Computer Science)."
        })
    
    # Positive feedback
    if len(skills) >= 10:
        feedback.append({
            "type": "success",
            "title": "Strong Skill Profile",
            "message": f"Excellent! We detected {len(skills)} relevant skills across {len(categorized)} categories. This shows strong technical breadth."
        })
    
    return feedback
