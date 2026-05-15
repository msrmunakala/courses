from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from datetime import datetime
from database import get_database
from auth import get_current_user
from services.resume_parser import extract_text_from_file
from services.nlp_service import nlp_service
from services.scoring_service import scoring_service
from services.career_service import career_service
from services.course_service import course_service

router = APIRouter(prefix="/upload", tags=["upload"])

@router.post("/resume")
async def upload_resume(
    file: UploadFile = File(...), 
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    if not file.filename.lower().endswith((".pdf", ".docx")):
        raise HTTPException(status_code=400, detail="Only PDF and DOCX files are supported.")
    
    try:
        content = await file.read()
        extracted_text = extract_text_from_file(content, file.filename)
        
        # Extract skills and keywords using NLP service
        skills_analysis = nlp_service.extract_skills(extracted_text)
        
        # Calculate score and get suggestions
        scoring_results = scoring_service.calculate_score(extracted_text, skills_analysis)
        
        # Predict top career roles
        career_predictions = career_service.predict_roles(skills_analysis)
        
        # Recommend courses based on missing skills for the top role
        course_recommendations = course_service.recommend_courses(career_predictions, skills_analysis)
        
        analysis_result = {
            "user_id": current_user["_id"],
            "filename": file.filename,
            "timestamp": datetime.utcnow(),
            "extracted_skills": skills_analysis,
            "scoring": scoring_results,
            "career_predictions": career_predictions,
            "course_recommendations": course_recommendations
        }
        
        # Save to database
        await db["resumes"].insert_one(analysis_result)
        
        # Convert ObjectId for JSON response
        analysis_result["id"] = str(analysis_result.pop("_id"))
        analysis_result.pop("user_id")
        
        return {
            **analysis_result,
            "message": "Resume analyzed and saved successfully."
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/history")
async def get_history(
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    resumes = await db["resumes"].find({"user_id": current_user["_id"]}).sort("timestamp", -1).to_list(100)
    for res in resumes:
        res["id"] = str(res.pop("_id"))
        res.pop("user_id")
    return resumes

@router.delete("/resume/{resume_id}")
async def delete_resume(
    resume_id: str,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    result = await db["resumes"].delete_one({
        "_id": ObjectId(resume_id),
        "user_id": current_user["_id"]
    })
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Resume not found or unauthorized")
    return {"message": "Resume history cleared"}

@router.get("/risingbrain/courses")
async def get_rb_courses(current_user: dict = Depends(get_current_user)):
    # In a real app, this would fetch from Rising Brain API using linked credentials
    return [
        { "title": "Complete DSA Mastery", "progress": 65, "status": "Active" },
        { "title": "System Design for SDEs", "progress": 20, "status": "Started" },
        { "title": "Mastering Python & Algorithms", "progress": 10, "status": "Started" }
    ]
