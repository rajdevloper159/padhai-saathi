import json
import unittest

from build import render, ROOT


def load(name):
    return json.loads((ROOT / 'data' / name).read_text(encoding='utf-8'))


class DataTests(unittest.TestCase):
    def test_questions_are_valid(self):
        seen = set()
        for q in load('questions.json'):
            pair = q['subject'], q['question'].strip()
            self.assertNotIn(pair, seen)
            seen.add(pair)
            self.assertTrue(pair[1] and q['explanation'].strip())
            self.assertEqual(len(q['options']), 4)
            answers = {opt.strip().casefold() for opt in q['options']}
            self.assertEqual(len(answers), 4)
            self.assertNotIn('', answers)
            self.assertIs(type(q['answer']), int)
            self.assertIn(q['answer'], range(1, 5))

    def test_subject_coverage(self):
        topics = load('topics.json')
        self.assertTrue({'Biology', 'Physics', 'Chemistry', 'English', 'NSQF IT'} <= set(topics))
        for filename in ('questions.json', 'flashcards.json'):
            items = load(filename)
            self.assertEqual(set(topics), {item['subject'] for item in items})
        for subject, names in topics.items():
            self.assertTrue(names and all(name.strip() for name in names))
            self.assertEqual(len(names), len(set(names)))
            self.assertGreaterEqual(sum(q['subject'] == subject for q in load('questions.json')), 10)

    def test_cards(self):
        seen = set()
        for card in load('flashcards.json'):
            pair = card['subject'], card['front'].strip()
            self.assertTrue(pair[1] and card['back'].strip())
            self.assertNotIn(pair, seen)
            seen.add(pair)

    def test_offline_build_is_current(self):
        page = render()
        self.assertNotIn('/*BANK*/', page)
        self.assertNotIn('<script src=', page)
        self.assertEqual((ROOT / 'index.html').read_text(encoding='utf-8'), page,
                         'Run python build.py after editing content or web sources')

    def test_paper_catalog(self):
        from urllib.parse import urlparse
        papers = load('papers.json')
        subjects = load('topics.json')
        seen = set()
        for row in papers:
            self.assertIn(row['subject'], subjects)
            pair = row['subject'], row['year']
            self.assertNotIn(pair, seen)
            seen.add(pair)
            url = urlparse(row['url'])
            self.assertEqual(url.scheme, 'https')
            self.assertIn(url.hostname, {'docs.aglasem.com', 'collegedunia.com'})
        for subject in ('Physics', 'Chemistry', 'Biology', 'English'):
            for year in range(2022, 2027):
                self.assertIn((subject, year), seen)
