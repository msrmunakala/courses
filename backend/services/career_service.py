from typing import List, Dict, Any

ROLE_MAPPING = {
    "ML Engineer": ["Python", "TensorFlow", "PyTorch", "Scikit-learn", "NumPy", "Pandas", "NLP", "Deep Learning", "Machine Learning"],
    "Web Developer": ["HTML", "CSS", "JavaScript", "React", "Vue", "Angular", "Next.js", "Tailwind CSS", "Bootstrap", "TypeScript"],
    "Backend Developer": ["Python", "Node.js", "FastAPI", "Django", "Flask", "PostgreSQL", "MongoDB", "Redis", "MySQL", "Express"],
    "Data Scientist": ["Python", "Pandas", "NumPy", "Scikit-learn", "Matplotlib", "SQL", "Statistics", "Data Analysis"],
    "Cloud Engineer": ["AWS", "Azure", "GCP", "Docker", "Kubernetes", "Linux", "Nginx", "Terraform"],
    "Full Stack Developer": ["React", "Node.js", "FastAPI", "JavaScript", "HTML", "CSS", "PostgreSQL", "MongoDB", "Next.js"]
}

class CareerService:
    def predict_roles(self, extracted_skills: Dict[str, List[str]]) -> List[Dict[str, Any]]:
        # Flatten skills from all categories into one list
        all_skills = set()
        for skills in extracted_skills.values():
            all_skills.update(skills)
            
        role_scores = []
        
        for role, required_skills in ROLE_MAPPING.items():
            # Find the intersection of user skills and role-required skills
            matched = [skill for skill in required_skills if skill in all_skills]
            match_count = len(matched)
            
            if match_count > 0:
                score = (match_count / len(required_skills)) * 100
                role_scores.append({
                    "role": role,
                    "score": round(score, 1),
                    "matched_skills": matched,
                    "explanation": f"Matched because of your expertise in {', '.join(matched[0:3])}."
                })
        
        # Sort by score descending and take Top 3
        sorted_roles = sorted(role_scores, key=lambda x: x["score"], reverse=True)
        return sorted_roles[0:3]

# Singleton instance
career_service = CareerService()
