from pydantic import BaseModel, ConfigDict
from typing import Optional, Dict, Any, List
from datetime import datetime

# Survey Feature Vector matching the SRS exactly
class SurveyFeatures(BaseModel):
    emotional_exhaustion: int      # 0-10
    anxiety_frequency: int         # 0-4 (Never to Always)
    depressive_thoughts: int       # 0-4
    sleep_hours_avg: float         # 0.0-12.0
    sleep_quality: int             # 1-5
    insomnia_days_per_week: int    # 0-7
    work_hours_per_day: float      # 0.0-18.0
    workload_pressure: int         # 1-10
    work_life_balance: int         # 1-5
    social_support_score: int      # 1-10
    loneliness_score: int          # 1-10
    physical_activity_days: int    # 0-7
    stress_level: int              # 0-10
    motivation_level: int          # 1-5
    coping_ability: int            # 1-5

class SurveySubmissionCreate(BaseModel):
    features: SurveyFeatures

class Token(BaseModel):
    access_token: str
    token_type: str

class UserCreate(BaseModel):
    email: str
    password: str

class PredictionResponse(BaseModel):
    id: int
    risk_label: int
    probabilities: Dict[str, float]
    shap_values: Dict[str, float]
    lime_weights: Dict[str, float]
    
    model_config = ConfigDict(from_attributes=True)

class ExplanationResponse(BaseModel):
    id: int
    shap_values: Dict[str, float]
    lime_weights: Dict[str, float]
    
    model_config = ConfigDict(from_attributes=True)
