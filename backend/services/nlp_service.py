import spacy
from spacy.matcher import PhraseMatcher
from typing import List, Dict

# Predefined skill list (can be expanded)
SKILLS_DB = {
    "Frontend": [
        "HTML", "CSS", "JavaScript", "React", "Vue", "Angular", "TypeScript", 
        "Next.js", "Tailwind CSS", "Bootstrap", "SASS", "Redux"
    ],
    "Backend": [
        "Python", "Node.js", "Java", "C++", "C#", "Go", "Ruby", "FastAPI", 
        "Flask", "Django", "Express", "Spring Boot", "Laravel"
    ],
    "Databases": [
        "MongoDB", "PostgreSQL", "MySQL", "Redis", "SQLite", "Firebase", "Oracle"
    ],
    "Cloud/DevOps": [
        "AWS", "Azure", "GCP", "Docker", "Kubernetes", "CI/CD", "Jenkins", 
        "Terraform", "Ansible", "Nginx", "Linux"
    ],
    "AI/ML": [
        "TensorFlow", "PyTorch", "Scikit-learn", "Pandas", "NumPy", "Keras", 
        "SpaCy", "NLTK", "OpenCV", "NLP", "Machine Learning", "Deep Learning"
    ],
    "Tools": [
        "Git", "GitHub", "VS Code", "Postman", "Jira", "Trello", "Slack", "Figma"
    ],
    "Action Verbs": [
        "Led", "Developed", "Implemented", "Optimized", "Collaborated", "Managed",
        "Designed", "Created", "Improved", "Reduced", "Increased", "Spearheaded",
        "Coordinated", "Analyzed", "Structured", "Built"
    ],
    "Soft Skills": [
        "Leadership", "Communication", "Teamwork", "Problem Solving", "Agile",
        "Scrum", "Management", "Mentoring", "Presentation", "Strategic Planning"
    ]
}

class NLPService:
    def __init__(self):
        try:
            self.nlp = spacy.load("en_core_web_sm")
        except OSError:
            # Fallback if model is not downloaded
            import os
            os.system("python -m spacy download en_core_web_sm")
            self.nlp = spacy.load("en_core_web_sm")
        
        self.matcher = PhraseMatcher(self.nlp.vocab, attr="LOWER")
        
        # Add patterns for each skill category
        for category, skills in SKILLS_DB.items():
            patterns = [self.nlp.make_doc(skill) for skill in skills]
            self.matcher.add(category, patterns)

    def extract_skills(self, text: str) -> Dict[str, List[str]]:
        doc = self.nlp(text)
        matches = self.matcher(doc)
        
        found_skills = {category: set() for category in SKILLS_DB.keys()}
        
        for match_id, start, end in matches:
            category = self.nlp.vocab.strings[match_id]
            span = doc[start:end]
            found_skills[category].add(span.text)
            
        # Convert sets back to lists for JSON serialization
        return {k: sorted(list(v)) for k, v in found_skills.items() if v}

# Singleton instance
nlp_service = NLPService()
