from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime
import json

from database import engine, get_db, Base
import models
import schemas
import ml_pipeline

# Initialize database
Base.metadata.create_all(bind=engine)

app = FastAPI(title="MindGuard-XAI API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def load_ml_model():
    """Ensure the ML model is trained and ready at startup."""
    ml_pipeline.initialize_model()

@app.get("/api/v1/health")
def health_check():
    return {"status": "ok", "timestamp": datetime.utcnow()}

@app.post("/api/v1/survey/submit", response_model=schemas.PredictionResponse)
def submit_survey(submission: schemas.SurveySubmissionCreate, db: Session = Depends(get_db)):
    # Create submission record
    features_dict = submission.features.model_dump()
    db_submission = models.SurveySubmission(
        # Hardcoding user_id 1 for now until full auth is hooked up
        user_id=1,
        feature_vector=features_dict
    )
    db.add(db_submission)
    db.commit()
    db.refresh(db_submission)
    
    # Run prediction & XAI
    try:
        prediction_result = ml_pipeline.predict_and_explain(features_dict)
    except Exception as e:
        db.delete(db_submission)
        db.commit()
        raise HTTPException(status_code=500, detail=f"ML Pipeline Error: {str(e)}")
        
    # Save Prediction
    db_prediction = models.Prediction(
        submission_id=db_submission.id,
        model_version=prediction_result["model_version"],
        risk_label=prediction_result["risk_label"],
        probabilities=prediction_result["probabilities"]
    )
    db.add(db_prediction)
    db.commit()
    db.refresh(db_prediction)
    
    # Save Explanations
    db_explanation = models.Explanation(
        prediction_id=db_prediction.id,
        shap_values=prediction_result["shap_values"],
        lime_weights=prediction_result["lime_weights"]
    )
    db.add(db_explanation)
    db.commit()
    db.refresh(db_explanation)
    
    return {
        "id": db_prediction.id,
        "risk_label": db_prediction.risk_label,
        "probabilities": db_prediction.probabilities,
        "shap_values": db_explanation.shap_values,
        "lime_weights": db_explanation.lime_weights
    }

@app.get("/api/v1/explanations/{prediction_id}", response_model=schemas.ExplanationResponse)
def get_explanation(prediction_id: int, db: Session = Depends(get_db)):
    explanation = db.query(models.Explanation).filter(models.Explanation.prediction_id == prediction_id).first()
    if not explanation:
        raise HTTPException(status_code=404, detail="Explanation not found")
    return {
        "id": explanation.id,
        "shap_values": explanation.shap_values,
        "lime_weights": explanation.lime_weights
    }
