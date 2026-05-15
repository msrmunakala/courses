import sys
import os

# Add the current directory to sys.path to import services
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from services.nlp_service import NLPService

def test_extraction():
    nlp = NLPService()
    test_text = """
    Experienced Software Engineer with expertise in Python, FastAPI, and React.
    Familiar with Docker, Kubernetes, and AWS services.
    Strong understanding of PostgreSQL and MongoDB databases.
    Previously used Git, GitHub, and Jira for project management.
    """
    
    skills = nlp.extract_skills(test_text)
    print("Extracted Skills:")
    for category, items in skills.items():
        print(f"{category}: {', '.join(items)}")

if __name__ == "__main__":
    test_extraction()
