# PadhaiSaathi — MP Board Hindi Revision Toolkit

Hindi-medium board students ke liye ek free, open-source revision toolkit. English-medium students ke liye bahut saare apps hain, lekin Hindi-medium MP Board students ke liye unke apne pattern — objective marks, 2/3/4 marks ke subjective sawaal, aur baar-baar repeat hone wale topics — ke hisaab se bana tool mushkil se milta hai. PadhaiSaathi wahi khaali jagah bharne ki koshish hai.

## Features

1. **Subject-wise quiz** — NSQF IT, Biology aur Physics ke sawaal, har galat jawab par chhoti explanation ke saath.
2. **Flashcards** — exam se pehle tez revision ke liye sawaal-jawab cards.
3. **Marks-target planner** — agar objective marks pakke hain, to target tak pahunchne ke liye subjective mein kitne marks chahiye, ye turant bata deta hai. Example: Biology target 60, objective secure 28, subjective kul 42 → subjective mein 32 marks chahiye.
4. **Important topics + pakka-tracker** — repeat hone wale topics ki list, aur jo topic pakka ho jaye use mark karke progress save karna.

## Kaise chalaye?

Python 3 chahiye, koi extra library nahi.

```bash
python main.py
```

## Tests

```bash
python -m unittest discover -s tests
```

## Apne sawaal jodein

Saare sawaal `data/questions.json`, flashcards `data/flashcards.json` aur topics `data/topics.json` mein hain. Students apne subject ke sawaal jodkar pull request bhej sakte hain — dekho [CONTRIBUTING.md](CONTRIBUTING.md).

## Roadmap

- Aur subjects: Chemistry, English, Hindi, Maths
- Har subject ke 100+ sawaal, pichhle saalon ke papers ke pattern par
- Spaced revision: jo topic bhoolne wala hai, use sahi samay par dobara dikhana
- Mobile-friendly web version, bina internet ke chalne wala
- Doosre boards (UP, Bihar, Rajasthan) ke Hindi-medium students ke liye support

## License

MIT License — koi bhi ise free mein use, copy aur improve kar sakta hai.
