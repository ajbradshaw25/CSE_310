import os
from datetime import date, datetime, timedelta

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from app.services.matcher import Student, find_groups, group_to_response

app = FastAPI(title="Study Group Matcher API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "http://127.0.0.1:8000",
        "http://localhost:8000",
    ],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

PROJECT_FOLDER = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

me = {
    "name": "Honami Gonda",
    "major": "CSE",
    "year": 2,
    "courses": ["CSE 310", "CSE 340", "ITM 111", "CSE 212"],
    "times": ["Mon 3 PM", "Tue 5 PM", "Wed 1 PM", "Wed 3 PM", "Fri 3 PM", "Sat 10 AM"],
}

groups = [
    {
        "id": 1,
        "name": "CSE 310 Study Group",
        "course": "CSE 310",
        "subject": "Applied Programming",
        "major": "CSE",
        "description": "Work through the weekly modules and review each other's code.",
        "times": ["Wed 1 PM", "Fri 3 PM"],
        "location": "Library 2F",
        "members": ["Mark Whitman", "Ashley Bradshaw", "Emily Titus"],
        "max_members": 5,
        "theme": "purple",
    },
    {
        "id": 2,
        "name": "CSE 212 Study Group",
        "course": "CSE 212",
        "subject": "Data Structures",
        "major": "CSE",
        "description": "Practice stacks, queues, and trees before the exam.",
        "times": ["Tue 5 PM"],
        "location": "Science Building 120",
        "members": ["Sam Ortiz", "Kai Tanaka"],
        "max_members": 4,
        "theme": "orange",
    },
    {
        "id": 3,
        "name": "WDD 231 Study Group",
        "course": "WDD 231",
        "subject": "Web Frontend Development",
        "major": "CSE",
        "description": "Share HTML and CSS projects and give feedback.",
        "times": ["Thu 7 PM"],
        "location": "Online",
        "members": ["Hana Nakamura", "Yui Mori", "Sora Kato", "Ethan Smith"],
        "max_members": 6,
        "theme": "green",
    },
    {
        "id": 4,
        "name": "MATH 221 Study Group",
        "course": "MATH 221",
        "subject": "Statistics",
        "major": "MATH",
        "description": "Go over homework problems and quiz each other.",
        "times": ["Mon 3 PM"],
        "location": "Ricks 140",
        "members": ["Lily Park", "Noah Brown"],
        "max_members": 4,
        "theme": "orange",
    },
    {
        "id": 5,
        "name": "CSE 340 Study Group",
        "course": "CSE 340",
        "subject": "Web Backend Development",
        "major": "CSE",
        "description": "Build the class project together and help with bugs.",
        "times": ["Mon 3 PM", "Wed 3 PM"],
        "location": "Library 2F",
        "members": ["Mark Whitman", "Rachel Nguyen", "Alex Owens", "Honami Gonda"],
        "max_members": 5,
        "theme": "purple",
    },
    {
        "id": 6,
        "name": "ITM 111 Study Group",
        "course": "ITM 111",
        "subject": "Introduction to Databases",
        "major": "CSE",
        "description": "Practice SQL queries and review for the tests.",
        "times": ["Tue 5 PM"],
        "location": "Online",
        "members": ["Sam Ortiz", "Kai Tanaka", "Honami Gonda"],
        "max_members": 5,
        "theme": "orange",
    },
    {
        "id": 7,
        "name": "CSE 310 Team Review",
        "course": "CSE 310",
        "subject": "Applied Programming",
        "major": "CSE",
        "description": "Our team meets to review the sprint and plan the next one.",
        "times": ["Sat 10 AM"],
        "location": "Library 1F",
        "members": ["Yuki Tanaka", "Emily Titus", "Honami Gonda"],
        "max_members": 4,
        "theme": "green",
    },
]

