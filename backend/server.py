from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, timedelta
from pymongo import MongoClient
from bson import ObjectId
import os
import openai
from openai import OpenAI

app = FastAPI()

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB connection
MONGO_URL = os.environ.get('MONGO_URL', 'mongodb://localhost:27017/')
DATABASE_NAME = os.environ.get('DATABASE_NAME', 'habit_tracker_db')
client = MongoClient(MONGO_URL)
db = client[DATABASE_NAME]

# OpenAI client
OPENAI_API_KEY = os.environ.get('OPENAI_API_KEY')
if OPENAI_API_KEY:
    openai_client = OpenAI(api_key=OPENAI_API_KEY)
else:
    openai_client = None

# Pydantic models
class Habit(BaseModel):
    name: str
    description: Optional[str] = ""
    category: str
    frequency: str  # daily, weekly, custom
    goal_count: int = 1
    icon: Optional[str] = "Target"
    color: Optional[str] = "primary"

class HabitUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    frequency: Optional[str] = None
    goal_count: Optional[int] = None
    icon: Optional[str] = None
    color: Optional[str] = None

class HabitCompletion(BaseModel):
    habit_id: str
    date: str
    count: int = 1

class AIPrompt(BaseModel):
    prompt: str
    context: Optional[str] = ""

# Helper functions
def serialize_doc(doc):
    if doc:
        doc['_id'] = str(doc['_id'])
        if 'created_at' in doc and isinstance(doc['created_at'], datetime):
            doc['created_at'] = doc['created_at'].isoformat()
        if 'updated_at' in doc and isinstance(doc['updated_at'], datetime):
            doc['updated_at'] = doc['updated_at'].isoformat()
    return doc

# Routes
@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

# Habits CRUD
@app.post("/api/habits")
async def create_habit(habit: Habit):
    habit_dict = habit.dict()
    habit_dict['created_at'] = datetime.now()
    habit_dict['updated_at'] = datetime.now()
    habit_dict['is_active'] = True
    
    result = db.habits.insert_one(habit_dict)
    created_habit = db.habits.find_one({"_id": result.inserted_id})
    return serialize_doc(created_habit)

@app.get("/api/habits")
async def get_habits():
    habits = list(db.habits.find({"is_active": True}).sort("created_at", -1))
    return [serialize_doc(habit) for habit in habits]

@app.get("/api/habits/{habit_id}")
async def get_habit(habit_id: str):
    try:
        habit = db.habits.find_one({"_id": ObjectId(habit_id)})
        if not habit:
            raise HTTPException(status_code=404, detail="Habit not found")
        return serialize_doc(habit)
    except:
        raise HTTPException(status_code=400, detail="Invalid habit ID")

@app.put("/api/habits/{habit_id}")
async def update_habit(habit_id: str, habit_update: HabitUpdate):
    try:
        update_data = {k: v for k, v in habit_update.dict().items() if v is not None}
        update_data['updated_at'] = datetime.now()
        
        result = db.habits.update_one(
            {"_id": ObjectId(habit_id)},
            {"$set": update_data}
        )
        
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Habit not found")
        
        updated_habit = db.habits.find_one({"_id": ObjectId(habit_id)})
        return serialize_doc(updated_habit)
    except HTTPException:
        raise
    except:
        raise HTTPException(status_code=400, detail="Invalid habit ID")

@app.delete("/api/habits/{habit_id}")
async def delete_habit(habit_id: str):
    try:
        # Soft delete
        result = db.habits.update_one(
            {"_id": ObjectId(habit_id)},
            {"$set": {"is_active": False, "updated_at": datetime.now()}}
        )
        
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Habit not found")
        
        return {"message": "Habit deleted successfully"}
    except HTTPException:
        raise
    except:
        raise HTTPException(status_code=400, detail="Invalid habit ID")

# Habit Completions
@app.post("/api/completions")
async def mark_habit_complete(completion: HabitCompletion):
    try:
        # Check if habit exists
        habit = db.habits.find_one({"_id": ObjectId(completion.habit_id)})
        if not habit:
            raise HTTPException(status_code=404, detail="Habit not found")
        
        # Check if already completed for this date
        existing = db.completions.find_one({
            "habit_id": completion.habit_id,
            "date": completion.date
        })
        
        if existing:
            # Update count
            db.completions.update_one(
                {"_id": existing["_id"]},
                {"$set": {"count": completion.count, "updated_at": datetime.now()}}
            )
            updated = db.completions.find_one({"_id": existing["_id"]})
            return serialize_doc(updated)
        else:
            # Create new completion
            completion_dict = completion.dict()
            completion_dict['created_at'] = datetime.now()
            completion_dict['updated_at'] = datetime.now()
            
            result = db.completions.insert_one(completion_dict)
            created = db.completions.find_one({"_id": result.inserted_id})
            return serialize_doc(created)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/completions")
async def get_completions(habit_id: Optional[str] = None, start_date: Optional[str] = None, end_date: Optional[str] = None):
    query = {}
    
    if habit_id:
        query['habit_id'] = habit_id
    
    if start_date and end_date:
        query['date'] = {"$gte": start_date, "$lte": end_date}
    elif start_date:
        query['date'] = {"$gte": start_date}
    elif end_date:
        query['date'] = {"$lte": end_date}
    
    completions = list(db.completions.find(query).sort("date", -1))
    return [serialize_doc(completion) for completion in completions]

