import sys
import os

# Add the current directory to sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from services.nlp_service import nlp_service
from services.career_service import career_service

def test_career_prediction():
    test_resume = """
    Jane Smith
    Data Scientist
    Email: jane@example.com
    
    Skills:
    Python, TensorFlow, Scikit-Learn, Pandas, NumPy, SQL, AWS, Docker.
    
    Keywords:
    Developed Machine Learning models, Optimized data pipelines.
    """
    
    print("--- Starting Career Prediction Test ---")
    
    # Step 1: Extract Skills
    skills = nlp_service.extract_skills(test_resume)
    
    # Step 2: Predict Roles
    predictions = career_service.predict_roles(skills)
    
    print("\nTop 3 Career Predictions:")
    for i, pred in enumerate(predictions, 1):
        print(f"{i}. {pred['role']} (Match: {pred['score']}%)")
        print(f"   {pred['explanation']}")
        print(f"   Matched Skills: {', '.join(pred['matched_skills'])}")

if __name__ == "__main__":
    test_career_prediction()
