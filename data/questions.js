/**
 * Banking Practice — Modular Question Bank
 * ---------------------------------------------------------------------------
 * Easily add new subjects, topics, or MCQs by appending objects to
 * `window.BANKING_DATA.questions`.
 *
 * Question Schema:
 * {
 *   id: string,              // Unique identifier (e.g., "reas-syl-01")
 *   subject: "reasoning" | "quant" | "english",
 *   topic: string,           // Matches a topic `id` in SUBJECTS[subject].topics
 *   difficulty: "Easy" | "Medium" | "Hard",
 *   passage?: string,        // Optional shared passage / data table / caselet
 *   question: string,        // Main question prompt
 *   options: [string, string, string, string], // Options A, B, C, D
 *   correctIndex: 0 | 1 | 2 | 3,
 *   explanation: string      // Clear step-by-step solution
 * }
 */

window.BANKING_DATA = {
  subjects: [
    {
      id: "reasoning",
      name: "Reasoning Ability",
      shortName: "Reasoning",
      tagline: "Puzzles, syllogisms, blood relations, inequalities, input-output, series & logic",
      accent: "#1E3A8A",
      topics: [
        { id: "alphanumeric-series", name: "Alphanumeric Series & Alphabet", difficulty: "Easy", csvFile: "alphanumeric_series.csv", description: "Mixed symbol-letter-digit sequences, positional queries & letter combinations" },
        { id: "assertion-reasoning", name: "Assertion & Reasoning", difficulty: "Medium", csvFile: "assertion_and_reasoning.csv", description: "Cause-effect evaluation between Assertion (A) and Reason (R) statements" },
        { id: "blood-relations", name: "Blood Relations", difficulty: "Easy", csvFile: "blood_relations.csv", description: "Family trees, pointing puzzles, and coded relationship expressions" },
        { id: "coding-decoding", name: "Coding-Decoding", difficulty: "Easy", csvFile: "coding_decoding.csv", description: "Letter shifts, reverse alphabets, number codes & substitution patterns" },
        { id: "data-sufficiency", name: "Data Sufficiency", difficulty: "Hard", csvFile: "data_sufficiency.csv", description: "Two-statement sufficiency analysis for banking reasoning and arithmetic" },
        { id: "direction-sense", name: "Direction Sense", difficulty: "Easy", csvFile: "direction_sense.csv", description: "Turns, shortest Pythagoras distances, shadows, and compass rotations" },
        { id: "inequalities", name: "Inequality & Coded Inequalities", difficulty: "Medium", csvFile: "inequality_and_coded_inequalities.csv", description: "Direct and symbolic inequalities, definite conclusions & either-or checks" },
        { id: "machine-input-output", name: "Machine Input-Output", difficulty: "Hard", csvFile: "machine_input_output.csv", description: "Step-by-step shifting, sorting, arithmetic transformations & step counts" },
        { id: "odd-one-out", name: "Odd One Out", difficulty: "Easy", csvFile: "odd_one_out.csv", description: "Number, word, letter-cluster, and banking terminology classification" },
        { id: "order-ranking", name: "Order, Ranking & Tabulation", difficulty: "Medium", csvFile: "order_ranking_and_tabulation.csv", description: "Position swaps, total count formulas, comparative ranks & tables" },
        { id: "puzzles", name: "Puzzle & Seating Arrangement", difficulty: "Hard", csvFile: "puzzle_and_seating_arrangement.csv", description: "Linear rows, circular/square tables, floors, boxes & scheduling puzzles" },
        { id: "critical-reasoning", name: "Statement, Argument & Assumption", difficulty: "Hard", csvFile: "statement_argument_assumption_conclusion.csv", description: "Implicit assumptions, strong vs weak arguments, courses of action & inferences" },
        { id: "syllogism", name: "Syllogism", difficulty: "Medium", csvFile: "syllogism.csv", description: "Deductive Venn logic, 'only a few' statements, possibilities & conclusions" },
        { id: "word-formation", name: "Word Formation", difficulty: "Easy", csvFile: "word_formation.csv", description: "Meaningful word creation, letter-pair counts, dictionary order & rearrangements" },
        { id: "mixed-banking-reasoning", name: "Mixed Banking Reasoning (50 MCQs)", difficulty: "Medium", description: "45 corrected banking reasoning MCQs + 5 foundation reasoning MCQs with full explanations" }
      ]
    },
    {
      id: "quant",
      name: "Quantitative Aptitude",
      shortName: "Quantitative Aptitude",
      tagline: "Averages, percentages, DI, series, mensuration, interest, P&C, probability & more",
      accent: "#0F766E",
      topics: [
        { id: "average", name: "Average", difficulty: "Easy", csvFile: "average.csv", description: "Arithmetic means, weighted averages, consecutive series, and replacement drills" },
        { id: "data-interpretation", name: "Data Interpretation", difficulty: "Hard", csvFile: "data_interpretation.csv", description: "Tabular revenue & deposit drills, ratios, growth rates, and averages" },
        { id: "mensuration", name: "Mensuration", difficulty: "Medium", csvFile: "mensuration.csv", description: "Area, perimeter, surface area, and volume of 2D & 3D geometric figures" },
        { id: "mixture-allegations", name: "Mixture & Allegations", difficulty: "Medium", csvFile: "mixture_and_allegations.csv", description: "Alligation rule, weighted mixtures, dilution, and replacement problems" },
        { id: "number-series", name: "Number Series", difficulty: "Medium", csvFile: "number_series.csv", description: "Missing and wrong number series: AP, GP, squares, cubes & alternating rules" },
        { id: "percentages", name: "Percentage", difficulty: "Easy", csvFile: "percentage.csv", description: "Percentage conversions, successive changes, comparisons & banking drills" },
        { id: "percentage-2-0", name: "Percentage 2.0", difficulty: "Easy", csvFile: "percentage_2_0.csv", description: "60 beginner-friendly MCQs with plain-English explanations: Basic (15), Prelims L1 (15), Prelims L2 (10), Mains (10) & PYQ (10)" },
        { id: "permutation-combination", name: "Permutation & Combination", difficulty: "Hard", csvFile: "permutation_and_combination.csv", description: "Factorials, ⁿPᵣ/ⁿCᵣ formulas, word arrangements & committee selections" },
        { id: "probability", name: "Probability", difficulty: "Hard", csvFile: "probability.csv", description: "Coins, dice, playing cards, colored balls, and independent events" },
        { id: "profit-loss", name: "Profit & Loss", difficulty: "Medium", csvFile: "profit_and_loss.csv", description: "Cost price, selling price, markup, successive discounts & profit margins" },
        { id: "ratio-proportion", name: "Ratio & Proportion", difficulty: "Easy", csvFile: "ratio_and_proportion.csv", description: "Direct & inverse proportions, proportional division & combined ratios" },
        { id: "si-ci", name: "Simple & Compound Interest", difficulty: "Medium", csvFile: "simple_and_compound_interest.csv", description: "SI/CI calculations, compounding periods, rate finding & SI-CI differences" },
        { id: "simplification", name: "Simplification & Approximation", difficulty: "Easy", csvFile: "simplification_and_approximation.csv", description: "BODMAS, squares, cubes, percentages, fractions & rapid approximations" },
        { id: "surds-indices", name: "Surds & Indices", difficulty: "Medium", csvFile: "surds_and_indices.csv", description: "Exponent laws, radicals, rationalization, and power equations" },
        { id: "time-work", name: "Time & Work", difficulty: "Medium", csvFile: "time_and_work.csv", description: "Efficiency ratios, combined work, pipes & cisterns & man-days problems" },
        { id: "time-speed-distance", name: "Time, Speed & Distance", difficulty: "Medium", csvFile: "time_speed_and_distance.csv", description: "Relative speed, trains, boats & streams, unit conversions & average speed" },
        { id: "quant-mixed-foundation", name: "Mixed Quant Foundation", difficulty: "Easy", description: "Quick arithmetic drill covering SI, profit & loss, percentages, ratios & work rate" }
      ]
    },
    {
      id: "english",
      name: "English Language",
      shortName: "English",
      tagline: "Reading comprehension, cloze test, grammar, voice, para jumbles, idioms & vocabulary",
      accent: "#1D4ED8",
      topics: [
        { id: "active-passive-direct-indirect", name: "Active/Passive & Direct/Indirect", difficulty: "Medium", csvFile: "active_passive_direct_indirect.csv", description: "Voice transformations and direct-to-indirect speech conversion drills" },
        { id: "cloze-test", name: "Cloze Test", difficulty: "Medium", csvFile: "cloze_test.csv", description: "Contextual banking vocabulary, collocations, and passage-style cloze blanks" },
        { id: "fill-blanks", name: "Fill in the Blanks", difficulty: "Easy", csvFile: "fill_in_the_blanks.csv", description: "Contextual banking, economics, and grammar-based single-blank completions" },
        { id: "idioms-phrases", name: "Idioms & Phrases", difficulty: "Medium", csvFile: "idioms_and_phrases.csv", description: "High-frequency financial, editorial, and workplace idioms" },
        { id: "one-word-substitution", name: "One-Word Substitution", difficulty: "Medium", csvFile: "one_word_substitution.csv", description: "Concise nouns and adjectives for legal, financial, and general terms" },
        { id: "para-jumbles", name: "Para Jumbles", difficulty: "Hard", csvFile: "para_jumbles.csv", description: "Logical sentence sequencing, discourse markers, and opener/closer drills" },
        { id: "phrase-replacement", name: "Phrase Replacement", difficulty: "Medium", csvFile: "phrase_replacement.csv", description: "Idiomatic phrasing, gerunds, conditionals, conciseness & improvement" },
        { id: "reading-comprehension", name: "Reading Comprehension", difficulty: "Medium", csvFile: "reading_comprehension.csv", description: "Inference, tone, vocabulary-in-context, and banking-passage drills" },
        { id: "rc-banking-foundation", name: "Banking RC — Foundation (3 Passages)", difficulty: "Easy", csvFile: "banking_rc_foundation_15.csv", description: "3 banking passages on UPI, CIBIL scores & CRR monetary policy with explanations" },
        { id: "rc-banking-moderate-tough", name: "Banking RC — Moderate & Tough (10 Passages)", difficulty: "Hard", csvFile: "banking_rc_moderate_tough_50.csv", description: "10 PO/Mains passages on UPI fraud, thin-file underwriting, AML, PSL, EBLR & green finance" },
        { id: "error-spotting", name: "Spotting Errors", difficulty: "Medium", csvFile: "spotting_errors.csv", description: "Subject-verb agreement, tenses, prepositions, modifiers & parallelism" },
        { id: "vocabulary", name: "Vocabulary: Synonyms & Antonyms", difficulty: "Hard", csvFile: "vocabulary_synonyms_antonyms.csv", description: "Editorial lexicon, banking/finance terms, and exact opposites" }
      ]
    },
    {
      id: "whole-revision",
      name: "Whole Revision",
      shortName: "Whole Revision",
      tagline: "32 topic-wise Mains-level revision tests across Reasoning, Quant & English (3,009 MCQs · A–E)",
      accent: "#047857",
      topics: [
        // Reasoning (12 topics — 1,000 Tough MCQs)
        { id: "wr-reas-syllogisms", name: "Syllogisms (Only a Few / Possibility)", category: "reasoning", difficulty: "Hard", csvFile: "wr_reasoning_syllogisms.csv", description: "Mains-level deductive logic with 'only a few', 'only', complementary pairs & possibilities" },
        { id: "wr-reas-coded-inequalities", name: "Coded Inequalities", category: "reasoning", difficulty: "Hard", csvFile: "wr_reasoning_coded_inequalities.csv", description: "Symbolic inequality chains, reversed relations, definite conclusions & either-or pairs" },
        { id: "wr-reas-coded-blood-relations", name: "Coded Blood Relations", category: "reasoning", difficulty: "Hard", csvFile: "wr_reasoning_coded_blood_relations.csv", description: "Reverse-coded family expressions, multi-generation trees & gender-tracking drills" },
        { id: "wr-reas-direction-sense", name: "Direction Sense & Coded Directions", category: "reasoning", difficulty: "Hard", csvFile: "wr_reasoning_direction_sense.csv", description: "Multi-turn navigation, shortest Pythagoras distances & coded directional grids" },
        { id: "wr-reas-3row-resultant", name: "3-Row Number Resultant (Mains)", category: "reasoning", difficulty: "Hard", csvFile: "wr_reasoning_3row_resultant.csv", description: "Conditional left-to-right row arithmetic rules & multi-row resultant evaluation" },
        { id: "wr-reas-alphanumeric-series", name: "Alpha-Numeric-Symbol Series", category: "reasoning", difficulty: "Hard", csvFile: "wr_reasoning_alphanumeric_series.csv", description: "Step-by-step symbol-digit-letter filtering, positional shifts & conditional counting" },
        { id: "wr-reas-machine-input-output", name: "Machine Input-Output", category: "reasoning", difficulty: "Hard", csvFile: "wr_reasoning_machine_input_output.csv", description: "Dual-end shifting, digit transformations, alphabetical sorting & step tracking" },
        { id: "wr-reas-coding-decoding", name: "Coding-Decoding (New Pattern)", category: "reasoning", difficulty: "Hard", csvFile: "wr_reasoning_coding_decoding.csv", description: "Symbol-number-letter new-pattern codes, vowel/consonant rules & conditional matrices" },
        { id: "wr-reas-order-ranking", name: "Order, Ranking & Comparison", category: "reasoning", difficulty: "Hard", csvFile: "wr_reasoning_order_ranking.csv", description: "Minimum/maximum overlap queues, position interchanges & multi-variable rank puzzles" },
        { id: "wr-reas-seating-puzzles", name: "Seating Arrangement & Logic Puzzles", category: "reasoning", difficulty: "Hard", csvFile: "wr_reasoning_seating_puzzles.csv", description: "Circular tables, linear rows, floor-flat & multi-attribute Mains scheduling puzzles" },
        { id: "wr-reas-critical-reasoning", name: "Critical Reasoning (Mains Level)", category: "reasoning", difficulty: "Hard", csvFile: "wr_reasoning_critical_reasoning.csv", description: "Implicit assumptions, strengthening/weakening arguments, inferences & courses of action" },
        { id: "wr-reas-data-sufficiency", name: "Data Sufficiency", category: "reasoning", difficulty: "Hard", csvFile: "wr_reasoning_data_sufficiency.csv", description: "Two- and three-statement sufficiency evaluation for banking reasoning problems" },
        // Quantitative Aptitude (10 topics — 1,009 MCQs)
        { id: "wr-quant-number-series", name: "Number Series (Missing & Wrong Term)", category: "quant", difficulty: "Hard", csvFile: "wr_quant_number_series.csv", description: "Mains-level missing and wrong-term series with squares, cubes, primes & alternating ops" },
        { id: "wr-quant-quadratic-equations", name: "Quadratic Equations (x vs y)", category: "quant", difficulty: "Hard", csvFile: "wr_quant_quadratic_equations.csv", description: "Root comparison between quadratic pairs with large coefficients & sign-rule traps" },
        { id: "wr-quant-simplification-bodmas", name: "Simplification & BODMAS (Mains)", category: "quant", difficulty: "Hard", csvFile: "wr_quant_simplification_bodmas.csv", description: "Multi-step percentage, root, fraction & power calculations under high-speed accuracy" },
        { id: "wr-quant-data-interpretation", name: "Data Interpretation (Banking Tables)", category: "quant", difficulty: "Hard", csvFile: "wr_quant_data_interpretation.csv", description: "Multi-branch deposits, loans, CD ratios, NPA calculations & banking revenue tables" },
        { id: "wr-quant-profit-loss-discount", name: "Profit, Loss & Discount", category: "quant", difficulty: "Hard", csvFile: "wr_quant_profit_loss_discount.csv", description: "Marked price, successive discounts, dishonest dealer & multi-transaction profit margins" },
        { id: "wr-quant-si-ci", name: "Simple & Compound Interest", category: "quant", difficulty: "Hard", csvFile: "wr_quant_si_ci.csv", description: "Half-yearly/quarterly compounding, SI-CI differences, installments & rate finding" },
        { id: "wr-quant-time-work-pipes", name: "Time, Work, Pipes & Cisterns", category: "quant", difficulty: "Hard", csvFile: "wr_quant_time_work_pipes.csv", description: "Efficiency ratios, alternate-day work, leaving mid-task & inlet/outlet tank drills" },
        { id: "wr-quant-tsd-trains-boats", name: "Time, Speed, Distance, Trains & Boats", category: "quant", difficulty: "Hard", csvFile: "wr_quant_tsd_trains_boats.csv", description: "Relative speed, train crossings, upstream/downstream boats & variable speed journeys" },
        { id: "wr-quant-percentage-mixture", name: "Percentage (Chapter 03)", category: "quant", difficulty: "Hard", csvFile: "wr_quant_percentage_mixture.csv", description: "109 MCQs from Ace Quant Chapter 03: Basic (15), Prelims L1 (29), Prelims L2 (24), Mains (15) & PYQ (26)" },
        { id: "wr-quant-prob-pc-mensuration", name: "Probability, P&C & Mensuration", category: "quant", difficulty: "Hard", csvFile: "wr_quant_prob_pc_mensuration.csv", description: "Conditional ball/card probabilities, committee combinations & 2D/3D surface/volume" },
        // English Language (10 topics — 1,000 Tough MCQs)
        { id: "wr-eng-error-spotting", name: "Error Spotting (Grammar & Usage)", category: "english", difficulty: "Hard", csvFile: "wr_english_error_spotting.csv", description: "5-segment Mains grammar spotting covering conditionals, modifiers, inversion & agreement" },
        { id: "wr-eng-sentence-improvement", name: "Sentence Improvement", category: "english", difficulty: "Hard", csvFile: "wr_english_sentence_improvement.csv", description: "Replacing highlighted clauses for precision, idiomatic usage, tense & conciseness" },
        { id: "wr-eng-double-fillers", name: "Double Fillers (Contextual Vocab)", category: "english", difficulty: "Hard", csvFile: "wr_english_double_fillers.csv", description: "Two-blank banking & macroeconomic sentences testing tone, collocation & nuance" },
        { id: "wr-eng-word-swap", name: "Word Swap (Mains Pattern)", category: "english", difficulty: "Hard", csvFile: "wr_english_word_swap.csv", description: "Identifying misplaced highlighted words (A–D) to restore grammatical & logical clarity" },
        { id: "wr-eng-synonyms-antonyms", name: "Synonyms & Antonyms", category: "english", difficulty: "Hard", csvFile: "wr_english_synonyms_antonyms.csv", description: "High-frequency financial, editorial & regulatory vocabulary with close distractors" },
        { id: "wr-eng-idioms-phrasal-verbs", name: "Idioms, Phrases & Phrasal Verbs", category: "english", difficulty: "Hard", csvFile: "wr_english_idioms_phrasal_verbs.csv", description: "Contextual usage of business idioms, prepositional phrases & tricky phrasal verbs" },
        { id: "wr-eng-para-jumbles", name: "Para Jumbles (Sentence Rearrangement)", category: "english", difficulty: "Hard", csvFile: "wr_english_para_jumbles.csv", description: "Coherent paragraph sequencing using discourse markers, chronology & pronoun links" },
        { id: "wr-eng-cloze-test", name: "Cloze Test (Contextual Passage)", category: "english", difficulty: "Hard", csvFile: "wr_english_cloze_test.csv", description: "Passage-based contextual blanks across banking, fintech, policy & macroeconomics" },
        { id: "wr-eng-sentence-connectors", name: "Sentence Connectors & Starters", category: "english", difficulty: "Hard", csvFile: "wr_english_sentence_connectors.csv", description: "Combining sentence pairs logically with contrast, cause-effect & conditional starters" },
        { id: "wr-eng-reading-comprehension", name: "Reading Comprehension (Mains Level)", category: "english", difficulty: "Hard", csvFile: "wr_english_reading_comprehension.csv", description: "Inference, central theme, tone & vocab-in-context on NBFCs, liquidity, AI & policy" }
      ]
    }
  ],

  mockConfigs: [
    {
      id: "full-mock-30",
      name: "Full Banking Prelims Mock Test",
      durationMinutes: 60,
      questionsPerSection: 10,
      totalQuestions: 30,
      positiveMarks: 1,
      negativeMarks: 0.25,
      description: "Balanced 30-question exam simulation combining Reasoning, Quantitative Aptitude, and English with +1 / -0.25 marking."
    },
    {
      id: "sprint-mock-15",
      name: "Express Sectional Sprint Mock",
      durationMinutes: 20,
      questionsPerSection: 5,
      totalQuestions: 15,
      positiveMarks: 1,
      negativeMarks: 0.25,
      description: "Timed 15-question rapid check (5 per section) for daily speed drills under negative marking."
    }
  ],

  questions: [
    // =========================================================================
    // REASONING ABILITY — 45 Curated MCQs (from banking_reasoning_45_mcqs)
    // =========================================================================

    // --- Syllogism (6) ---
    {
      id: "reas-syl-01",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Medium",
      question: "Statements: Only a few ATMs are UPI-enabled. No UPI-enabled is NEFT. All NEFT is RTGS.\nConclusions:\nI. Some ATMs are not RTGS.\nII. All RTGS being ATM is a possibility.",
      options: ["Only I follows", "Only II follows", "Both I and II follow", "Neither I nor II follows"],
      correctIndex: 1,
      explanation: "Step 1: 'Only a few ATMs are UPI-enabled' means some ATMs are UPI-enabled and some ATMs are not. Step 2: Because RTGS can encompass all ATMs without violating 'No UPI-enabled is NEFT', Conclusion I is not definite. Step 3: All RTGS (including NEFT) can sit inside the non-UPI portion of ATMs, so Conclusion II is a valid possibility."
    },
    {
      id: "reas-syl-02",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Medium",
      question: "Statements: Only deposits are FDRs. Some deposits are RD. No RD is KVP.\nConclusions:\nI. Some FDRs are RD.\nII. All KVP being deposits is a possibility.",
      options: ["Only I follows", "Only II follows", "Both I and II follow", "Neither I nor II follows"],
      correctIndex: 1,
      explanation: "Step 1: 'Only deposits are FDRs' implies all FDRs are deposits and FDRs cannot overlap with any other category, so Conclusion I does not follow. Step 2: Since no RD is KVP, KVP can still lie completely inside the non-RD, non-FDR part of deposits. Hence, Conclusion II follows."
    },
    {
      id: "reas-syl-03",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Medium",
      question: "Statements: Only a few X are Y. Only a few Y are Z. No Z is W.\nConclusions:\nI. All X can never be Z.\nII. Some Y are not W.",
      options: ["Only I follows", "Only II follows", "Both I and II follow", "Neither I nor II follows"],
      correctIndex: 1,
      explanation: "Step 1: All X can lie inside Z (with part of X inside Y ∩ Z and part inside Z \\ Y), so 'All X can never be Z' is false. Step 2: Because some Y are Z and no Z is W, that overlapping part of Y can never be W. Therefore, Conclusion II definitely follows."
    },
    {
      id: "reas-syl-04",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Hard",
      question: "Statements: All T-bills are G-secs. No G-sec is SDL. Some SDL is CP.\nConclusions:\nI. All CP being T-bills is a possibility.\nII. Some G-secs are not CP.",
      options: ["Only I follows", "Only II follows", "Both I and II follow", "Neither I nor II follows"],
      correctIndex: 3,
      explanation: "Step 1: The portion of CP that is SDL cannot be G-sec and therefore cannot be T-bills, making Conclusion I false. Step 2: CP could still enclose all G-secs while overlapping SDL, so Conclusion II is not definite. Neither follows."
    },
    {
      id: "reas-syl-05",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Easy",
      question: "Statements: Few cheques are drafts. Each draft is mandate. No mandate is token.\nConclusions:\nI. Some cheques are not token.\nII. At least some mandate is cheque.",
      options: ["Only I follows", "Only II follows", "Both I and II follow", "Neither I nor II follows"],
      correctIndex: 2,
      explanation: "Step 1: Some cheques are drafts and every draft is a mandate, so some cheques are mandates — hence at least some mandate is cheque (II follows). Step 2: Because no mandate is a token, those cheques that are mandates cannot be tokens (I follows)."
    },
    {
      id: "reas-syl-06",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Easy",
      question: "In which of the following pairs of statements does the conclusion 'No X is Z' definitely follow?",
      options: [
        "Only a few X are Y; No Y is Z",
        "All X are Y; No Y is Z",
        "Some X are Y; All Y are Z",
        "All X are Y; Some Y are Z"
      ],
      correctIndex: 1,
      explanation: "When all X lie entirely inside Y, and Y has zero overlap with Z ('No Y is Z'), it is 100% certain that no X can be Z. In the other choices, X can still overlap with Z."
    },

    // --- Coded Inequalities (5) ---
    {
      id: "reas-ineq-01",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Medium",
      question: "Codes: A@B (A ≥ B), A#B (A ≤ B), A$B (A > B), A%B (A < B), A&B (A = B).\nStatements: R@S, S&T, T%U, U#V.\nConclusions: I. R$U  |  II. V$T",
      options: ["Only I follows", "Only II follows", "Both I and II follow", "Neither I nor II follows"],
      correctIndex: 1,
      explanation: "Step 1: Decode statements: R ≥ S = T < U ≤ V. Step 2: Between R and U, the signs reverse (≥ and <), so R > U (I) cannot be determined. Step 3: Comparing V and T: V ≥ U > T, which definitely implies V > T (II follows)."
    },
    {
      id: "reas-ineq-02",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Easy",
      question: "Codes: A@B (A ≥ B), A#B (A ≤ B), A$B (A > B), A%B (A < B), A&B (A = B).\nStatements: K$L, L@M, M&N, N$O.\nConclusions: I. K$N  |  II. O%M",
      options: ["Only I follows", "Only II follows", "Both I and II follow", "Neither I nor II follows"],
      correctIndex: 2,
      explanation: "Step 1: Decode statements: K > L ≥ M = N > O. Step 2: From K > L ≥ M = N, we get K > N (I follows). Step 3: From M = N > O, we get O < M (II follows). Both conclusions are true."
    },
    {
      id: "reas-ineq-03",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Medium",
      question: "Codes: A@B (A ≥ B), A#B (A ≤ B), A$B (A > B), A%B (A < B), A&B (A = B).\nStatements: C#D, D&E, E@F, F%G.\nConclusions: I. C%F  |  II. C&F",
      options: ["Only I follows", "Only II follows", "Both I and II follow", "Neither I nor II follows"],
      correctIndex: 3,
      explanation: "Step 1: Decode statements: C ≤ D = E ≥ F < G. Step 2: Between C and F, opposing signs (≤ and ≥) appear, so C could be <, =, or > F. Since '>' is missing from the two conclusions, neither I nor II definitely follows."
    },
    {
      id: "reas-ineq-04",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Hard",
      question: "Which symbol should replace '?' in the expression  X ≤ Y < Z ? W = V  so that both  X < V  and  Z > V  definitely hold true?",
      options: [">", "≥", "<", "Cannot be satisfied"],
      correctIndex: 3,
      explanation: "Step 1: For Z > V (= W) to hold, '?' must be '>'. Step 2: However, placing '>' gives X ≤ Y < Z > W = V, where opposite signs break any definite relation between X and V. No single symbol satisfies both conditions simultaneously."
    },
    {
      id: "reas-ineq-05",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Easy",
      question: "If  M ≥ N > O = P ≤ Q < R,  which of the following conclusions is definitely true?",
      options: ["R > N", "O ≥ R", "M > P", "M < Q"],
      correctIndex: 2,
      explanation: "Tracing from M to P: M ≥ N > O = P. Because there is a strict '>' along the unidirectional chain, M > P is definitely true. All other pairs cross opposing inequality signs."
    },

    // --- Blood Relations (5) ---
    {
      id: "reas-br-01",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Medium",
      question: "Codes: A+B means A is father of B; A-B means A is wife of B; A*B means A is brother of B; A/B means A is daughter of B.\nIn the expression  H*J/K+L,  how is H related to L?",
      options: ["Uncle", "Brother", "Nephew", "Sister"],
      correctIndex: 1,
      explanation: "Step 1: H*J → H is the brother of J (H is male). Step 2: J/K → J is the daughter of K. Step 3: K+L → K is the father of L. Hence H, J, and L are siblings, and H is L's brother."
    },
    {
      id: "reas-br-02",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Medium",
      question: "Using the codes A+B (father), A-B (wife), A*B (brother), A/B (daughter): in  D/E-F+G*H,  how is F related to H?",
      options: ["Uncle", "Mother", "Father", "Cannot be determined"],
      correctIndex: 2,
      explanation: "Step 1: F+G → F is the father of G. Step 2: G*H → G is the brother of H. Since G and H are siblings, F is also the father of H."
    },
    {
      id: "reas-br-03",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Easy",
      question: "Pointing to a banker, Neha says, \"His father's only son is my husband's father.\" How is Neha related to the banker?",
      options: ["Wife", "Sister-in-law", "Daughter-in-law", "Aunt"],
      correctIndex: 2,
      explanation: "Step 1: 'His father's only son' refers to the banker himself. Step 2: Thus, the banker is Neha's husband's father (her father-in-law). Step 3: Consequently, Neha is the banker's daughter-in-law."
    },
    {
      id: "reas-br-04",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Easy",
      question: "In a family of 6 members (P–U) with 2 married couples: P is the mother of R; S is the husband of P; T is the brother of R; U is the wife of T; Q is the father of U. How is Q related to T?",
      options: ["Father-in-law", "Brother-in-law", "Uncle", "Grandfather"],
      correctIndex: 0,
      explanation: "U is T's wife, and Q is the father of U. Therefore, Q is the father of T's wife, which makes Q T's father-in-law."
    },
    {
      id: "reas-br-05",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Medium",
      question: "A woman says, \"The son of my brother is the only brother of my daughter's husband.\" How is the woman related to her daughter's husband?",
      options: ["Niece", "Mother-in-law", "Grandmother", "Sister"],
      correctIndex: 1,
      explanation: "Regardless of the extended cousin link, the man is explicitly 'my daughter's husband'. Therefore, the woman is his wife's mother — his mother-in-law."
    },

    // --- Direction Sense & Ranking (7) ---
    {
      id: "reas-dir-01",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Medium",
      question: "A bank officer walks 15 m South, turns left and walks 10 m, turns left again and walks 25 m, and finally turns right and walks 5 m. What is the shortest distance from the starting point to the final point?",
      options: ["5√10 m", "20 m", "5√13 m", "25 m"],
      correctIndex: 2,
      explanation: "Step 1: 15 m South → (0, -15). Step 2: Left (East) 10 m → (10, -15). Step 3: Left (North) 25 m → (10, +10). Step 4: Right (East) 5 m → (15, +10). Step 5: Shortest distance = √(15² + 10²) = √(225 + 100) = √325 = 5√13 m."
    },
    {
      id: "reas-dir-02",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Easy",
      question: "Point X is 10 m West of Y; Z is 8 m South of X; W is 18 m East of Z; V is 8 m North of W. What is the distance and direction of V with respect to Y?",
      options: ["8 m West", "10 m East", "6 m East", "8 m East"],
      correctIndex: 3,
      explanation: "Place Y at (0, 0): X = (-10, 0), Z = (-10, -8), W = (-10 + 18, -8) = (8, -8), and V = (8, -8 + 8) = (8, 0). Hence V is 8 m due East of Y."
    },
    {
      id: "reas-dir-03",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Medium",
      question: "At sunset, Dev and Roy stand facing each other in an open courtyard. Dev's shadow falls directly to Roy's left. Which direction is Dev facing?",
      options: ["North", "South", "East", "West"],
      correctIndex: 0,
      explanation: "Step 1: At sunset the sun is in the West, so all shadows fall toward the East. Step 2: Since Dev's shadow (East) is to Roy's left, Roy must be facing South. Step 3: Facing each other means Dev is facing North."
    },
    {
      id: "reas-dir-04",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Easy",
      question: "If North becomes South-West and East becomes North-West (a 135° anti-clockwise shift), what does South become?",
      options: ["North-West", "North-East", "South-East", "West"],
      correctIndex: 1,
      explanation: "Rotating every direction 135° anti-clockwise shifts South → East (90° CCW) → North-East (additional 45° CCW)."
    },
    {
      id: "reas-dir-05",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Easy",
      question: "In a bank queue, Amit is 16th from the front and Priya is 21st from the back. After they swap positions, Amit becomes 27th from the front. How many people are in the queue?",
      options: ["45", "46", "47", "48"],
      correctIndex: 2,
      explanation: "After swapping, Amit occupies Priya's original spot, which is both 27th from the front and 21st from the back. Total people = 27 + 21 - 1 = 47."
    },
    {
      id: "reas-dir-06",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Hard",
      question: "In a batch of 60 banking candidates, the number of men is three times the number of women. Kabir ranks 19th from the top and 14 men are ranked ahead of him. How many women are ranked behind Kabir?",
      options: ["12", "11", "13", "10"],
      correctIndex: 1,
      explanation: "Step 1: Men : Women = 3 : 1 out of 60 → 45 men and 15 women. Step 2: 18 candidates are ahead of Kabir; since 14 are men, 18 - 14 = 4 women are ahead of him. Step 3: Kabir is male, so remaining women behind him = 15 - 4 = 11."
    },
    {
      id: "reas-dir-07",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Easy",
      question: "Among 5 bank branches A, B, C, D, and E ranked by deposits: A > B, A < D, C > E, and C < B. Which branch sits exactly in the middle (3rd)?",
      options: ["A", "B", "C", "D"],
      correctIndex: 1,
      explanation: "Combining the inequalities gives the complete descending order: D > A > B > C > E. Branch B is 3rd (in the middle)."
    },

    // --- Coding-Decoding & Input-Output (5) ---
    {
      id: "reas-cod-01",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Easy",
      question: "In a certain code language, AUDIT is written as BVEJU. How is LEDGER written using the same rule?",
      options: ["MFEHFS", "KCDFDQ", "MFEGFS", "NFEHFS"],
      correctIndex: 0,
      explanation: "Each letter is shifted forward by +1 in the alphabet (A→B, U→V, D→E, I→J, T→U). Applying +1 to LEDGER yields M-F-E-H-F-S."
    },
    {
      id: "reas-cod-02",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Medium",
      question: "In a code language:\n'repo rate hike' = xo ru zi\n'rate cut cycle' = zi pa mo\n'hike inflation risk' = xo ne ka\n'cycle risk low' = mo ka tu\nWhat is the code for 'repo'?",
      options: ["xo", "ru", "zi", "pa"],
      correctIndex: 1,
      explanation: "Step 1: 'rate' is common to lines 1 and 2 → 'zi'. Step 2: 'hike' is common to lines 1 and 3 → 'xo'. Step 3: The only remaining word/code in line 1 is 'repo' = 'ru'."
    },
    {
      id: "reas-cod-03",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Easy",
      question: "If every consonant in the word TREASURY is replaced by the next letter in the English alphabet and every vowel by the previous letter, what is the 3rd letter from the left?",
      options: ["E", "Z", "B", "D"],
      correctIndex: 3,
      explanation: "The 3rd letter from the left in TREASURY is 'E'. Because E is a vowel, it shifts to the previous letter, which is 'D'."
    },
    {
      id: "reas-cod-04",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Easy",
      question: "In a number code, if CAT = 24 and DOG = 26, what is the value of FOX?",
      options: ["44", "43", "45", "46"],
      correctIndex: 2,
      explanation: "Each word equals the sum of its alphabetical positions: C(3)+A(1)+T(20)=24; D(4)+O(15)+G(7)=26. Thus F(6)+O(15)+X(24) = 45."
    },
    {
      id: "reas-cod-05",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Easy",
      question: "Input string:  64 gold 22 apex 91 vest 38 mint 73 bond.  What is the sum of the smallest and largest numbers in this input?",
      options: ["115", "113", "129", "112"],
      correctIndex: 1,
      explanation: "The numbers present are 64, 22, 91, 38, and 73. Smallest = 22, Largest = 91. Their sum is 22 + 91 = 113."
    },

    // --- Puzzles & Seating Arrangement (7) ---
    {
      id: "reas-puz-01",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Hard",
      question: "8 bank officers sit around a square table such that the 4 at the corners face outside and the 4 at the middle of the sides face inside. P sits at a corner, Q sits 2nd to the right of P, and R sits directly opposite to Q. Which direction does R face?",
      options: ["Inside", "Outside", "Cannot be determined", "Either inside or outside"],
      correctIndex: 1,
      explanation: "Step 1: Positions alternate corner–side–corner around the square. Step 2: Moving 2 positions right from corner P lands Q at another corner. Step 3: Directly opposite corner Q is also a corner, and all corners face Outside."
    },
    {
      id: "reas-puz-02",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Medium",
      question: "7 bankers sit in a single linear row facing North. L sits 3rd from the left end. Exactly 2 people sit between L and N, and M sits to the immediate right of N. What is M's position from the left end?",
      options: ["5th from left", "6th from left", "7th from left", "4th from left"],
      correctIndex: 2,
      explanation: "Step 1: L is at position 3 (out of 1–7). Step 2: Leaving 2 people between L and N cannot go left (3 - 3 = 0), so N must be at position 6. Step 3: Facing North, immediate right of position 6 is position 7 (7th from left)."
    },
    {
      id: "reas-puz-03",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Hard",
      question: "6 lockers K, L, M, N, O, and P are arranged in a single horizontal row. O is immediately between K and M; P is at one of the extreme ends; N is somewhere to the left of K. Which locker is definitely at the left end?",
      options: ["N", "P", "K", "Cannot be determined"],
      correctIndex: 3,
      explanation: "Multiple valid arrangements satisfy all clues — for example, [P, N, K, O, M, L] puts P at the left end, while [N, K, O, M, L, P] puts N at the left end. Hence, the left-end locker cannot be uniquely determined."
    },
    {
      id: "reas-puz-04",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Hard",
      question: "5 bank vaults are stacked on floors 1 to 5 (bottom to top): Gold is above Silver; Cash is below Silver; Forex is on the top floor (5); Bond is above Cash. Which vault is definitely on floor 3?",
      options: ["Silver", "Bond", "Gold", "Cannot be determined"],
      correctIndex: 3,
      explanation: "Forex = floor 5. Below it, we can have (1-Cash, 2-Bond, 3-Silver, 4-Gold) OR (1-Cash, 2-Silver, 3-Gold, 4-Bond) OR (1-Cash, 2-Silver, 3-Bond, 4-Gold). Floor 3 can be Silver, Gold, or Bond, so it cannot be determined."
    },
    {
      id: "reas-puz-05",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Medium",
      question: "6 banking exams — RBI, SBI, IBPS, SEBI, NABARD, and SIDBI — are scheduled from Monday to Saturday (one per day). SBI is before RBI; IBPS is on Wednesday; SEBI is after NABARD. Which exam is scheduled on Saturday?",
      options: ["RBI", "SEBI", "SIDBI", "Cannot be determined"],
      correctIndex: 3,
      explanation: "Because there is no fixed link tying RBI, SEBI, or SIDBI to Saturday, any of those three exams can validly occupy Saturday. Thus it cannot be uniquely determined."
    },
    {
      id: "reas-puz-06",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Easy",
      question: "4 deposit boxes — Red, Blue, Green, and Yellow — are stacked one above another. Green is below Blue; Red is above Yellow; Blue is not on top. Which box is at the top of the stack?",
      options: ["Red", "Green", "Yellow", "Blue"],
      correctIndex: 0,
      explanation: "Elimination: Green cannot be top (below Blue), Yellow cannot be top (below Red), and Blue is explicitly not on top. Only the Red box can occupy the top position."
    },
    {
      id: "reas-puz-07",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Medium",
      question: "5 ATMs (A, B, C, D, E) are installed in a straight line. C is between A and E; B is at the right end; D is to the left of A. Which of the following is a valid left-to-right order?",
      options: ["D, E, A, C, B", "D, A, C, E, B", "A, C, E, D, B", "D, A, E, C, B"],
      correctIndex: 1,
      explanation: "Checking clues: B must be at the right end (all 4 satisfy), D left of A (eliminates option C), and C must sit between A and E (eliminates A and D). Only 'D, A, C, E, B' satisfies every condition."
    },

    // --- Data Sufficiency & Critical Reasoning (10) ---
    {
      id: "reas-ds-01",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Medium",
      question: "Data Sufficiency: What is Ramesh's monthly salary?\nStatement I: The average monthly salary of Ramesh and Suresh is ₹60,000.\nStatement II: Suresh earns ₹10,000 more than Ramesh.",
      options: [
        "Statement I alone is sufficient",
        "Statement II alone is sufficient",
        "Neither statement I nor II is sufficient",
        "Both statements I and II together are necessary"
      ],
      correctIndex: 3,
      explanation: "Statement I gives R + S = ₹1,20,000. Statement II gives S - R = ₹10,000. Neither solves for R alone, but combining both yields 2R = ₹1,10,000 → R = ₹55,000."
    },
    {
      id: "reas-ds-02",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Easy",
      question: "Data Sufficiency: Who is the oldest among P, Q, and R?\nStatement I: P is older than Q.\nStatement II: R is younger than Q.",
      options: [
        "Statement I alone is sufficient",
        "Statement II alone is sufficient",
        "Neither statement I nor II is sufficient",
        "Both statements I and II together are necessary"
      ],
      correctIndex: 3,
      explanation: "Statement I gives P > Q (R unknown). Statement II gives Q > R (P unknown). Together, P > Q > R proves P is the oldest."
    },
    {
      id: "reas-ds-03",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Easy",
      question: "Data Sufficiency: What is the code for 'LOAN'?\nStatement I: 'HOME LOAN' is coded as 'ab cd'.\nStatement II: 'LOAN EMI' is coded as 'cd ef'.",
      options: [
        "Statement I alone is sufficient",
        "Statement II alone is sufficient",
        "Neither statement I nor II is sufficient",
        "Both statements I and II together are necessary"
      ],
      correctIndex: 3,
      explanation: "Each statement alone leaves two possible codes for LOAN. Combining both statements identifies the single common word 'LOAN' = 'cd'."
    },
    {
      id: "reas-ds-04",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Medium",
      question: "Data Sufficiency: In which calendar month was the branch audit conducted?\nStatement I: The audit was conducted before August.\nStatement II: The audit was conducted after May and in a 31-day month.",
      options: [
        "Statement I alone is sufficient",
        "Statement II alone is sufficient",
        "Neither statement I nor II is sufficient",
        "Both statements I and II together are necessary"
      ],
      correctIndex: 3,
      explanation: "Statement I allows Jan–Jul; Statement II allows Jul, Aug, Oct, Dec. The only month common to both constraints is July, so both statements together are necessary."
    },
    {
      id: "reas-ds-05",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Easy",
      question: "Data Sufficiency: How many total members serve on the bank credit committee?\nStatement I: The committee consists of 5 males and 4 females.\nStatement II: The ratio of males to females on the committee is 5:4.",
      options: [
        "Statement I alone is sufficient",
        "Statement II alone is sufficient",
        "Neither statement I nor II is sufficient",
        "Both statements I and II together are necessary"
      ],
      correctIndex: 0,
      explanation: "Statement I directly gives 5 + 4 = 9 total members. Statement II gives only a ratio (9, 18, 27... are all possible). Thus Statement I alone is sufficient."
    },
    {
      id: "reas-cr-01",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Medium",
      question: "Critical Reasoning — Statement: A public sector bank launches zero-minimum-balance, zero-fee student accounts.\nAssumption: Many students lack sufficient disposable funds to maintain monthly minimum balances or pay maintenance fees.",
      options: ["Strongly assumed", "Not assumed", "Contradictory", "Irrelevant"],
      correctIndex: 0,
      explanation: "The bank waives fees specifically for the student segment on the implicit premise that fees/minimum-balance barriers deter students who have limited funds."
    },
    {
      id: "reas-cr-02",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Medium",
      question: "Critical Reasoning — Fact: Cyber-fraud alerts increased by 40% in the quarter immediately following a bank's 24×7 instant-settlement rollout. Which is the most reasonable inference?",
      options: [
        "Instant settlement should be permanently disabled",
        "Banks ignore customer cybersecurity",
        "Instant settlement introduces elevated fraud risk requiring stronger controls",
        "No relationship exists between settlement speed and alerts"
      ],
      correctIndex: 2,
      explanation: "An inference must stay proportionate to the data. A 40% surge after launch reasonably indicates heightened fraud risk associated with instant settlement, without jumping to extreme conclusions."
    },
    {
      id: "reas-cr-03",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Easy",
      question: "Critical Reasoning — Problem: A retail bank's Core Banking System (CBS) recorded 6 hours of unplanned downtime per month for three consecutive months. What is the strongest course of action?",
      options: [
        "Temporarily close retail branches on weekdays",
        "Upgrade failover servers and run scheduled disaster-recovery drills",
        "Impose service penalties on customers using mobile banking",
        "Turn off uptime monitoring alerts to reduce escalations"
      ],
      correctIndex: 1,
      explanation: "A valid course of action directly addresses the root operational weakness without causing secondary harm. Strengthening failover redundancy and DR testing resolves CBS reliability."
    },
    {
      id: "reas-cr-04",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Hard",
      question: "Critical Reasoning — Claim: Raising the Cash Reserve Ratio (CRR) helps curb demand-pull inflation. Which point best strengthens this claim?",
      options: [
        "Inflation is exclusively driven by supply-chain shocks",
        "Higher CRR locks more commercial bank liquidity with the central bank, moderating credit creation",
        "CRR changes have no impact on retail loan disbursements",
        "Foreign exchange reserves declined last quarter"
      ],
      correctIndex: 1,
      explanation: "Higher CRR requires commercial banks to park a larger share of deposits with the central bank, shrinking lendable liquidity and cooling aggregate demand."
    },
    {
      id: "reas-cr-05",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Easy",
      question: "Cause & Effect:\nI. The central bank hiked the benchmark repo rate by 50 basis points.\nII. Major commercial banks increased their home and auto lending rates.",
      options: [
        "Statement I is the cause and Statement II is its effect",
        "Statement II is the cause and Statement I is its effect",
        "Both statements are independent causes",
        "Both statements are effects of unrelated causes"
      ],
      correctIndex: 0,
      explanation: "A repo rate hike raises banks' short-term borrowing costs from the central bank, prompting commercial banks to transmit the hike to retail lending rates."
    },

    // --- Foundation Reasoning (Q1–Q5 from COMPREHENSION.pdf) ---
    {
      id: "reas-comp1-01",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Easy",
      question: "In a certain code language, ‘BANK’ is written as ‘CBOL’. How is ‘LOAN’ written in that same code?",
      options: ["MPBO", "MPCO", "NQBO", "MOBO"],
      correctIndex: 0,
      explanation: "Each letter moves +1 forward in the alphabet (L→M, O→P, A→B, N→O), giving MPBO."
    },
    {
      id: "reas-comp1-02",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Easy",
      question: "Pointing to a photograph, Ravi says, “He is the only son of my father’s mother.” How is the person in the photograph related to Ravi?",
      options: ["Uncle", "Father", "Brother", "Grandfather"],
      correctIndex: 1,
      explanation: "“My father’s mother” is Ravi’s grandmother; her only son is Ravi’s father."
    },
    {
      id: "reas-comp1-03",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Easy",
      question: "Statements: All deposits are funds. Some funds are loans.\nConclusions:\nI. Some deposits are loans.\nII. Some funds are deposits.",
      options: ["Only I follows", "Only II follows", "Both I and II follow", "Neither I nor II follows"],
      correctIndex: 1,
      explanation: "All deposits are funds, so some funds must definitely be deposits (Only II follows)."
    },
    {
      id: "reas-comp1-04",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Easy",
      question: "Find the next number in the series: 5, 11, 23, 47, 95, ?",
      options: ["181", "189", "191", "193"],
      correctIndex: 2,
      explanation: "Pattern: multiply by 2 and add 1 (95 × 2 + 1 = 191)."
    },
    {
      id: "reas-comp1-05",
      subject: "reasoning",
      topic: "mixed-banking-reasoning",
      difficulty: "Easy",
      question: "Six officers A, B, C, D, E, and F sit in a row facing north. B is to the immediate right of A. C is at the extreme right end. D is between E and F. If A is at the extreme left end, who sits second from the left?",
      options: ["B", "D", "E", "F"],
      correctIndex: 0,
      explanation: "A is at the extreme left end, and B sits immediately to A’s right, placing B second from the left."
    },

    // --- Foundation Quantitative Aptitude (Q6–Q10 from COMPREHENSION.pdf) ---
    {
      id: "quant-comp1-06",
      subject: "quant",
      topic: "quant-mixed-foundation",
      difficulty: "Easy",
      question: "What is the Simple Interest earned on Rs. 12,000 at 8% per annum for 3 years?",
      options: ["Rs. 2,400", "Rs. 2,880", "Rs. 3,120", "Rs. 3,240"],
      correctIndex: 1,
      explanation: "SI = (12,000 × 8 × 3) / 100 = Rs. 2,880."
    },
    {
      id: "quant-comp1-07",
      subject: "quant",
      topic: "quant-mixed-foundation",
      difficulty: "Easy",
      question: "A shopkeeper buys a laptop for Rs. 40,000 and sells it for Rs. 46,000. What is his profit percentage?",
      options: ["12%", "14%", "15%", "16%"],
      correctIndex: 2,
      explanation: "Profit = Rs. 6,000. Profit % = (6,000 / 40,000) × 100 = 15%."
    },
    {
      id: "quant-comp1-08",
      subject: "quant",
      topic: "quant-mixed-foundation",
      difficulty: "Easy",
      question: "If 20% of a number is 84, what is 50% of that same number?",
      options: ["168", "196", "210", "224"],
      correctIndex: 2,
      explanation: "Number = 84 / 0.20 = 420. Therefore, 50% of 420 = 210."
    },
    {
      id: "quant-comp1-09",
      subject: "quant",
      topic: "quant-mixed-foundation",
      difficulty: "Easy",
      question: "The ratio of savings of A and B is 4 : 5. If their combined savings are Rs. 27,000, what is B’s share?",
      options: ["Rs. 12,000", "Rs. 13,500", "Rs. 15,000", "Rs. 16,000"],
      correctIndex: 2,
      explanation: "B’s share = (5 / 9) × 27,000 = Rs. 15,000."
    },
    {
      id: "quant-comp1-10",
      subject: "quant",
      topic: "quant-mixed-foundation",
      difficulty: "Easy",
      question: "A branch processes 180 applications in 6 hours. At the same rate, how many applications will it process in 10 hours?",
      options: ["250", "280", "300", "320"],
      correctIndex: 2,
      explanation: "Rate = 180 / 6 = 30 applications per hour. In 10 hours = 30 × 10 = 300 applications."
    }
    // =========================================================================
    // CSV-HYDRATED SYLLABUS BANKS:
    // - Reasoning: 700 MCQs (14 CSVs in data/reasoning/)
    // - Quantitative Aptitude: 750 MCQs (15 CSVs in data/quant/)
    // - English Language: 565 MCQs (12 CSVs in data/english/)
    // - Full Mock Test Papers: 1,100 MCQs (11 CSVs in data/mock_tests/)
    // =========================================================================
  ]
};