students = {
    "Mark Whitman": {"major": "CSE", "year": 3, "courses": ["CSE 310", "CSE 340"], "times": ["Mon 3 PM", "Wed 1 PM", "Wed 3 PM", "Fri 3 PM"]},
    "Ashley Bradshaw": {"major": "CSE", "year": 2, "courses": ["CSE 310", "WDD 231"], "times": ["Wed 1 PM", "Fri 3 PM", "Thu 7 PM"]},
    "Emily Titus": {"major": "CSE", "year": 2, "courses": ["CSE 310"], "times": ["Wed 1 PM", "Fri 3 PM", "Sat 10 AM"]},
    "Sam Ortiz": {"major": "CSE", "year": 1, "courses": ["CSE 212", "ITM 111"], "times": ["Tue 5 PM", "Thu 5 PM"]},
    "Kai Tanaka": {"major": "CIT", "year": 2, "courses": ["CSE 212", "ITM 111"], "times": ["Tue 5 PM", "Mon 10 AM"]},
    "Hana Nakamura": {"major": "CSE", "year": 1, "courses": ["WDD 231"], "times": ["Thu 7 PM", "Tue 2 PM"]},
    "Yui Mori": {"major": "WDD", "year": 2, "courses": ["WDD 231"], "times": ["Thu 7 PM"]},
    "Sora Kato": {"major": "WDD", "year": 3, "courses": ["WDD 231", "CSE 212"], "times": ["Thu 7 PM", "Sat 10 AM"]},
    "Ethan Smith": {"major": "CSE", "year": 4, "courses": ["WDD 231"], "times": ["Thu 7 PM", "Mon 3 PM"]},
    "Lily Park": {"major": "MATH", "year": 2, "courses": ["MATH 221"], "times": ["Mon 3 PM", "Wed 11 AM"]},
    "Noah Brown": {"major": "MATH", "year": 3, "courses": ["MATH 221"], "times": ["Mon 3 PM"]},
    "Rachel Nguyen": {"major": "CSE", "year": 3, "courses": ["CSE 340"], "times": ["Mon 3 PM", "Wed 3 PM"]},
    "Alex Owens": {"major": "CIT", "year": 2, "courses": ["CSE 340"], "times": ["Mon 3 PM", "Wed 3 PM", "Fri 1 PM"]},
    "Yuki Tanaka": {"major": "CSE", "year": 3, "courses": ["CSE 310"], "times": ["Sat 10 AM", "Tue 5 PM"]},
}

notifications = [
    {
        "text": "Welcome to Study Group Matcher! Find a group that fits your schedule.",
        "icon": "fa-solid fa-hand",
        "time": "Dec 1, 9:00 AM",
        "read": False,
    },
    {
        "text": "Mark Whitman joined CSE 340 Study Group.",
        "icon": "fa-solid fa-user-plus",
        "time": "Dec 5, 2:15 PM",
        "read": False,
    },
]

day_names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
month_names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]


def add_notification(text, icon):
    now = datetime.now()
    hour = now.hour % 12
    if hour == 0:
        hour = 12
    am_pm = "AM"
    if now.hour >= 12:
        am_pm = "PM"
    time_text = month_names[now.month - 1] + " " + str(now.day) + ", " + str(hour) + ":" + str(now.minute).zfill(2) + " " + am_pm

    notifications.insert(0, {
        "text": text,
        "icon": icon,
        "time": time_text,
        "read": False,
    })


def get_profile_completion():
    done = 0
    if me["name"] != "":
        done = done + 1
    if me["major"] != "":
        done = done + 1
    if me["year"] > 0:
        done = done + 1
    if len(me["courses"]) > 0:
        done = done + 1
    if len(me["times"]) > 0:
        done = done + 1
    return done * 20


def find_group(group_id):
    for group in groups:
        if group["id"] == group_id:
            return group
    return None


