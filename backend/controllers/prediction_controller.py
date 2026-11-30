from fastapi import APIRouter
from models.schemas import PredictionRequest, PredictionResponse
from services.prediction_service import predict_yield

router: APIRouter = APIRouter()


@router.post("/predict", response_model=PredictionResponse)
async def predict(payload: PredictionRequest) -> PredictionResponse:
    return predict_yield(payload)