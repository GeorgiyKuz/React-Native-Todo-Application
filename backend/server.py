from fastapi import FastAPI, APIRouter, HTTPException
from starlette.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime, timezone
from uuid import uuid4
import os

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

mongo_url = os.environ.get("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.environ.get("DB_NAME", "todo_db")

client = AsyncIOMotorClient(mongo_url)
db = client[DB_NAME]

app = FastAPI()
api_router = APIRouter(prefix="/api")


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class Todo(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid4()))
    title: str
    completed: bool = False
    created_at: str = Field(default_factory=now_iso)
    updated_at: str = Field(default_factory=now_iso)


class TodoCreate(BaseModel):
    title: str


class TodoUpdate(BaseModel):
    title: Optional[str] = None
    completed: Optional[bool] = None


class ToggleAllRequest(BaseModel):
    completed: bool


@api_router.get("/todos", response_model=List[Todo])
async def list_todos() -> List[Todo]:
    items = await db.todos.find({}, {"_id": 0}).sort("created_at", 1).to_list(1000)
    return [Todo(**i) for i in items]


@api_router.post("/todos", response_model=Todo)
async def create_todo(payload: TodoCreate) -> Todo:
    title = (payload.title or "").strip()
    if not title:
        raise HTTPException(status_code=400, detail="Title cannot be empty")
    todo = Todo(title=title)
    await db.todos.insert_one(todo.model_dump())
    return todo


@api_router.put("/todos/{todo_id}", response_model=Todo)
async def update_todo(todo_id: str, payload: TodoUpdate) -> Todo:
    update: dict = {}
    if payload.title is not None:
        title = payload.title.strip()
        if not title:
            raise HTTPException(status_code=400, detail="Title cannot be empty")
        update["title"] = title
    if payload.completed is not None:
        update["completed"] = payload.completed

    if not update:
        raise HTTPException(status_code=400, detail="No fields to update")

    update["updated_at"] = now_iso()

    doc = await db.todos.find_one_and_update(
        {"id": todo_id},
        {"$set": update},
        return_document=True,
        projection={"_id": 0},
    )

    if not doc:
        raise HTTPException(status_code=404, detail="Todo not found")

    return Todo(**doc)


@api_router.delete("/todos/{todo_id}")
async def delete_todo(todo_id: str):
    res = await db.todos.delete_one({"id": todo_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Todo not found")
    return {"success": True, "id": todo_id}


@api_router.post("/todos/toggle-all", response_model=List[Todo])
async def toggle_all(payload: ToggleAllRequest) -> List[Todo]:
    await db.todos.update_many(
        {},
        {"$set": {"completed": payload.completed, "updated_at": now_iso()}},
    )
    items = await db.todos.find({}, {"_id": 0}).sort("created_at", 1).to_list(1000)
    return [Todo(**i) for i in items]


@api_router.post("/todos/clear-completed", response_model=List[Todo])
async def clear_completed() -> List[Todo]:
    await db.todos.delete_many({"completed": True})
    items = await db.todos.find({}, {"_id": 0}).sort("created_at", 1).to_list(1000)
    return [Todo(**i) for i in items]


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

