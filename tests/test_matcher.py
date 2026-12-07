import unittest

from app.services.matcher import Student, find_groups, group_to_response


class MatcherTests(unittest.TestCase):
    def test_students_with_same_course_and_time_are_grouped(self):
        students = [
            Student("Ashley", "CSE", "CSE 310", frozenset({"monday 3 pm"})),
            Student("Mark", "CSE", "CSE 310", frozenset({"monday 3 pm", "wednesday 1 pm"})),
        ]

        groups = find_groups(students)

        self.assertEqual(len(groups), 1)
        self.assertEqual([student.name for student in groups[0]], ["Ashley", "Mark"])
        self.assertEqual(group_to_response(groups[0], 1)["shared_availability"], ["monday 3 pm"])


    def test_students_without_shared_time_are_not_grouped(self):
        students = [
            Student("Ashley", "CSE", "CSE 310", frozenset({"monday 3 pm"})),
            Student("Mark", "CSE", "CSE 310", frozenset({"tuesday 4 pm"})),
        ]

        groups = find_groups(students)

        self.assertEqual(len(groups), 2)


    def test_different_courses_are_not_grouped(self):
        students = [
            Student("Ashley", "CSE", "CSE 310", frozenset({"monday 3 pm"})),
            Student("Mark", "CSE", "CSE 220", frozenset({"monday 3 pm"})),
        ]

        self.assertEqual(len(find_groups(students)), 2)


if __name__ == "__main__":
    unittest.main()
