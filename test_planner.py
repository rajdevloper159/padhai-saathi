import unittest

from padhai_saathi.planner import plan_summary, subjective_marks_needed


class PlannerTests(unittest.TestCase):
    def test_biology_target(self):
        # Target 60, objective secure 28 -> 32 of 42 subjective marks.
        self.assertEqual(subjective_marks_needed(60, 28, 42), 32)

    def test_physics_target(self):
        # Target 50, objective secure 28 -> 22 subjective marks.
        plan = plan_summary(50, 28, 42)
        self.assertEqual(plan["subjective_needed"], 22)
        self.assertTrue(plan["feasible"])

    def test_target_already_reached(self):
        self.assertEqual(subjective_marks_needed(28, 28, 42), 0)

    def test_impossible_target(self):
        plan = plan_summary(70, 10, 42)
        self.assertFalse(plan["feasible"])

    def test_negative_rejected(self):
        with self.assertRaises(ValueError):
            subjective_marks_needed(-1, 0, 42)


if __name__ == "__main__":
    unittest.main()