def get_match_score(group):
    score = 45

    if group["major"] == me["major"]:
        score = score + 15

    if group["course"] in me["courses"]:
        score = score + 15

    shared_times = []
    for time in group["times"]:
        if time in me["times"]:
            shared_times.append(time)
    score = score + len(shared_times) * 5

    me_as_student = Student(me["name"], me["major"], group["course"], frozenset(me["times"]))
    group_as_student = Student(group["name"], group["major"], group["course"], frozenset(group["times"]))
    matched = find_groups([me_as_student, group_as_student])
    if len(matched) == 1:
        score = score + 10

    if score > 99:
        score = 99

    return score


def get_student(name):
    if name == me["name"]:
        return {"major": me["major"], "year": me["year"], "courses": me["courses"], "times": me["times"]}
    if name in students:
        return students[name]
    return {"major": "", "year": 0, "courses": [], "times": []}


def get_member_details(member_names):
    details = []
    for name in member_names:
        student = get_student(name)
        shares_time = False
        for time in student["times"]:
            if time in me["times"]:
                shares_time = True
        is_me = name == me["name"]
        if is_me:
            shares_time = False
        details.append({
            "name": name,
            "major": student["major"],
            "year": student["year"],
            "shares_time": shares_time,
            "is_me": is_me,
        })
    return details


def make_group_data(group):
    shared_times = []
    for time in group["times"]:
        if time in me["times"]:
            shared_times.append(time)

    return {
        "id": group["id"],
        "name": group["name"],
        "course": group["course"],
        "subject": group["subject"],
        "major": group["major"],
        "description": group["description"],
        "times": group["times"],
        "location": group["location"],
        "members": group["members"],
        "member_details": get_member_details(group["members"]),
        "max_members": group["max_members"],
        "spots_left": group["max_members"] - len(group["members"]),
        "theme": group["theme"],
        "match": get_match_score(group),
        "shared_times": shared_times,
        "same_major": group["major"] == me["major"],
        "in_my_classes": group["course"] in me["courses"],
    }


def get_sessions(start_day, number_of_days):
    sessions = []
    for i in range(number_of_days):
        day = start_day + timedelta(days=i)
        day_name = day_names[day.weekday()]
        for group in groups:
            if me["name"] not in group["members"]:
                continue
            for time in group["times"]:
                if time.startswith(day_name + " "):
                    sessions.append({
                        "group_id": group["id"],
                        "name": group["name"],
                        "course": group["course"],
                        "subject": group["subject"],
                        "location": group["location"],
                        "members": group["members"],
                        "member_details": get_member_details(group["members"]),
                        "theme": group["theme"],
                        "time": time.replace(day_name + " ", ""),
                        "day_name": day_name.upper(),
                        "day_number": day.day,
                        "date": day.isoformat(),
                    })
    return sessions


@app.get("/")
def home_page():
    return FileResponse(os.path.join(PROJECT_FOLDER, "index.html"))


@app.get("/index.html")
def index_page():
    return FileResponse(os.path.join(PROJECT_FOLDER, "index.html"))


@app.get("/schedule.html")
def schedule_page():
    return FileResponse(os.path.join(PROJECT_FOLDER, "schedule.html"))


@app.get("/my-groups.html")
def my_groups_page():
    return FileResponse(os.path.join(PROJECT_FOLDER, "my-groups.html"))


@app.get("/messages.html")
def messages_page():
    return FileResponse(os.path.join(PROJECT_FOLDER, "messages.html"))


@app.get("/create-group.html")
def create_group_page():
    return FileResponse(os.path.join(PROJECT_FOLDER, "create-group.html"))


@app.get("/edit-profile.html")
def edit_profile_page():
    return FileResponse(os.path.join(PROJECT_FOLDER, "edit-profile.html"))


@app.get("/js/edit-profile.js")
def edit_profile_js():
    return FileResponse(os.path.join(PROJECT_FOLDER, "js", "edit-profile.js"))


@app.get("/style.css")
def style_file():
    return FileResponse(os.path.join(PROJECT_FOLDER, "style.css"))


@app.get("/js/find-group.js")
def find_group_js():
    return FileResponse(os.path.join(PROJECT_FOLDER, "js", "find-group.js"))


