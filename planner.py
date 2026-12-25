"""Marks-target planner.

Many board students already know roughly how many objective marks are
secure. This module works out how many of the remaining subjective marks
they still need to reach their target, so revision can focus there.
"""


def subjective_marks_needed(target, objective_secure, subjective_total):
    """Return how many subjective marks are needed to reach ``target``.

    Raises ValueError for impossible inputs. A return value greater than
    ``subjective_total`` means the target cannot be reached from the
    subjective section alone.
    """
    if target < 0 or objective_secure < 0 or subjective_total < 0:
        raise ValueError("Marks negative nahi ho sakte.")
    return max(0, target - objective_secure)


def plan_summary(target, objective_secure, subjective_total):
    needed = subjective_marks_needed(target, objective_secure, subjective_total)
    feasible = needed <= subjective_total
    percent = round(100 * needed / subjective_total) if subjective_total else 0
    return {
        "target": target,
        "objective_secure": objective_secure,
        "subjective_total": subjective_total,
        "subjective_needed": needed,
        "subjective_percent_needed": percent,
        "feasible": feasible,
    }
