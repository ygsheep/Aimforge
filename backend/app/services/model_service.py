# Model Service - TODO
class ModelService:
    async def initialize(self): pass
    async def list_models(self): return []
    async def load_model(self, path: str): return True
    async def unload_model(self): return True


model_service = ModelService()

# Train Service - TODO
class TrainService:
    async def initialize(self): pass
    async def start_training(self, config): return {"job_id": ""}
    async def stop_training(self, job_id: str): return True
    async def get_progress(self, job_id: str): return {}


train_service = TrainService()