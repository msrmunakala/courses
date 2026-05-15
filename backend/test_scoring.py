import sys
import os

# Add the current directory to sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from services.nlp_service import nlp_service
from services.scoring_service import scoring_service

def test_scoring():
    test_resume = """
    John Doe
    Software Engineer
    Email: john@example.com
    
    Experience:
    - Senior Developer at TechCorp (2020 - Present)
    - Junior Developer at WebSoft (2018 - 2020)
    
    Projects:
    - E-commerce Platform: Built a full-stack site using React and FastAPI.
    - AI Chatbot: Developed a chatbot using SpaCy and Python. GitHub: github.com/johndoe/bot
    
    Skills:
    Python, JavaScript, React, FastAPI, MongoDB, PostgreSQL, Docker, AWS, Git, GitHub.
    
    Keywords:
    Led the team to success, Optimized the database performance, Collaborated with designers.
    """
    
    print("--- Starting Scoring Test ---")
    
    # Step 1: Extract Skills
    skills = nlp_service.extract_skills(test_resume)
    print(f"Extracted Skills count: {sum(len(v) for v in skills.values())}")
    
    # Step 2: Calculate Score
    results = scoring_service.calculate_score(test_resume, skills)
    
    print(f"\nTotal Score: {results['total_score']}/100")
    print("\nCategory Breakdown:")
    for cat, score in results['category_scores'].items():
        print(f"- {cat.capitalize()}: {score}")
        
    print("\nSuggestions:")
    for suggestion in results['suggestions']:
        print(f"- {suggestion}")

if __name__ == "__main__":
    test_scoring()
