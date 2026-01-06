from fastapi import APIRouter, BackgroundTasks, Request
from pydantic import BaseModel
from datetime import datetime


router = APIRouter()

class LogSchema(BaseModel):
    level: str  
    message: str
    component: str | None = "General"
    metadata: dict | None = {}

async def send_to_elastic(es_client, log_data: dict):
    if not es_client:
        return

    try:
        log_data["@timestamp"] = datetime.utcnow().isoformat()
        
        await es_client.index(index="app-react-logs", document=log_data)
    except Exception as e:
        print(f"Error writing to Elastic: {e}")

@router.post("/")
async def create_log(request: Request, log: LogSchema, background_tasks: BackgroundTasks):
    es_client = request.app.state.es_client
    
    log_data = log.dict()
    
    background_tasks.add_task(send_to_elastic, es_client, log_data)
    
    return {"status": "queued"}