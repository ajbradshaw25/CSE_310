"""Matching logic for study groups.

This module is independent of FastAPI and the database so it can be tested
with sample data now and connected to Supabase later.
"""

from dataclasses import dataclass


@dataclass(frozen=True)
class Student:
    """Student data required by the matcher."""

    name: str
    major: str
    course: str
    availability: frozenset[str]


def find_groups(students: list[Student]) -> list[list[Student]]:
    """Group students by course when all group members share a time.

    The current implementation is intentionally simple for the MVP. It uses
    the order of the supplied students as a deterministic tie breaker.
    """

    groups: list[list[Student]] = []
    remaining = list(students)

    while remaining:
        seed = remaining.pop(0)
        group = [seed]
        shared_times = set(seed.availability)

        for candidate in remaining[:]:
            if candidate.course != seed.course:
                continue

            common_times = shared_times & candidate.availability
            if common_times:
                group.append(candidate)
                shared_times = common_times
                remaining.remove(candidate)

        groups.append(group)

    return groups


def group_to_response(group: list[Student], group_id: int) -> dict:
    """Convert one matched group into the API response shape."""

    shared_times = set.intersection(*(set(student.availability) for student in group))
    first_student = group[0]

    return {
        "id": group_id,
        "course": first_student.course,
        "major": first_student.major,
        "members": [student.name for student in group],
        "shared_availability": sorted(shared_times),
        "match_score": min(100, 50 + (len(group) - 1) * 20),
    }