@app.delete("/api/completions/{habit_id}/{date}")
async def delete_completion(habit_id: str, date: str):
    result = db.completions.delete_one({"habit_id": habit_id, "date": date})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Completion not found")
    
    return {"message": "Completion deleted successfully"}

# Statistics
@app.get("/api/statistics")
async def get_statistics():
    total_habits = db.habits.count_documents({"is_active": True})
    
    # Get today's date
    today = datetime.now().strftime("%Y-%m-%d")
    today_completions = db.completions.count_documents({"date": today})
    
    # Calculate current streak (simplified)
    all_completions = list(db.completions.find().sort("date", -1))
    
    # Get date range for last 30 days
    end_date = datetime.now()
    start_date = end_date - timedelta(days=30)
    
    completions_30_days = db.completions.count_documents({
        "date": {
            "$gte": start_date.strftime("%Y-%m-%d"),
            "$lte": end_date.strftime("%Y-%m-%d")
        }
    })
    
    # Calculate streak
    streak = 0
    current_date = datetime.now()
    while True:
        date_str = current_date.strftime("%Y-%m-%d")
        day_completions = db.completions.count_documents({"date": date_str})
        
        if day_completions > 0:
            streak += 1
            current_date -= timedelta(days=1)
        else:
            break
        
        # Limit to prevent infinite loop
        if streak > 365:
            break
    
    return {
        "total_habits": total_habits,
        "completed_today": today_completions,
        "current_streak": streak,
        "completions_30_days": completions_30_days
    }

# AI-powered suggestions
@app.post("/api/ai/motivational-quote")
async def get_motivational_quote(prompt: AIPrompt):
    if not openai_client:
        return {"quote": "Stay focused, stay strong, build your best self one day at a time."}
    
    try:
        response = openai_client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are a motivational fitness and habit coach. Provide short, powerful, inspiring quotes that motivate people to build better habits and stay disciplined. Keep quotes under 100 characters."},
                {"role": "user", "content": prompt.prompt}
            ],
            max_tokens=100,
            temperature=0.8
        )
        
        quote = response.choices[0].message.content.strip()
        return {"quote": quote}
    except Exception as e:
        return {"quote": "Stay focused, stay strong, build your best self one day at a time."}

@app.post("/api/ai/habit-suggestion")
async def get_habit_suggestion(prompt: AIPrompt):
    if not openai_client:
        return {"suggestion": '{"name": "Morning Exercise", "description": "Start your day with 20 minutes of physical activity", "frequency": "daily", "category": "Fitness"}'}
    
    try:
        response = openai_client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are a habit-building expert. Suggest specific, actionable habits based on user goals. Provide the habit name, a brief description (1-2 sentences), recommended frequency, and category (Fitness, Health, Productivity, Mindfulness, Learning, or Social). Format as JSON with keys: name, description, frequency, category."},
                {"role": "user", "content": prompt.prompt + (f" Context: {prompt.context}" if prompt.context else "")}
            ],
            max_tokens=200,
            temperature=0.7
        )
        
        suggestion = response.choices[0].message.content.strip()
        return {"suggestion": suggestion}
    except Exception as e:
        return {"suggestion": '{"name": "Morning Exercise", "description": "Start your day with 20 minutes of physical activity", "frequency": "daily", "category": "Fitness"}'}

@app.post("/api/ai/workout-tip")
async def get_workout_tip(prompt: AIPrompt):
    if not openai_client:
        return {"tip": "Focus on proper form over weight. Engage your core, maintain neutral spine, and control the movement through full range of motion. Consistency beats intensity - show up every day, even if it's just for 10 minutes."}
    
    try:
        response = openai_client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are a certified fitness trainer. Provide detailed exercise form guides, workout tips, or training advice. Include proper form cues, common mistakes to avoid, and safety tips. Keep responses concise but informative (2-3 paragraphs max)."},
                {"role": "user", "content": prompt.prompt + (f" Context: {prompt.context}" if prompt.context else "")}
            ],
            max_tokens=400,
            temperature=0.7
        )
        
        tip = response.choices[0].message.content.strip()
        return {"tip": tip}
    except Exception as e:
        return {"tip": "Focus on proper form over weight. Engage your core, maintain neutral spine, and control the movement through full range of motion. Consistency beats intensity - show up every day, even if it's just for 10 minutes."}

@app.post("/api/ai/progress-insight")
async def get_progress_insight(prompt: AIPrompt):
    if not openai_client:
        return {"insight": "You're building momentum! Keep showing up consistently, and remember that small daily improvements lead to remarkable results over time."}
    
    try:
        response = openai_client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are a supportive habit coach analyzing user progress. Provide encouraging insights, identify patterns, suggest improvements, and celebrate wins. Be specific and actionable. Keep response to 2-3 sentences."},
                {"role": "user", "content": prompt.prompt + (f" Context: {prompt.context}" if prompt.context else "")}
            ],
            max_tokens=150,
            temperature=0.7
        )
        
        insight = response.choices[0].message.content.strip()
        return {"insight": insight}
    except Exception as e:
        return {"insight": "You're building momentum! Keep showing up consistently, and remember that small daily improvements lead to remarkable results over time."}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