@app.get("/js/schedule.js")
def schedule_js():
    return FileResponse(os.path.join(PROJECT_FOLDER, "js", "schedule.js"))


@app.get("/js/my-groups.js")
def my_groups_js():
    return FileResponse(os.path.join(PROJECT_FOLDER, "js", "my-groups.js"))


@app.get("/js/create-group.js")
def create_group_js():
    return FileResponse(os.path.join(PROJECT_FOLDER, "js", "create-group.js"))


@app.get("/js/profile.js")
def profile_js():
    return FileResponse(os.path.join(PROJECT_FOLDER, "js", "profile.js"))


@app.get("/api")
def read_root():
    return {"message": "Study Group Matcher API is running"}


@app.get("/api/me")
def get_me():
    data = {
        "name": me["name"],
        "major": me["major"],
        "year": me["year"],
        "courses": me["courses"],
        "times": me["times"],
        "completion": get_profile_completion(),
    }
    return data


@app.post("/api/me")
def update_me(data: dict):
    new_name = str(data.get("name", "")).strip()
    if new_name == "":
        return {"ok": False, "message": "Please type your name"}

    year = 0
    try:
        year = int(data.get("year", 0))
    except ValueError:
        year = 0

    courses = []
    for course in data.get("courses", []):
        course = str(course).strip().upper()
        if course != "" and course not in courses:
            courses.append(course)

    times = []
    for time in data.get("times", []):
        time = str(time).strip()
        if time != "" and time not in times:
            times.append(time)

    old_name = me["name"]
    if new_name != old_name:
        for group in groups:
            for i in range(len(group["members"])):
                if group["members"][i] == old_name:
                    group["members"][i] = new_name

    me["name"] = new_name
    me["major"] = str(data.get("major", "")).strip().upper()
    me["year"] = year
    me["courses"] = courses
    me["times"] = times

    add_notification("Your profile was updated.", "fa-solid fa-user-pen")
    return {"ok": True, "message": "Your profile was saved"}


@app.get("/api/students/{name}")
def get_student_profile(name: str):
    student = get_student(name)

    shared_times = []
    for time in student["times"]:
        if time in me["times"]:
            shared_times.append(time)

    shared_courses = []
    for course in student["courses"]:
        if course in me["courses"]:
            shared_courses.append(course)

    their_groups = []
    for group in groups:
        if name in group["members"]:
            their_groups.append(group["name"])

    return {
        "name": name,
        "major": student["major"],
        "year": student["year"],
        "courses": student["courses"],
        "times": student["times"],
        "shared_times": shared_times,
        "shared_courses": shared_courses,
        "groups": their_groups,
        "is_me": name == me["name"],
    }


@app.get("/api/notifications")
def get_notifications():
    unread = 0
    for item in notifications:
        if item["read"] == False:
            unread = unread + 1

    coming_up = []
    today = date.today()
    for session in get_sessions(today, 2):
        when = "Today"
        if session["date"] != today.isoformat():
            when = "Tomorrow"
        coming_up.append(when + " " + session["time"] + ": " + session["name"] + " · " + session["location"])

    return {"items": notifications[:10], "unread": unread, "coming_up": coming_up}


@app.post("/api/notifications/read")
def read_notifications():
    for item in notifications:
        item["read"] = True
    return {"ok": True}


@app.get("/api/groups/recommended")
def get_recommended_groups():
    result = []
    for group in groups:
        if me["name"] not in group["members"]:
            result.append(make_group_data(group))

    result.sort(key=lambda g: g["match"], reverse=True)
    return result


@app.get("/api/student-matches")
def get_student_matches():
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


@app.post("/api/groups/{group_id}/join")
def join_group(group_id: int):
    group = find_group(group_id)
    if group is None:
        return {"ok": False, "message": "Group not found"}

    if me["name"] in group["members"]:
        return {"ok": False, "message": "You are already in this group"}

    if len(group["members"]) >= group["max_members"]:
        return {"ok": False, "message": "This group is full"}

    group["members"].append(me["name"])
    add_notification("You joined " + group["name"] + ".", "fa-solid fa-user-plus")
    return {"ok": True, "message": "You joined " + group["name"]}


