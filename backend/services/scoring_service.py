from typing import List, Dict, Any
import re

class ScoringService:
    def __init__(self):
        # Weightage: Skills(30), Projects(25), Experience(20), Keywords(25)
        self.weights = {
            "skills": 30,
            "projects": 25,
            "experience": 20,
            "keywords": 25
        }

    def calculate_score(self, text: str, analysis: Dict[str, List[str]]) -> Dict[str, Any]:
        """Calculates a weighted score out of 100 based on resume content."""
        
        # 1. Skills Score (30%)
        # Benchmarking: 10+ tech skills = full points
        tech_categories = ["Frontend", "Backend", "Databases", "Cloud/DevOps", "AI/ML"]
        skill_count = sum(len(analysis.get(cat, [])) for cat in tech_categories)
        skills_score = min((skill_count / 10) * self.weights["skills"], self.weights["skills"])

        # 2. Projects Score (25%)
        # Look for keywords and count potential project sections
        project_keywords = ["Project", "GitHub", "Portfolio", "Personal Site", "Developed a", "Built a"]
        project_matches = len(re.findall("|".join(project_keywords), text, re.IGNORECASE))
        project_score = min((project_matches / 5) * self.weights["projects"], self.weights["projects"])

        # 3. Experience Score (20%)
        # Look for experience mentions and years
        experience_keywords = ["Experience", "Years", "Intern", "Associate", "Developer at", "Engineer at"]
        exp_matches = len(re.findall("|".join(experience_keywords), text, re.IGNORECASE))
        # Also check for year ranges like 2021-2023 or 2021 - 2023
        year_ranges = len(re.findall(r"\d{4}\s*-\s*(\d{4}|Present)", text))
        experience_score = min(((exp_matches + year_ranges*2) / 8) * self.weights["experience"], self.weights["experience"])

        # 4. Keywords Score (25%)
        # Based on Action Verbs and Soft Skills
        keyword_count = len(analysis.get("Action Verbs", [])) + len(analysis.get("Soft Skills", []))
        keywords_score = min((keyword_count / 10) * self.weights["keywords"], self.weights["keywords"])

        total_score = round(skills_score + project_score + experience_score + keywords_score)
        
        category_scores = {
            "skills": round(skills_score),
            "projects": round(project_score),
            "experience": round(experience_score),
            "keywords": round(keywords_score)
        }
        
        suggestions = self.generate_suggestions(category_scores, analysis)
        
        return {
            "total_score": total_score,
            "category_scores": category_scores,
            "suggestions": suggestions
        }

    def generate_suggestions(self, scores: Dict[str, int], data: Dict[str, List[str]]) -> List[str]:
        suggestions = []
        
        if scores["skills"] < (self.weights["skills"] * 0.6):
            suggestions.append("Try to add more technical skills relevant to your target role.")
            
        if scores["projects"] < (self.weights["projects"] * 0.5):
            suggestions.append("Include more specific projects or provide a link to your GitHub/Portfolio.")
            
        if scores["experience"] < (self.weights["experience"] * 0.5):
            suggestions.append("Ensure your work experience sections include clear dates and company names.")
            
        if scores["keywords"] < (self.weights["keywords"] * 0.6):
            suggestions.append("Use more strong action verbs (e.g., 'Led', 'Optimized', 'Built') to describe your impact.")
            
        if not suggestions:
            suggestions.append("Your resume looks strong! Consider tailoring it further to specific job descriptions.")
            
        return suggestions

# Singleton instance
scoring_service = ScoringService()
