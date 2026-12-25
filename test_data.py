import json
import unittest
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parent.parent / "data"


def load(name):
    with (DATA_DIR / name).open(encoding="utf-8") as file:
        return json.load(file)


class DataTests(unittest.TestCase):
    def test_questions_are_valid(self):
        questions = load("questions.json")
        self.assertGreaterEqual(len(questions), 20)
        for question in questions:
            self.assertEqual(len(question["options"]), 4)
            self.assertIn(question["answer"], (1, 2, 3, 4))
            self.assertTrue(question["explanation"])

    def test_three_subjects_present(self):
        subjects = {q["subject"] for q in load("questions.json")}
        self.assertEqual(subjects, {"NSQF IT", "Biology", "Physics"})

    def test_flashcards_and_topics(self):
        self.assertGreaterEqual(len(load("flashcards.json")), 5)
        topics = load("topics.json")
        self.assertEqual(set(topics), {"NSQF IT", "Biology", "Physics"})


if __name__ == "__main__":
    unittest.main()
