"""PadhaiSaathi - MP Board Hindi-medium revision toolkit.

Features:
  1. Subject-wise quiz across the shared question bank
  2. Flashcards for quick revision
  3. Marks-target planner (objective secure -> subjective needed)
  4. Important topics list with a done-tracker saved to progress.json

No external libraries. Run:  python main.py
"""

import json
import random
from pathlib import Path

from padhai_saathi.planner import plan_summary

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
PROGRESS_FILE = BASE_DIR / "progress.json"


def load_json(name, default):
    try:
        with (DATA_DIR / name).open(encoding="utf-8") as file:
            return json.load(file)
    except (FileNotFoundError, json.JSONDecodeError):
        print(f"data/{name} nahi mila ya usmein galti hai.")
        return default


def choose_subject(items):
    subjects = sorted({item["subject"] for item in items})
    print("\nSubject chuno:")
    for index, subject in enumerate(subjects, start=1):
        print(f"  {index}. {subject}")
    print(f"  {len(subjects) + 1}. Sab subject")
    choice = input("Number likho: ").strip()
    if choice.isdigit() and 1 <= int(choice) <= len(subjects):
        return subjects[int(choice) - 1]
    return None


def run_quiz():
    questions = load_json("questions.json", [])
    subject = choose_subject(questions)
    if subject:
        questions = [q for q in questions if q["subject"] == subject]
    random.shuffle(questions)

    score = 0
    for number, question in enumerate(questions, start=1):
        print(f"\n[{question['subject']}] Sawaal {number}: {question['question']}")
        for index, option in enumerate(question["options"], start=1):
            print(f"  {index}. {option}")
        answer = ""
        while answer not in {"1", "2", "3", "4"}:
            answer = input("Jawab number (1-4): ").strip()
        if int(answer) == question["answer"]:
            print("Sahi jawab!")
            score += 1
        else:
            correct = question["options"][question["answer"] - 1]
            print(f"Galat. Sahi jawab: {correct}")
            print(f"Yaad rakho: {question['explanation']}")
    print(f"\nTumhara score: {score}/{len(questions)}")


def run_flashcards():
    cards = load_json("flashcards.json", [])
    subject = choose_subject(cards)
    if subject:
        cards = [c for c in cards if c["subject"] == subject]
    for card in cards:
        print(f"\n[{card['subject']}] {card['front']}")
        input("Jawab dekhne ke liye Enter dabao...")
        print(card["back"])


def run_planner():
    print("\nMarks-target planner")
    print("Example: Biology mein target 60, objective secure 28, subjective kul 42.")
    try:
        target = int(input("Target marks: "))
        objective = int(input("Objective marks jo pakke hain: "))
        subjective = int(input("Subjective kul marks: "))
        plan = plan_summary(target, objective, subjective)
    except ValueError:
        print("Sirf number likho, aur marks negative nahi hone chahiye.")
        return
    if not plan["feasible"]:
        print("Ye target subjective marks se poora nahi hoga. Objective bhi badhana padega.")
        return
    print(
        f"\nTarget {plan['target']} ke liye subjective mein "
        f"{plan['subjective_needed']}/{plan['subjective_total']} marks chahiye "
        f"(lagbhag {plan['subjective_percent_needed']}%)."
    )
    print("Revision ka focus wahi 2, 3 aur 4 marks wale sawaal rakho jo baar-baar aate hain.")


def load_progress():
    try:
        with PROGRESS_FILE.open(encoding="utf-8") as file:
            return json.load(file)
    except (FileNotFoundError, json.JSONDecodeError):
        return {}


def run_topics():
    topics = load_json("topics.json", {})
    progress = load_progress()
    for subject, subject_topics in topics.items():
        print(f"\n{subject} - important topics:")
        for topic in subject_topics:
            mark = "x" if progress.get(f"{subject}: {topic}") else " "
            print(f"  [{mark}] {topic}")

    print("\nKoi topic pakka ho gaya hai to uska naam bilkul waisa hi likho.")
    print("Khaali chhodkar Enter dabane se wapas menu par jaoge.")
    done = input("Pakka topic: ").strip()
    if not done:
        return
    for subject, subject_topics in topics.items():
        if done in subject_topics:
            progress[f"{subject}: {done}"] = True
            with PROGRESS_FILE.open("w", encoding="utf-8") as file:
                json.dump(progress, file, ensure_ascii=False, indent=2)
            print(f"Badhaai ho, '{done}' pakka mark kar diya.")
            return
    print("Ye topic list mein nahi mila. Naam dobara check karo.")


def main():
    print("PadhaiSaathi - MP Board Hindi Revision Toolkit")
    while True:
        print("\n1. Quiz khelo")
        print("2. Flashcards revise karo")
        print("3. Marks-target planner")
        print("4. Important topics aur pakka-tracker")
        print("5. Band karo")
        choice = input("Number chuno: ").strip()
        if choice == "1":
            run_quiz()
        elif choice == "2":
            run_flashcards()
        elif choice == "3":
            run_planner()
        elif choice == "4":
            run_topics()
        elif choice == "5":
            print("Padhai jaari rakho. All the best!")
            break
        else:
            print("1 se 5 ke beech number likho.")


if __name__ == "__main__":
    main()

