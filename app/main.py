from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.services.matcher import Student, find_groups, group_to_response

app = FastAPI(title="Study Group Matcher API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5500", "http://localhost:5500"],
    allow_methods=["GET"],
    allow_headers=["*"],
)


@app.get("/")
def read_root():
    return {"message": "Study Group Matcher API is running"}


@app.get("/api/groups/recommended")
def get_recommended_groups():
    sample_students = [
        Student("Ashley", "CSE", "CSE 310", frozenset({"monday 3 pm"})),
        Student("Mark", "CSE", "CSE 310", frozenset({"monday 3 pm", "wednesday 1 pm"})),
        Student("Emily", "CSE", "CSE 310", frozenset({"wednesday 1 pm"})),
        Student("Honami", "CSE", "CSE 310", frozenset({"wednesday 1 pm"})),
    ]

    return [
        group_to_response(group, group_id)
        for group_id, group in enumerate(find_groups(sample_students), start=1)
        if len(group) > 1
    ]
