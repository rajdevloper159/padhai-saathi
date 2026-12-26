# Contributing to PadhaiSaathi

PadhaiSaathi students ke dwara, students ke liye hai. Tumhara ek achha sawaal kisi aur student ke marks badha sakta hai.

## Sawaal jodna

`data/questions.json` mein is format mein sawaal jodo:

```json
{
  "subject": "Biology",
  "question": "Apna sawaal yahan likho",
  "options": ["Pehla", "Doosra", "Teesra", "Chautha"],
  "answer": 1,
  "explanation": "Sahi jawab ki chhoti si wajah, simple bhasha mein"
}
```

- `answer` sahi option ka number hai (1 se 4).
- Mushkil Hindi shabdon ke saath English term bhi likho, jaise: अग्र अभिनति (Forward Bias).
- Sawaal wahi rakho jo board pattern mein sach mein kaam aaye.

## Flashcard jodna

`data/flashcards.json` mein `subject`, `front` (sawaal) aur `back` (chhota jawab) jodo.

## Pull request bhejne se pehle

```bash
python -m unittest discover -s tests
```

Saare tests pass hone chahiye.


## Content review and release

- Use original wording. Include the textbook title, chapter and section supporting your answer in the pull request. Flag practice material clearly. Do not label a question as a past paper item without a verifiable paper reference.
- Check that exactly one option is correct. Mention circuit type, units or grammar context where the answer depends on an assumption.
- Use the same subject spelling in all three JSON files. New subjects need at least ten questions, one flashcard and one topic. Avoid duplicate prompts because progress uses the subject and prompt as a key.
- Run `python build.py` **before testing** and include the regenerated index.html. Never commit personal progress files.
- Maintainers should check the reference, review the generated change, run the checks in README and try the offline file on a narrow screen before tagging a release. Document any changes to progress keys.

## Previous paper sources

Add one record per subject and exam year in `data/papers.json`. Open the source, check its subject and year against the listing, and include the source in your PR. Keep model, supplementary and quarterly papers separate from the main archive. Use HTTPS and review any new host before changing the allowlist in tests. Do not commit private copies. Check external links manually before release because automated tests run offline.
