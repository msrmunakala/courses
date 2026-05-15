from typing import List, Dict, Any

COURSE_DB = {
    "Python": [
        {"title": "Mastering Python & Algorithms", "platform": "Rising Brain", "url": "https://risingbrain.org/course/python-dsa"},
        {"title": "Python for Everybody", "platform": "Coursera/FreeCodeCamp", "url": "https://www.freecodecamp.org/learn/scientific-computing-with-python/"}
    ],
    "React": [
        {"title": "Advanced React & Frontend Architectures", "platform": "Rising Brain", "url": "https://risingbrain.org/course/react-advanced"},
        {"title": "React Course 2024", "platform": "FreeCodeCamp", "url": "https://www.youtube.com/watch?v=2-crBg6wNvQ"}
    ],
    "FastAPI": [
        {"title": "FastAPI Masterclass", "platform": "Rising Brain", "url": "https://risingbrain.org/course/fastapi"},
        {"title": "FastAPI Tutorial", "platform": "Official Docs", "url": "https://fastapi.tiangolo.com/tutorial/"}
    ],
    "TensorFlow": [
        {"title": "Deep Learning & AI with TensorFlow", "platform": "Rising Brain", "url": "https://risingbrain.org/course/tensorflow-ai"},
        {"title": "TensorFlow for Beginners", "platform": "TensorFlow.org", "url": "https://www.tensorflow.org/tutorials"}
    ],
    "DSA": [
        {"title": "Complete DSA & Competitive Programming", "platform": "Rising Brain", "url": "https://risingbrain.org/course/complete-dsa"},
        {"title": "DSA Bootcamp", "platform": "Rising Brain", "url": "https://risingbrain.org/course/dsa-bootcamp"}
    ],
    "MongoDB": [
        {"title": "MongoDB University", "platform": "MongoDB", "url": "https://university.mongodb.com/"},
        {"title": "M001: MongoDB Basics", "platform": "MongoDB", "url": "https://university.mongodb.com/courses/M001/about"}
    ],
    "PostgreSQL": [
        {"title": "SQL & Database Mastery", "platform": "Rising Brain", "url": "https://risingbrain.org/course/sql-mastery"},
        {"title": "PostgreSQL Tutorial", "platform": "PostgresTutorial.com", "url": "https://www.postgresqltutorial.com/"}
    ],
    "AWS": [
        {"title": "Cloud Computing with AWS", "platform": "Rising Brain", "url": "https://risingbrain.org/course/aws-cloud"},
        {"title": "AWS Cloud Practitioner", "platform": "AWS Educate", "url": "https://aws.amazon.com/education/awseducate/"}
    ]
}

class CourseService:
    def recommend_courses(self, career_predictions: List[Dict[str, Any]], user_skills: Dict[str, List[str]]) -> List[Dict[str, Any]]:
        if not career_predictions:
            return []
            
        # Get all user skills
        all_user_skills = set()
        for skills in user_skills.values():
            all_user_skills.update(skills)
            
        # Focus on Top 1 predicted role
        top_role = career_predictions[0]
        role_name = top_role["role"]
        
        # Access ROLE_MAPPING from career_service without top-level import
        from services.career_service import ROLE_MAPPING
        
        required_skills: List[str] = ROLE_MAPPING.get(role_name, [])
        missing_skills: List[str] = [str(skill) for skill in required_skills if skill not in all_user_skills]
        
        recommendations = []
        for skill in missing_skills:
            if skill in COURSE_DB:
                recommendations.append({
                    "skill": skill,
                    "courses": COURSE_DB[skill]
                })
                
        return recommendations

# Singleton instance
course_service = CourseService()
