from flask import Flask, request, jsonify
from flask_cors import CORS
from resume_analyzer import (
    extract_text_from_pdf, calculate_match, extract_skills,
    categorize_skills, extract_experience_years, extract_education,
    extract_contact_info, generate_resume_feedback
)
from placement_predictor import predict_score
import os

app = Flask(__name__)
CORS(app)
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max upload


@app.route('/analyze-resume', methods=['POST'])
def analyze_resume():
    if 'resume' not in request.files:
        return jsonify({"error": "No resume file provided"}), 400

    resume_file = request.files['resume']
    job_description = request.form.get('job_description', '')

    temp_path = "temp_resume.pdf"
    resume_file.save(temp_path)

    # ─── Core extraction ───
    text = extract_text_from_pdf(temp_path)
    skills = extract_skills(text)
    categorized_skills = categorize_skills(skills)
    match_score = calculate_match(text, job_description)
    experience_years = extract_experience_years(text)
    education = extract_education(text)
    contact = extract_contact_info(text)
    feedback = generate_resume_feedback(text, skills, education, experience_years)

    if os.path.exists(temp_path):
        os.remove(temp_path)

    return jsonify({
        "match_score": match_score,
        "extracted_skills": skills,
        "categorized_skills": categorized_skills,
        "experience_years": experience_years,
        "education": education,
        "contact": contact,
        "feedback": feedback,
        "word_count": len(text.split()),
        "raw_text_preview": text[:500]
    })


@app.route('/predict-placement', methods=['POST'])
def predict_placement():
    data = request.json
    if not data:
        return jsonify({"error": "No profile data provided"}), 400

    score, breakdown = predict_score(data)

    return jsonify({
        "employability_score": score,
        "breakdown": breakdown
    })


@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        "status": "ok",
        "service": "TalentHire AI Engine v2.0",
        "capabilities": [
            "resume_parsing",
            "skill_extraction",
            "skill_categorization",
            "experience_detection",
            "education_detection",
            "job_matching",
            "placement_prediction",
            "resume_feedback"
        ]
    })


if __name__ == '__main__':
    app.run(port=5001, debug=True)
