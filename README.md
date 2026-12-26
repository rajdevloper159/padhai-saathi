# PadhaiSaathi

**कक्षा 12 • MP Board • हिन्दी और Hinglish में रिवीजन**

[Download the offline app](https://github.com/rajdevloper159/padhai-saathi/raw/refs/heads/main/index.html) · [Report a wrong answer](https://github.com/rajdevloper159/padhai-saathi/issues/new?template=correction.md) · [Contribute](CONTRIBUTING.md)

फोन या कंप्यूटर पर **index.html** डाउनलोड करके ब्राउज़र में खोलें। पहले Biology का एक सवाल हल करें। अगर जवाब गलत हुआ, तो **गलतियाँ** में जाकर दोबारा कोशिश करें। सही जवाब देने पर वह सवाल इस सूची से हट जाएगा।

PadhaiSaathi is an offline revision tool for Hindi-medium students who share devices or have limited connectivity. A teacher can distribute a single HTML file to a class. Students can use the same question bank from a Python terminal. No account, external fonts, analytics or API key required.

## Practice library

| Subject | Practice examples |
| --- | --- |
| Biology | Pollination, inheritance, microbes |
| Chemistry | Solutions, electrochemistry, kinetics |
| Physics | Rectifiers, optics, electromagnetic induction |
| English | Grammar, voice, Flamingo prose and poetry |
| NSQF IT | SQL, testing, Python, data structures |

The initial five-subject edition includes 50 MCQs with explanations and 14 flashcards. These are practice materials, not official MPBSE papers, verified past questions or predictions. Coverage is partial. Please report ambiguous wording or incorrect answers with a textbook reference.

## How revision works

- **क्विज़** shuffles questions. The summary shows the latest result per question. The round score counts answers in that round alone.
- **गलतियाँ** collects missed questions for the selected subject across rounds.
- **कार्ड** schedules another review after 10 minutes for forgotten cards. Remembered cards return after 1, 3, 7, 14 and then 30 days. Reopen the tab to refresh due cards.
- **टॉपिक** tracks completed topics. Uncheck one to revisit it.
- **लक्ष्य** estimates the written marks needed. For example, a target of 60 with 28 expected objective marks requires 32 of 42 written marks. Set your own values for your paper.

Browser progress uses local storage. It may be shared on the same device and browser profile. Clearing site data, moving the file or using a private browser can lose progress. Local file storage support varies. The Python CLI keeps its own topic checklist in progress.json.

## Run and develop

Download [index.html](index.html) and open it in a JavaScript-enabled browser, or run the CLI with Python 3.10+ from the project root.

```sh
python main.py
```

The CLI offers quizzes, cards, a planner and topic tracking. Mistake review and scheduled cards are web features. Both interfaces read the same source content in [data](data).

```sh
python build.py
python -m unittest discover -s tests -v
node --check web/app.js
```

Edit the HTML template and JavaScript in [web](web), then rebuild. The standard-library tests check planner arithmetic, subject coverage, content structure and that the portable app matches its sources. For optional offline browser tests in a development environment run

```sh
python -m pip install playwright
python -m playwright install chromium --only-shell
python tests/browser_check.py
```

## Help improve the project

Try one subject on your phone. Tell us which explanation was confusing or which control was hard to use. Avoid sharing student names, marksheets or personal details. Contributors can start with one reviewed question or improve Hindi wording in an existing card. See [the contribution guide](CONTRIBUTING.md).

Next priorities are teacher review of answer keys, more chapter coverage and accessible keyboard navigation testing. [MIT license](LICENSE).
