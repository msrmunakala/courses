import sys
import os

# Add the current directory to sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from services.nlp_service import nlp_service
from services.career_service import career_service
from services.course_service import course_service

def test_course_recommendations():
    test_resume = """
    Alice Johnson
    Software Engineer
    Skills:
    Python, HTML, CSS, JavaScript, Git.
    
    Seeking to become a Full Stack Developer.
    """
    
    print("--- Starting Course Recommendation Test ---")
    
    # Step 1: Extract Skills
    skills = nlp_service.extract_skills(test_resume)
    
    # Step 2: Predict Roles
    predictions = career_service.predict_roles(skills)
    top_role = predictions[0] if predictions else None
    
    if top_role:
        print(f"\nTop Predicted Role: {top_role['role']} (Match: {top_role['score']}%)")
        
        # Step 3: Recommend Courses
        recommendations = course_service.recommend_courses(predictions, skills)
        
        print("\nRecommended Courses to bridge skill gaps:")
        for rec in recommendations:
            print(f"\nSkill: {rec['skill']}")
            for course in rec['courses']:
                print(f"  - {course['title']} ({course['platform']})")
                print(f"    URL: {course['url']}")
    else:
        print("No roles predicted.")

if __name__ == "__main__":
    test_course_recommendations()
