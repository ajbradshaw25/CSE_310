from supabase import Client

from app.supabase_client import supabase

def test_connection():
    return(
        supabase.table("connection_test")
        .select("status")
        .limit(1)
        .execute()
    )

def create_account(name, school, email, major, user_id, client: Client):
    profile = {
        "id": user_id,
        "name": name,
        "school": school,
        "email": email,
        "major": major,
    }

    return client.table("profiles").upsert(profile).execute()



def save_preference(class_name, section, study_type, availability, user_id, client: Client):
    preference = {
        "user_id": user_id,
        "class_name": class_name,
        "section": section,
        "study_type": study_type,
        "availability": availability,
    }

    preference["section"] = section or ""
    return (
        client
        .table("study_preferences")
        .upsert(preference, on_conflict="user_id,class_name,section")
        .execute()
    )




def find_matches(class_name, section=None):
    query = (
        supabase
        .table("study_preferences")
        .select("*, profiles(name, school, major)")
        .eq("class_name", class_name)
    )

    if section:
        query = query.eq("section", section)

    return query.execute()
