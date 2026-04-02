from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email_hash = Column(String, unique=True, index=True)
    role = Column(String, default="user") # 'user', 'practitioner', 'admin', 'data_scientist'
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    submissions = relationship("SurveySubmission", back_populates="owner")

class SurveySubmission(Base):
    __tablename__ = "survey_submissions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    submitted_at = Column(DateTime(timezone=True), server_default=func.now())
    feature_vector = Column(JSON) # Stores dict of 15 requested features
    
    owner = relationship("User", back_populates="submissions")
    prediction = relationship("Prediction", back_populates="submission", uselist=False)

class Prediction(Base):
    __tablename__ = "predictions"
    
    id = Column(Integer, primary_key=True, index=True)
    submission_id = Column(Integer, ForeignKey("survey_submissions.id"))
    model_version = Column(String)
    risk_label = Column(Integer) # 0: Low, 1: Moderate, 2: High
    probabilities = Column(JSON) # e.g. {"0": 0.8, "1": 0.15, "2": 0.05}
    
    submission = relationship("SurveySubmission", back_populates="prediction")
    explanation = relationship("Explanation", back_populates="prediction", uselist=False)

class Explanation(Base):
    __tablename__ = "explanations"
    
    id = Column(Integer, primary_key=True, index=True)
    prediction_id = Column(Integer, ForeignKey("predictions.id"))
    shap_values = Column(JSON)
    lime_weights = Column(JSON)
    
    prediction = relationship("Prediction", back_populates="explanation")