@app.post("/api/groups/{group_id}/leave")
def leave_group(group_id: int):
    group = find_group(group_id)
    if group is None:
        return {"ok": False, "message": "Group not found"}

    if me["name"] not in group["members"]:
        return {"ok": False, "message": "You are not in this group"}

    group["members"].remove(me["name"])
    add_notification("You left " + group["name"] + ".", "fa-solid fa-user-minus")
    return {"ok": True, "message": "You left " + group["name"]}


@app.post("/api/groups")
def create_group(data: dict):
    name = str(data.get("name", "")).strip()
    course = str(data.get("course", "")).strip().upper()
    time = str(data.get("time", "")).strip()

    if name == "" or course == "" or time == "":
        return {"ok": False, "message": "Please fill in the group name, course, and time"}

    max_members = 5
    try:
        max_members = int(data.get("max_members", 5))
    except ValueError:
        max_members = 5
    if max_members < 2:
        max_members = 2

    new_id = 1
    for group in groups:
        if group["id"] >= new_id:
            new_id = group["id"] + 1

    themes = ["purple", "orange", "green"]

    new_group = {
        "id": new_id,
        "name": name,
        "course": course,
        "subject": str(data.get("subject", "")).strip(),
        "major": me["major"],
        "description": str(data.get("description", "")).strip(),
        "times": [time],
        "location": str(data.get("location", "")).strip() or "TBD",
        "members": [me["name"]],
        "max_members": max_members,
        "theme": themes[new_id % 3],
    }
    groups.append(new_group)

    if course not in me["courses"]:
        me["courses"].append(course)

    add_notification("You created " + name + ".", "fa-solid fa-plus")
    return {"ok": True, "message": "Created " + name, "group": make_group_data(new_group)}


@app.get("/api/my-groups")
def get_my_groups():
    my_groups = []
    for group in groups:
        if me["name"] in group["members"]:
            data = make_group_data(group)
            next_sessions = get_sessions(date.today(), 7)
            data["next_session"] = ""
            for session in next_sessions:
                if session["group_id"] == group["id"]:
                    data["next_session"] = session["day_name"].capitalize() + " " + session["time"] + " · " + group["location"]
                    break
            my_groups.append(data)

    today = date.today()
    monday = today - timedelta(days=today.weekday())
    sessions_this_week = get_sessions(monday, 7)
    upcoming = get_sessions(today, 7)

    return {
        "groups": my_groups,
        "groups_joined": len(my_groups),
        "sessions_this_week": len(sessions_this_week),
        "unread_messages": 3,
        "upcoming": upcoming[:5],
    }


@app.get("/api/schedule")
def get_schedule(week: int = 0):
    today = date.today()
    monday = today - timedelta(days=today.weekday()) + timedelta(weeks=week)
    sunday = monday + timedelta(days=6)

    if monday.month == sunday.month:
        week_label = month_names[monday.month - 1] + " " + str(monday.day) + " – " + str(sunday.day) + ", " + str(sunday.year)
    else:
        week_label = month_names[monday.month - 1] + " " + str(monday.day) + " – " + month_names[sunday.month - 1] + " " + str(sunday.day) + ", " + str(sunday.year)

    days = []
    for i in range(7):
        day = monday + timedelta(days=i)
        title = day_names[day.weekday()]
        if day == today:
            title = "Today"
        elif day == today + timedelta(days=1):
            title = "Tomorrow"

        days.append({
            "day_name": day_names[day.weekday()].upper(),
            "day_number": day.day,
            "title": title,
            "date_text": day_names[day.weekday()] + ", " + month_names[day.month - 1] + " " + str(day.day),
            "is_today": day == today,
            "sessions": get_sessions(day, 1),
        })

    return {"week_label": week_label, "days": days}
