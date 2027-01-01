# Banking Practice — Banking Exam Preparation & Mock Test Web App

A modern, responsive, multilayer MCQ practice and timed mock exam web application built with clean semantic HTML5, modular Vanilla CSS, and Vanilla JavaScript — featuring **3,160 curated banking exam MCQs** across all 4 sections:
- **Reasoning Ability:** 745 MCQs (14 CSV syllabus topics × 50 MCQs + 45 curated Mixed Banking Reasoning)
- **Quantitative Aptitude:** 750 MCQs (15 CSV syllabus topics × 50 MCQs)
- **English Language:** 565 MCQs (12 CSV syllabus topics: 10 × 50 MCQs + Banking RC Foundation 15 MCQs + Banking RC Moderate & Tough 50 MCQs)
- **Full Mock Test Papers:** 1,100 MCQs (11 full-length 100-question CSV exam papers)

## Project Structure

```
banking-practice/
├── index.html                                   # Semantic HTML5 shell & persistent navigation bar
├── styles.css                                   # Fintech/EdTech design system
├── data/
│   ├── questions.js                             # Subject metadata & 45 curated Mixed Reasoning MCQs
│   ├── reasoning-csv-data.js                    # Bundled raw CSV mirror of data/reasoning/*.csv
│   ├── quant-csv-data.js                        # Bundled raw CSV mirror of data/quant/*.csv
│   ├── english-csv-data.js                      # Bundled raw CSV mirror of data/english/*.csv
│   ├── mock-csv-data.js                         # Bundled raw CSV mirror of data/mock_tests/*.csv
│   ├── reasoning/                               # 14 Reasoning topic CSVs + reasoning_all_700_mcqs.csv
│   ├── quant/                                   # 15 Quant topic CSVs + quant_all_750_mcqs.csv
│   ├── english/                                 # 12 English topic CSVs + english_all_565_mcqs.csv
│   └── mock_tests/                              # 11 Full 100-Q Mock CSVs + mock_tests_all_1100_mcqs.csv
├── js/
│   ├── csv-loader.js                            # RFC-4180 CSV parser, multi-subject & mock paper hydrator
│   ├── storage.js                               # localStorage persistence for scores, topic bests & history
│   └── app.js                                   # 4-layer navigation controller & interactive MCQ quiz engine
└── README.md
```
