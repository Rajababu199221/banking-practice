/**
 * Banking Practice — Multilayer Application Controller
 * Layer 1: Home Dashboard
 * Layer 2: Subject / Topic Selection & Mock Lobby
 * Layer 3: Interactive MCQ Quiz Engine (Practice & Timed Mock Modes)
 * Layer 4: Results & Detailed Analysis
 */
(function () {
  "use strict";

  const DATA = window.BANKING_DATA;
  const Storage = window.BankingStorage;
  const CSVLoader = window.BankingCSV;
  const OPTION_LETTERS = ["A", "B", "C", "D", "E"];

  // Hydrate Reasoning, Quantitative Aptitude, English, Whole Revision & Mock Test Papers from CSV datasets
  if (CSVLoader) {
    if (window.BANKING_REASONING_CSV_FILES) {
      CSVLoader.hydrateBundledCSVs(DATA, window.BANKING_REASONING_CSV_FILES, "reasoning");
    }
    if (window.BANKING_QUANT_CSV_FILES) {
      CSVLoader.hydrateBundledCSVs(DATA, window.BANKING_QUANT_CSV_FILES, "quant");
    }
    if (window.BANKING_ENGLISH_CSV_FILES) {
      CSVLoader.hydrateBundledCSVs(DATA, window.BANKING_ENGLISH_CSV_FILES, "english");
    }
    if (window.BANKING_WHOLE_REVISION_CSV_FILES) {
      CSVLoader.hydrateBundledCSVs(DATA, window.BANKING_WHOLE_REVISION_CSV_FILES, "whole-revision");
    }
    if (window.BANKING_MOCK_CSV_FILES) {
      CSVLoader.hydrateBundledMockPapers(DATA, window.BANKING_MOCK_CSV_FILES);
    }
  }

  // ---------------------------------------------------------------------------
  // Application State
  // ---------------------------------------------------------------------------
  const MAX_PRACTICE_MINUTES = 50;
  const MAX_WHOLE_REVISION_MINUTES = 100;

  function getMaxPracticeMinutes(subjectId) {
    return subjectId === "whole-revision" ? MAX_WHOLE_REVISION_MINUTES : MAX_PRACTICE_MINUTES;
  }

  const PERCENTAGE_2_0_SECTION = {
    id: "percentage-2-0",
    name: "Percentage 2.0",
    shortName: "Percentage 2.0",
    tagline: "60 beginner-friendly percentage MCQs with plain-English step-by-step explanations (5 options A–E)",
    accent: "#0284C7",
    topics: [
      {
        id: "p2-basic",
        name: "Basic Questions",
        difficulty: "Easy",
        sectionMatch: "Percentage 2.0 — Basic Questions",
        description: "Direct percentage calculations, conversions, and simple one-step problems"
      },
      {
        id: "p2-prelims-1",
        name: "Prelims Level 1 — Everyday Word Problems",
        difficulty: "Easy",
        sectionMatch: "Percentage 2.0 — Prelims Level 1 — Everyday Word Problems",
        description: "Single-concept word problems on exams, salary, population, price & comparisons"
      },
      {
        id: "p2-prelims-2",
        name: "Prelims Level 2 — Two-Step Word Problems",
        difficulty: "Medium",
        sectionMatch: "Percentage 2.0 — Prelims Level 2 — Two-Step Word Problems",
        description: "Two-step banking drills on pass marks, elections, successive changes & mixtures"
      },
      {
        id: "p2-mains",
        name: "Mains Concept Builder — Simplified",
        difficulty: "Medium",
        sectionMatch: "Percentage 2.0 — Mains Concept Builder — Simplified",
        description: "High-value banking concepts simplified with clear numbers and plain-English steps"
      },
      {
        id: "p2-pyq",
        name: "Exam-Pattern Practice — Easy PYQ Style",
        difficulty: "Easy",
        sectionMatch: "Percentage 2.0 — Exam-Pattern Practice — Easy PYQ Style",
        description: "Exam-style questions modeled on IBPS, SBI, RRB & RBI banking papers"
      }
    ]
  };

  const state = {
    layer: "dashboard", // 'dashboard' | 'subject' | 'mock-lobby' | 'quiz' | 'results'
    activeSubjectId: null,
    difficultyFilter: "All",
    revisionCategoryFilter: "All",
    mockFilter: "All",  // 'All' | 'Full' | 'Tough' | 'Quick'
    reviewFilter: "all", // 'all' | 'correct' | 'wrong' | 'skipped'
    practicePrefs: {
      marksMode: "instant",       // 'instant' | 'timed_out'
      timedEnabled: false,
      timeLimitMinutes: 20,       // 1..50 regular practice, 1..100 Whole Revision
      questionLimitMode: "all",   // 'all' | 'custom'
      questionLimitCount: 20      // 1..max available in selected set
    },
    quiz: null,          // active quiz session object
    lastResult: null,    // last computed results object for Layer 4
    lastLaunchConfig: null // stored to power "Retake Test"
  };

  function clampPracticeMinutes(val, maxMinutes) {
    const limit = typeof maxMinutes === "number" && maxMinutes > 0 ? maxMinutes : MAX_PRACTICE_MINUTES;
    const n = parseInt(val, 10);
    if (isNaN(n) || n < 1) return 1;
    return Math.min(limit, n);
  }

  function clampQuestionLimit(val, maxCount) {
    const limit = typeof maxCount === "number" && maxCount > 0 ? maxCount : 3000;
    const n = parseInt(val, 10);
    if (isNaN(n) || n < 1) return 1;
    return Math.min(limit, n);
  }

  function getSectionLabel(secId, fallback) {
    const subj = getSubject(secId);
    if (subj) return subj.shortName;
    if (secId === "banking") return "Banking Awareness";
    if (fallback) return fallback;
    return secId ? secId.charAt(0).toUpperCase() + secId.slice(1) : "General";
  }

  let timerInterval = null;

  // DOM References
  const rootEl = document.getElementById("app-root");
  const breadcrumbEl = document.getElementById("top-breadcrumb");
  const modalBackdropEl = document.getElementById("modal-backdrop");
  const modalDialogEl = document.getElementById("modal-dialog");

  // ---------------------------------------------------------------------------
  // Helper Utilities
  // ---------------------------------------------------------------------------
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatTime(totalSeconds) {
    const s = Math.max(0, Math.floor(totalSeconds));
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
  }

  function formatScore(num) {
    return Number.isInteger(num) ? String(num) : num.toFixed(2).replace(/\.?0+$/, "");
  }

  function formatRelativeDate(isoStr) {
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
    } catch (_e) {
      return "";
    }
  }

  function getSubject(subjectId) {
    if (subjectId === "percentage-2-0") return PERCENTAGE_2_0_SECTION;
    return DATA.subjects.find((s) => s.id === subjectId);
  }

  function getTopic(subjectId, topicId) {
    const subj = getSubject(subjectId);
    if (!subj) return null;
    return subj.topics.find((t) => t.id === topicId) || null;
  }

  function getQuestionsBySubject(subjectId) {
    if (subjectId === "percentage-2-0") {
      return DATA.questions.filter((q) => q.subject === "quant" && q.topic === "percentage-2-0");
    }
    return DATA.questions.filter((q) => q.subject === subjectId);
  }

  function getQuestionsByTopic(subjectId, topicId) {
    if (subjectId === "percentage-2-0") {
      const topic = getTopic("percentage-2-0", topicId);
      if (!topic) return [];
      return DATA.questions.filter(
        (q) => q.subject === "quant" && q.topic === "percentage-2-0" && q.sectionLabel === topic.sectionMatch
      );
    }
    return DATA.questions.filter((q) => q.subject === subjectId && q.topic === topicId);
  }

  function shuffleCopy(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function difficultyBadgeClass(diff) {
    const d = (diff || "").toLowerCase();
    if (d === "easy") return "badge-easy";
    if (d === "hard") return "badge-hard";
    return "badge-medium";
  }

  function clearQuizTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function scrollTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ---------------------------------------------------------------------------
  // Modal Helpers
  // ---------------------------------------------------------------------------
  function openModal(html) {
    modalDialogEl.innerHTML = html;
    modalBackdropEl.hidden = false;
  }

  function closeModal() {
    modalBackdropEl.hidden = true;
    modalDialogEl.innerHTML = "";
  }

  modalBackdropEl.addEventListener("click", (e) => {
    if (e.target === modalBackdropEl) closeModal();
  });

  // ---------------------------------------------------------------------------
  // Navigation & Breadcrumbs
  // ---------------------------------------------------------------------------
  function renderBreadcrumb() {
    const items = [];
    if (state.layer === "dashboard") {
      items.push(`<span class="breadcrumb-current">Home Dashboard</span>`);
    } else if (state.layer === "subject") {
      const subj = getSubject(state.activeSubjectId);
      items.push(`<button type="button" class="breadcrumb-link" data-nav="dashboard">Dashboard</button>`);
      items.push(`<span class="breadcrumb-sep">/</span>`);
      items.push(`<span class="breadcrumb-current">${escapeHtml(subj ? subj.shortName : "Subject")}</span>`);
    } else if (state.layer === "mock-lobby") {
      items.push(`<button type="button" class="breadcrumb-link" data-nav="dashboard">Dashboard</button>`);
      items.push(`<span class="breadcrumb-sep">/</span>`);
      items.push(`<span class="breadcrumb-current">Full Mock Test</span>`);
    } else if (state.layer === "quiz" && state.quiz) {
      items.push(`<button type="button" class="breadcrumb-link" data-nav="confirm-exit-dashboard">Dashboard</button>`);
      if (state.quiz.mode === "practice" && state.quiz.subjectId) {
        const subj = getSubject(state.quiz.subjectId);
        items.push(`<span class="breadcrumb-sep">/</span>`);
        items.push(`<button type="button" class="breadcrumb-link" data-nav="confirm-exit-subject">${escapeHtml(subj ? subj.shortName : "Topics")}</button>`);
      }
      items.push(`<span class="breadcrumb-sep">/</span>`);
      items.push(`<span class="breadcrumb-current">${escapeHtml(state.quiz.title)}</span>`);
    } else if (state.layer === "results" && state.lastResult) {
      items.push(`<button type="button" class="breadcrumb-link" data-nav="dashboard">Dashboard</button>`);
      items.push(`<span class="breadcrumb-sep">/</span>`);
      items.push(`<span class="breadcrumb-current">Results &amp; Analysis</span>`);
    }
    breadcrumbEl.innerHTML = items.join("");
  }

  function navigateTo(layer, opts = {}) {
    if (state.layer === "quiz" && layer !== "quiz") {
      clearQuizTimer();
    }
    state.layer = layer;
    if (opts.subjectId !== undefined) state.activeSubjectId = opts.subjectId;
    if (opts.resetFilter) {
      state.difficultyFilter = "All";
      state.revisionCategoryFilter = "All";
    }
    if (opts.resetReviewFilter) state.reviewFilter = "all";
    render();
    scrollTop();
  }

  function promptLeaveQuiz(destinationFn) {
    openModal(`
      <h2 class="modal-title" id="modal-title">Leave Active Session?</h2>
      <p class="modal-body">Your current unsaved progress in <strong>${escapeHtml(state.quiz.title)}</strong> will be discarded if you leave before submitting.</p>
      <div class="modal-actions">
        <button type="button" class="btn btn-secondary" id="modal-cancel-btn">Continue Test</button>
        <button type="button" class="btn btn-primary" id="modal-confirm-leave-btn">Leave Session</button>
      </div>
    `);
    document.getElementById("modal-cancel-btn").addEventListener("click", closeModal);
    document.getElementById("modal-confirm-leave-btn").addEventListener("click", () => {
      closeModal();
      clearQuizTimer();
      state.quiz = null;
      destinationFn();
    });
  }

  // ---------------------------------------------------------------------------
  // Quiz Session Builders
  // ---------------------------------------------------------------------------
  const lastPracticeOrderByKey = {};

  /**
   * Shuffle practice questions on every attempt & re-attempt.
   * For multi-passage sets (e.g. Reading Comprehension with multiple distinct passages),
   * shuffles the passage order AND shuffles questions within each passage so readers
   * don't jump back and forth across passages. Guarantees a different order on re-attempt.
   */
  function shufflePracticeQuestions(questions, topicKey) {
    const cloned = questions.map((q) => Object.assign({}, q));
    if (cloned.length <= 1) return cloned;

    const distinctPassages = new Set(cloned.filter((q) => q.passage).map((q) => q.passage));
    const isMultiPassage = distinctPassages.size > 1;

    function doShuffle() {
      if (!isMultiPassage) {
        return shuffleCopy(cloned);
      }
      // Group by passage (and keep non-passage questions as individual items)
      const passageBuckets = new Map();
      const standalone = [];
      cloned.forEach((q) => {
        if (q.passage) {
          if (!passageBuckets.has(q.passage)) passageBuckets.set(q.passage, []);
          passageBuckets.get(q.passage).push(q);
        } else {
          standalone.push([q]);
        }
      });
      const groups = [
        ...Array.from(passageBuckets.values()).map((bucket) => shuffleCopy(bucket)),
        ...standalone
      ];
      return shuffleCopy(groups).flat();
    }

    const prevSig = lastPracticeOrderByKey[topicKey];
    let result = doShuffle();
    for (let attempt = 0; attempt < 4; attempt++) {
      const sig = result.map((q) => q.id).join(",");
      if (sig !== prevSig) break;
      result = doShuffle();
    }
    lastPracticeOrderByKey[topicKey] = result.map((q) => q.id).join(",");
    return result;
  }

  function startPracticeQuiz(subjectId, topicId, customPrefs) {
    const subj = getSubject(subjectId);
    let questions = [];
    let title = "";
    let topicKey = "";

    if (topicId === "all") {
      questions = getQuestionsBySubject(subjectId);
      title = `${subj.shortName} — Full Practice Set`;
      topicKey = `${subjectId}:all`;
    } else if (String(topicId).startsWith("cat:")) {
      const catId = String(topicId).slice(4);
      const allowedTopicIds = new Set(
        subj.topics.filter((t) => t.category === catId).map((t) => t.id)
      );
      questions = DATA.questions.filter((q) => q.subject === subjectId && allowedTopicIds.has(q.topic));
      const catLabel = getSectionLabel(catId);
      title = `${subj.shortName} — ${catLabel} (All Topics)`;
      topicKey = `${subjectId}:cat:${catId}`;
    } else {
      const topic = getTopic(subjectId, topicId);
      questions = getQuestionsByTopic(subjectId, topicId);
      title = `${subj.shortName}: ${topic.name}`;
      topicKey = `${subjectId}:${topicId}`;
    }

    const prefs = customPrefs || state.practicePrefs;
    const marksMode = prefs.marksMode === "timed_out" ? "timed_out" : "instant";
    const timedEnabled = Boolean(prefs.timedEnabled);
    const maxMinutes = getMaxPracticeMinutes(subjectId);
    const timeLimitMinutes = clampPracticeMinutes(prefs.timeLimitMinutes, maxMinutes);
    const durationSeconds = timedEnabled ? timeLimitMinutes * 60 : null;
    const questionLimitMode = prefs.questionLimitMode === "custom" ? "custom" : "all";
    const questionLimitCount = clampQuestionLimit(prefs.questionLimitCount, questions.length || 1);

    const launchConfig = {
      mode: "practice",
      subjectId,
      topicId,
      practicePrefs: {
        marksMode,
        timedEnabled,
        timeLimitMinutes,
        questionLimitMode,
        questionLimitCount
      }
    };

    const shuffledAll = shufflePracticeQuestions(questions, topicKey);
    const finalQuestions =
      questionLimitMode === "custom"
        ? shuffledAll.slice(0, Math.min(questionLimitCount, shuffledAll.length))
        : shuffledAll;

    launchQuizSession({
      mode: "practice",
      marksMode,
      title,
      subjectId,
      topicKey,
      questions: finalQuestions,
      totalPoolSize: questions.length,
      durationSeconds,
      positiveMarks: 1,
      negativeMarks: 0,
      launchConfig
    });
  }

  function startMockTest(mockConfigId) {
    const cfg = DATA.mockConfigs.find((m) => m.id === mockConfigId) || DATA.mockConfigs[0];
    const perSec = cfg.questionsPerSection;

    // Select balanced section sets: Reasoning -> Quantitative Aptitude -> English
    const sectionOrder = ["reasoning", "quant", "english"];
    const selected = [];
    sectionOrder.forEach((secId) => {
      const pool = shuffleCopy(getQuestionsBySubject(secId));
      selected.push(...pool.slice(0, perSec));
    });

    const launchConfig = { mode: "mock", mockConfigId: cfg.id };
    launchQuizSession({
      mode: "mock",
      marksMode: "timed_out",
      title: cfg.name,
      subjectId: null,
      topicKey: `mock:${cfg.id}`,
      questions: selected,
      durationSeconds: cfg.durationMinutes * 60,
      positiveMarks: cfg.positiveMarks,
      negativeMarks: cfg.negativeMarks,
      launchConfig
    });
  }

  function startMockPaper(paperId) {
    const papers = DATA.mockPapers || [];
    const paper = papers.find((p) => p.id === paperId);
    if (!paper) return;

    const launchConfig = { mode: "mock-paper", paperId: paper.id };
    launchQuizSession({
      mode: "mock",
      marksMode: "timed_out",
      title: paper.name,
      subjectId: null,
      topicKey: `mock:${paper.id}`,
      questions: paper.questions.map((q) => Object.assign({}, q)),
      durationSeconds: (paper.durationMinutes || 60) * 60,
      positiveMarks: paper.positiveMarks || 1,
      negativeMarks: paper.negativeMarks != null ? paper.negativeMarks : 0.25,
      launchConfig
    });
  }

  /**
   * Shuffles the options (A–D or A–E) of an MCQ while keeping correctIndex,
   * positional meta-options ("All of these", "None of these", "Both A & B"),
   * and option-letter references inside explanations 100% consistent.
   */
  function shuffleQuestionOptions(question) {
    if (!question || !Array.isArray(question.options) || question.options.length < 2) {
      return Object.assign({}, question);
    }

    const oldOptions = question.options.slice();
    const count = oldOptions.length;
    const indices = [];
    for (let i = 0; i < count; i++) indices.push(i);

    const lastText = String(oldOptions[count - 1] || "").trim();
    const isMetaLast =
      /^(all|none)\s+of\s+(the\s+)?(above|these)\.?$/i.test(lastText) ||
      /^both\s*\(?[a-e]\)?\s*(?:&|and)\s*\(?[a-e]\)?\.?$/i.test(lastText) ||
      /^either\s*\(?[a-e]\)?\s*or\s*\(?[a-e]\)?\.?$/i.test(lastText);

    let newOrder;
    if (isMetaLast && count > 2) {
      newOrder = shuffleCopy(indices.slice(0, count - 1));
      newOrder.push(count - 1);
    } else {
      newOrder = shuffleCopy(indices);
    }

    const oldToNew = new Array(count);
    for (let newIdx = 0; newIdx < count; newIdx++) {
      oldToNew[newOrder[newIdx]] = newIdx;
    }

    const mapLetter = (ch) => {
      const upper = ch.toUpperCase();
      const oldIdx = OPTION_LETTERS.indexOf(upper);
      if (oldIdx === -1 || oldIdx >= count) return ch;
      const mapped = OPTION_LETTERS[oldToNew[oldIdx]];
      return ch === upper ? mapped : mapped.toLowerCase();
    };

    const newOptions = newOrder.map((oldIdx) => oldOptions[oldIdx]);
    let updatedMetaPair = null;

    if (isMetaLast) {
      const origLast = newOptions[count - 1];
      const remappedLast = origLast.replace(
        /^(Both|Either)(\s*\(?)([A-Ea-e])(\)?\s*(?:&|and|or)\s*\(?)([A-Ea-e])(\)?\.?)$/i,
        (_m, prefix, p1, l1, mid, l2, p2) => {
          const pair = [mapLetter(l1), mapLetter(l2)].sort((a, b) =>
            a.toUpperCase().localeCompare(b.toUpperCase())
          );
          return `${prefix}${p1}${pair[0]}${mid}${pair[1]}${p2}`;
        }
      );
      if (remappedLast !== origLast) {
        updatedMetaPair = { from: origLast, to: remappedLast };
        newOptions[count - 1] = remappedLast;
      }
    }

    const newCorrectIndex =
      typeof question.correctIndex === "number" &&
      question.correctIndex >= 0 &&
      question.correctIndex < count
        ? oldToNew[question.correctIndex]
        : 0;

    let explanation = question.explanation || "";
    if (explanation) {
      if (updatedMetaPair) {
        explanation = explanation.split(updatedMetaPair.from).join(updatedMetaPair.to);
      }
      // Update "Option (B)", "option (b)", "Option B", "option C" (uppercase letter when unparenthesized to avoid English article "a")
      explanation = explanation.replace(
        /\b([Oo]ptions?\s*)(\(([A-Ea-e])\)|([A-E])\b)/g,
        (_m, prefix, _full, parenLetter, plainLetter) => {
          if (parenLetter) return `${prefix}(${mapLetter(parenLetter)})`;
          return `${prefix}${mapLetter(plainLetter)}`;
        }
      );
      // Update active/passive & direct/indirect pattern: `is (A) "..."` / `yield (A) "..."`
      explanation = explanation.replace(
        /\b(is|yield|yields)\s*\(([A-E])\)(?=\s*")/g,
        (_m, verb, letter) => `${verb} (${mapLetter(letter)})`
      );
      // Update "eliminates A and D" pattern
      explanation = explanation.replace(
        /\b(eliminates\s+)([A-E])(\s+and\s+)([A-E])\b/g,
        (_m, p1, l1, p2, l2) => `${p1}${mapLetter(l1)}${p2}${mapLetter(l2)}`
      );
    }

    return Object.assign({}, question, {
      options: newOptions,
      correctIndex: newCorrectIndex,
      explanation
    });
  }

  function launchQuizSession(opts) {
    clearQuizTimer();
    const preparedQuestions = opts.questions.map((q) => shuffleQuestionOptions(q));
    const count = preparedQuestions.length;
    const isCountdown = opts.durationSeconds !== null && opts.durationSeconds > 0;
    state.lastLaunchConfig = opts.launchConfig;
    state.quiz = {
      mode: opts.mode,
      marksMode: opts.marksMode || (opts.mode === "mock" ? "timed_out" : "instant"),
      isCountdown,
      title: opts.title,
      subjectId: opts.subjectId,
      topicKey: opts.topicKey,
      questions: preparedQuestions,
      totalPoolSize: opts.totalPoolSize || count,
      answers: new Array(count).fill(null),      // selected index (0..4) or null
      marked: new Array(count).fill(false),      // marked for review boolean
      currentIndex: 0,
      palettePage: 0,                            // 100-question range page for large sets
      positiveMarks: opts.positiveMarks,
      negativeMarks: opts.negativeMarks,
      durationSeconds: opts.durationSeconds,     // null for untimed practice
      remainingSeconds: opts.durationSeconds,    // countdown for mock or timed practice
      elapsedSeconds: 0
    };

    state.layer = "quiz";
    render();
    scrollTop();

    timerInterval = setInterval(() => {
      if (!state.quiz || state.layer !== "quiz") {
        clearQuizTimer();
        return;
      }
      state.quiz.elapsedSeconds += 1;
      if (state.quiz.isCountdown) {
        state.quiz.remainingSeconds = Math.max(0, state.quiz.remainingSeconds - 1);
        updateTimerDom();
        if (state.quiz.remainingSeconds <= 0) {
          clearQuizTimer();
          finalizeQuiz(true);
        }
      } else {
        updateTimerDom();
      }
    }, 1000);
  }

  function updateTimerDom() {
    const badge = document.getElementById("quiz-timer-badge");
    const text = document.getElementById("quiz-timer-text");
    if (!badge || !text || !state.quiz) return;
    if (state.quiz.isCountdown) {
      text.textContent = formatTime(state.quiz.remainingSeconds);
      const warnThreshold = Math.min(300, Math.max(60, Math.floor(state.quiz.durationSeconds * 0.2)));
      badge.classList.toggle("is-warning", state.quiz.remainingSeconds <= warnThreshold);
    } else {
      text.textContent = formatTime(state.quiz.elapsedSeconds);
    }
  }

  // ---------------------------------------------------------------------------
  // Quiz Interactions
  // ---------------------------------------------------------------------------
  function selectOption(optionIndex) {
    const qz = state.quiz;
    if (!qz) return;
    const currentQ = qz.questions[qz.currentIndex];
    if (!currentQ || optionIndex < 0 || optionIndex >= currentQ.options.length) return;
    // In Instant Marks mode, once answered, keep locked unless user hits Clear Response
    if (qz.marksMode === "instant" && qz.answers[qz.currentIndex] !== null) return;
    qz.answers[qz.currentIndex] = optionIndex;
    renderQuizLayer();
  }

  function clearCurrentResponse() {
    const qz = state.quiz;
    if (!qz) return;
    qz.answers[qz.currentIndex] = null;
    renderQuizLayer();
  }

  function toggleMarkForReview() {
    const qz = state.quiz;
    if (!qz) return;
    qz.marked[qz.currentIndex] = !qz.marked[qz.currentIndex];
    renderQuizLayer();
  }

  function jumpToQuestion(idx) {
    const qz = state.quiz;
    if (!qz) return;
    if (idx < 0 || idx >= qz.questions.length) return;
    qz.currentIndex = idx;
    qz.palettePage = Math.floor(idx / 100);
    renderQuizLayer();
  }

  function openSubmitConfirmation() {
    const qz = state.quiz;
    if (!qz) return;
    const answered = qz.answers.filter((a) => a !== null).length;
    const unanswered = qz.questions.length - answered;
    const marked = qz.marked.filter(Boolean).length;

    openModal(`
      <h2 class="modal-title" id="modal-title">Submit ${qz.mode === "mock" ? "Mock Test" : "Practice Session"}?</h2>
      <div class="modal-body">
        <p>${unanswered > 0 ? `You still have <strong>${unanswered}</strong> unanswered question${unanswered === 1 ? "" : "s"}.` : "All questions have been answered."} Review your status below before finalizing.</p>
        <div class="modal-summary-grid">
          <div class="palette-stat">
            <div class="palette-stat-num tabular" style="color: var(--emerald-600)">${answered}</div>
            <div class="palette-stat-lbl">Answered</div>
          </div>
          <div class="palette-stat">
            <div class="palette-stat-num tabular">${unanswered}</div>
            <div class="palette-stat-lbl">Unanswered</div>
          </div>
          <div class="palette-stat">
            <div class="palette-stat-num tabular" style="color: var(--amber-600)">${marked}</div>
            <div class="palette-stat-lbl">Marked</div>
          </div>
        </div>
      </div>
      <div class="modal-actions">
        <button type="button" class="btn btn-secondary" id="modal-cancel-submit">Review Again</button>
        <button type="button" class="btn btn-emerald" id="modal-confirm-submit">Submit &amp; View Analysis</button>
      </div>
    `);

    document.getElementById("modal-cancel-submit").addEventListener("click", closeModal);
    document.getElementById("modal-confirm-submit").addEventListener("click", () => {
      closeModal();
      finalizeQuiz(false);
    });
  }

  function finalizeQuiz(autoSubmitted) {
    const qz = state.quiz;
    if (!qz) return;
    clearQuizTimer();

    let correct = 0;
    let incorrect = 0;
    let unattempted = 0;

    const breakdownMap = {};

    qz.questions.forEach((q, idx) => {
      const userAns = qz.answers[idx];
      const groupKey = qz.mode === "mock" ? q.subject : q.topic;
      const groupLabel = qz.mode === "mock"
        ? getSectionLabel(q.subject, q.sectionLabel)
        : (getTopic(q.subject, q.topic)?.name || q.topic);

      if (!breakdownMap[groupKey]) {
        breakdownMap[groupKey] = {
          key: groupKey,
          label: groupLabel,
          total: 0,
          correct: 0,
          incorrect: 0,
          unattempted: 0,
          score: 0
        };
      }
      const bucket = breakdownMap[groupKey];
      bucket.total += 1;

      if (userAns === null) {
        unattempted += 1;
        bucket.unattempted += 1;
      } else if (userAns === q.correctIndex) {
        correct += 1;
        bucket.correct += 1;
        bucket.score += qz.positiveMarks;
      } else {
        incorrect += 1;
        bucket.incorrect += 1;
        bucket.score -= qz.negativeMarks;
      }
    });

    const attempted = correct + incorrect;
    const maxScore = qz.questions.length * qz.positiveMarks;
    const totalScore = correct * qz.positiveMarks - incorrect * qz.negativeMarks;
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

    const result = {
      title: qz.title,
      mode: qz.mode,
      topicKey: qz.topicKey,
      autoSubmitted,
      marksMode: qz.marksMode,
      isCountdown: qz.isCountdown,
      total: qz.questions.length,
      attempted,
      correct,
      incorrect,
      unattempted,
      totalScore,
      maxScore,
      scoreText: `${formatScore(totalScore)} / ${formatScore(maxScore)}`,
      positiveMarks: qz.positiveMarks,
      negativeMarks: qz.negativeMarks,
      accuracy,
      timeSeconds: qz.elapsedSeconds,
      breakdown: Object.values(breakdownMap),
      items: qz.questions.map((q, idx) => ({
        index: idx,
        question: q,
        userAnswer: qz.answers[idx],
        isCorrect: qz.answers[idx] !== null && qz.answers[idx] === q.correctIndex,
        isSkipped: qz.answers[idx] === null,
        marked: qz.marked[idx]
      }))
    };

    Storage.recordResult(result);
    state.lastResult = result;
    state.quiz = null;
    state.reviewFilter = "all";
    state.layer = "results";
    render();
    scrollTop();
  }

  function retakeLastTest() {
    const cfg = state.lastLaunchConfig;
    if (!cfg) {
      navigateTo("dashboard");
      return;
    }
    if (cfg.mode === "mock-paper") {
      startMockPaper(cfg.paperId);
    } else if (cfg.mode === "mock") {
      startMockTest(cfg.mockConfigId);
    } else {
      startPracticeQuiz(cfg.subjectId, cfg.topicId, cfg.practicePrefs);
    }
  }

  // ---------------------------------------------------------------------------
  // Layer 1: Home Dashboard
  // ---------------------------------------------------------------------------
  function renderDashboard() {
    const stats = Storage.getStats();
    const mockPapers = DATA.mockPapers || [];
    const mockQuestionsTotal = mockPapers.reduce((acc, p) => acc + p.totalQuestions, 0);
    const totalQuestions = DATA.questions.length + mockQuestionsTotal;

    const icons = {
      reasoning: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48 2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48 2.83-2.83"/></svg>`,
      quant: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
      english: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>`,
      "whole-revision": `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 2 7l10 5 10-5-10-5Z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/></svg>`,
      percentage20: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>`,
      mock: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M9 2h6"/></svg>`
    };

    const subjectCardsHtml = DATA.subjects.map((subj) => {
      const qCount = getQuestionsBySubject(subj.id).length;
      const extraCls = subj.id === "whole-revision" ? " is-revision" : "";
      return `
        <button type="button" class="category-card${extraCls}" id="card-subject-${subj.id}" data-open-subject="${subj.id}">
          <div class="category-icon" aria-hidden="true">${icons[subj.id] || icons.reasoning}</div>
          <h3 class="category-title">${escapeHtml(subj.shortName)}</h3>
          <p class="category-desc">${escapeHtml(subj.tagline)}</p>
          <div class="category-footer">
            <span class="tabular">${subj.topics.length} Topics · ${qCount.toLocaleString()} MCQs</span>
            <span class="category-arrow" aria-hidden="true">Explore →</span>
          </div>
        </button>
      `;
    }).join("");

    const pct20Count = getQuestionsBySubject("percentage-2-0").length;
    const pct20CardHtml = pct20Count > 0 ? `
      <button type="button" class="category-card" id="card-percentage-2-0" data-open-subject="percentage-2-0">
        <div class="category-icon" aria-hidden="true">${icons.percentage20}</div>
        <h3 class="category-title">Percentage 2.0</h3>
        <p class="category-desc">Beginner-friendly percentage practice: Basic (15), Prelims L1/L2 (25), Simplified Mains (10) &amp; PYQ (10) with custom settings &amp; shuffling.</p>
        <div class="category-footer">
          <span class="tabular">${PERCENTAGE_2_0_SECTION.topics.length} Sections · ${pct20Count} MCQs</span>
          <span class="category-arrow" aria-hidden="true">Explore →</span>
        </div>
      </button>
    ` : "";

    const mockCardHtml = `
      <button type="button" class="category-card is-mock" id="card-full-mock" data-open-mock-lobby="true">
        <div class="category-icon" aria-hidden="true">${icons.mock}</div>
        <h3 class="category-title">Full Mock Test</h3>
        <p class="category-desc">Timed exam papers across Banking Awareness, Quant, Reasoning &amp; English with +1 / −0.25 negative marking.</p>
        <div class="category-footer">
          <span class="tabular">${mockPapers.length > 0 ? `${mockPapers.length} Full Papers · ${mockQuestionsTotal.toLocaleString()} MCQs` : `${DATA.mockConfigs[0].durationMinutes} min · ${DATA.mockConfigs[0].totalQuestions} MCQs`}</span>
          <span class="category-arrow" aria-hidden="true">Launch →</span>
        </div>
      </button>
    `;

    const historyHtml = stats.history.length > 0 ? `
      <section aria-labelledby="recent-history-heading">
        <div class="section-header">
          <div>
            <h2 class="section-title" id="recent-history-heading">Recent Test Activity</h2>
            <p class="section-subtitle">Saved automatically in your browser</p>
          </div>
        </div>
        <div class="history-card">
          <div class="history-list">
            ${stats.history.slice(0, 6).map((item) => `
              <div class="history-row">
                <div>
                  <div class="history-title">${escapeHtml(item.title)}</div>
                  <div class="history-meta">${item.mode === "mock" ? "Timed Mock" : "Practice Mode"} · ${formatRelativeDate(item.completedAt)}</div>
                </div>
                <span class="badge ${item.accuracy >= 75 ? "badge-easy" : item.accuracy >= 50 ? "badge-medium" : "badge-hard"} tabular">${item.accuracy}% acc</span>
                <span class="tabular history-hide-sm" style="font-weight:700; color: var(--navy-900);">${escapeHtml(item.scoreText)}</span>
                <span class="tabular history-hide-sm" style="color: var(--ink-500); font-size:0.82rem;">${formatTime(item.timeSeconds)}</span>
              </div>
            `).join("")}
          </div>
        </div>
      </section>
    ` : "";

    rootEl.innerHTML = `
      <div class="container layer-view">
        <!-- Hero Banner -->
        <section class="hero-banner" aria-labelledby="hero-heading">
          <div>
            <p class="hero-eyebrow">IBPS PO · SBI PO · RBI Grade B Preparation</p>
            <h1 class="hero-title" id="hero-heading">Sharpen accuracy and speed for banking exams.</h1>
            <p class="hero-desc">
              Practice topic-wise MCQs with instant step-by-step solutions or challenge yourself under real exam conditions with timed mock tests and negative marking.
            </p>
            <div class="hero-cta-row">
              <button type="button" class="btn btn-hero-primary btn-lg" id="hero-start-btn">Start Practicing</button>
              <button type="button" class="btn btn-hero-secondary btn-lg" id="hero-mock-btn">Take Full Mock Test</button>
            </div>
          </div>
          <div class="hero-panel">
            <div class="hero-panel-title">Built for Exam Readiness</div>
            <ul class="hero-checklist">
              <li><span class="hero-check-dot">✓</span><span class="tabular">${totalQuestions.toLocaleString()} curated banking-level MCQs including Whole Revision</span></li>
              <li><span class="hero-check-dot">✓</span><span>Instant explanations in Practice Mode</span></li>
              <li><span class="hero-check-dot">✓</span><span>60-minute timed mock with +1 / −0.25 scoring</span></li>
              <li><span class="hero-check-dot">✓</span><span>Sectional analytics &amp; local progress tracking</span></li>
            </ul>
          </div>
        </section>

        <!-- Compact Progress Summary Strip -->
        <section class="progress-strip" aria-label="Progress summary">
          <div class="progress-metrics">
            <div class="metric-item">
              <span class="metric-label">Questions Attempted</span>
              <span class="metric-value tabular" id="stat-attempted">${stats.totalAttempted}</span>
            </div>
            <div class="metric-divider" aria-hidden="true"></div>
            <div class="metric-item">
              <span class="metric-label">Overall Accuracy</span>
              <span class="metric-value tabular ${stats.overallAccuracy >= 70 && stats.totalAttempted > 0 ? "is-good" : ""}" id="stat-accuracy">${stats.totalAttempted > 0 ? stats.overallAccuracy + "%" : "—"}</span>
            </div>
            <div class="metric-divider" aria-hidden="true"></div>
            <div class="metric-item">
              <span class="metric-label">Tests Completed</span>
              <span class="metric-value tabular" id="stat-tests">${stats.testsCompleted}</span>
            </div>
          </div>
          <div class="progress-strip-actions">
            ${stats.testsCompleted > 0 ? `<button type="button" class="btn btn-danger-ghost btn-sm" id="reset-progress-btn">Reset Progress</button>` : `<span style="font-size:0.82rem; color: var(--ink-500);">Complete a set to track accuracy trends</span>`}
          </div>
        </section>

        <!-- Interactive Category Cards -->
        <section aria-labelledby="categories-heading">
          <div class="section-header">
            <div>
              <h2 class="section-title" id="categories-heading">Choose Your Practice Track</h2>
              <p class="section-subtitle">Select a subject for focused topic drills or enter a full-length mock simulation.</p>
            </div>
          </div>
          <div class="category-grid">
            ${subjectCardsHtml}
            ${pct20CardHtml}
            ${mockCardHtml}
          </div>
        </section>

        ${historyHtml}
      </div>
    `;

    // Bind Layer 1 events
    document.getElementById("hero-start-btn").addEventListener("click", () => {
      navigateTo("subject", { subjectId: "reasoning", resetFilter: true });
    });

    document.getElementById("hero-mock-btn").addEventListener("click", () => {
      navigateTo("mock-lobby");
    });

    rootEl.querySelectorAll("[data-open-subject]").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigateTo("subject", { subjectId: btn.dataset.openSubject, resetFilter: true });
      });
    });

    rootEl.querySelectorAll("[data-start-home-topic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [sid, tid] = btn.dataset.startHomeTopic.split(":");
        startPracticeQuiz(sid, tid);
      });
    });

    const mockCard = document.getElementById("card-full-mock");
    if (mockCard) {
      mockCard.addEventListener("click", () => navigateTo("mock-lobby"));
    }

    const resetBtn = document.getElementById("reset-progress-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        openModal(`
          <h2 class="modal-title" id="modal-title">Reset Saved Progress?</h2>
          <p class="modal-body">This will clear your attempted question count, overall accuracy, topic bests, and recent test history stored in this browser.</p>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" id="modal-cancel-reset">Cancel</button>
            <button type="button" class="btn btn-primary" id="modal-confirm-reset">Reset All Data</button>
          </div>
        `);
        document.getElementById("modal-cancel-reset").addEventListener("click", closeModal);
        document.getElementById("modal-confirm-reset").addEventListener("click", () => {
          Storage.reset();
          closeModal();
          renderDashboard();
        });
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Layer 2A: Subject / Topic Selection
  // ---------------------------------------------------------------------------
  function renderSubjectLayer() {
    const subj = getSubject(state.activeSubjectId);
    if (!subj) {
      navigateTo("dashboard");
      return;
    }

    const stats = Storage.getStats();
    const allSubjQuestions = getQuestionsBySubject(subj.id);
    const isWholeRevision = subj.id === "whole-revision";
    const isPercentage20 = subj.id === "percentage-2-0";
    const difficulties = ["All", "Easy", "Medium", "Hard"];
    const revisionCategories = [
      { id: "All", label: `All Topics (${subj.topics.length})` },
      { id: "reasoning", label: `Reasoning (${subj.topics.filter((t) => t.category === "reasoning").length})` },
      { id: "quant", label: `Quantitative Aptitude (${subj.topics.filter((t) => t.category === "quant").length})` },
      { id: "english", label: `English (${subj.topics.filter((t) => t.category === "english").length})` }
    ];
    const prefs = state.practicePrefs;
    const maxMinutes = getMaxPracticeMinutes(subj.id);
    const effectiveTimeMinutes = clampPracticeMinutes(prefs.timeLimitMinutes, maxMinutes);
    const presetMinutes = isWholeRevision ? [15, 30, 50, 75, 100] : [10, 15, 20, 30, 50];

    const maxQuestionsInSubject = Math.max(1, allSubjQuestions.length);
    const isCustomQCount = prefs.questionLimitMode === "custom";
    const effectiveQCount = clampQuestionLimit(prefs.questionLimitCount, maxQuestionsInSubject);
    const presetQCounts = isPercentage20
      ? [5, 10, 15, 20, 30]
      : isWholeRevision
        ? [15, 25, 50, 75, 100]
        : [10, 15, 20, 30, 50];

    const activeModeSummary = `${prefs.marksMode === "instant" ? "Instant Answer" : "Timed-Out Answer"} · ${prefs.timedEnabled ? effectiveTimeMinutes + " min" : "Untimed"}`;

    const filteredTopics = subj.topics.filter((t) => {
      if (isWholeRevision) {
        if (state.revisionCategoryFilter === "All") return true;
        return t.category === state.revisionCategoryFilter;
      }
      if (state.difficultyFilter === "All") return true;
      return t.difficulty === state.difficultyFilter;
    });

    // Dynamic Practice All button target (respects active Whole Revision subject filter & custom question count)
    let practiceAllTopicArg = "all";
    let practiceAllCount = allSubjQuestions.length;
    let practiceAllScope = "";
    if (isWholeRevision && state.revisionCategoryFilter !== "All") {
      practiceAllTopicArg = `cat:${state.revisionCategoryFilter}`;
      const catTopicIds = new Set(filteredTopics.map((t) => t.id));
      practiceAllCount = allSubjQuestions.filter((q) => catTopicIds.has(q.topic)).length;
      practiceAllScope = ` ${getSectionLabel(state.revisionCategoryFilter)}`;
    }
    const practiceAllActual = isCustomQCount ? Math.min(effectiveQCount, practiceAllCount) : practiceAllCount;
    const practiceAllLabel = isCustomQCount && practiceAllActual < practiceAllCount
      ? `Practice ${practiceAllActual} Shuffled${practiceAllScope} (of ${practiceAllCount.toLocaleString()})`
      : `Practice All${practiceAllScope} (${practiceAllCount.toLocaleString()} MCQs)`;

    const topicsHtml = filteredTopics.map((topic) => {
      const count = getQuestionsByTopic(subj.id, topic.id).length;
      const attemptCount = isCustomQCount ? Math.min(effectiveQCount, count) : count;
      const countLabel = isCustomQCount && attemptCount < count
        ? `<strong>${attemptCount}</strong> of ${count} Questions`
        : `<strong>${count}</strong> Questions`;
      const best = stats.topicBest[`${subj.id}:${topic.id}`];
      const catBadgeHtml = isWholeRevision && topic.category
        ? `<span class="badge badge-navy">${escapeHtml(getSectionLabel(topic.category))}</span>`
        : "";
      return `
        <article class="topic-card">
          <div>
            <div class="topic-card-top">
              <div>
                <h3 class="topic-name">${escapeHtml(topic.name)}</h3>
                <p class="topic-desc">${escapeHtml(topic.description)}</p>
              </div>
              <div style="display:flex; gap:6px; flex-wrap:wrap; justify-content:flex-end; flex-shrink:0;">
                ${catBadgeHtml}
                <span class="badge ${difficultyBadgeClass(topic.difficulty)}">${escapeHtml(topic.difficulty)}</span>
              </div>
            </div>
          </div>
          <div class="topic-card-bottom">
            <div class="topic-meta tabular">
              <span>${countLabel}</span>
              <span>${escapeHtml(activeModeSummary)}</span>
              ${best ? `<span style="color: var(--emerald-700); font-weight:600;">Best: ${best.bestAccuracy}%</span>` : ""}
            </div>
            <button type="button" class="btn btn-primary btn-sm" data-start-topic="${topic.id}">Start Set →</button>
          </div>
        </article>
      `;
    }).join("");

    const filterPillsHtml = isWholeRevision
      ? `
        <div class="filter-pills" role="group" aria-label="Filter Whole Revision topics by subject">
          ${revisionCategories.map((cat) => `
            <button type="button" class="pill-btn ${state.revisionCategoryFilter === cat.id ? "is-active" : ""}" data-rev-cat-filter="${cat.id}">
              ${escapeHtml(cat.label)}
            </button>
          `).join("")}
        </div>
      `
      : `
        <div class="filter-pills" role="group" aria-label="Filter topics by difficulty">
          ${difficulties.map((diff) => `
            <button type="button" class="pill-btn ${state.difficultyFilter === diff ? "is-active" : ""}" data-diff-filter="${diff}">
              ${diff === "All" ? `All ${isPercentage20 ? "Sections" : "Topics"} (${subj.topics.length})` : diff}
            </button>
          `).join("")}
        </div>
      `;

    rootEl.innerHTML = `
      <div class="container layer-view">
        <button type="button" class="back-btn" id="back-to-dashboard-btn">← Back to Dashboard</button>

        <div class="layer-header">
          <div>
            <h1 class="layer-title">${escapeHtml(subj.name)}</h1>
            <p class="layer-subtitle">${escapeHtml(subj.tagline)}. Customize answer mode, timer, and how many shuffled questions to attempt at a time.</p>
          </div>
          <button type="button" class="btn btn-primary" id="practice-all-subject-btn">
            ${escapeHtml(practiceAllLabel)}
          </button>
        </div>

        <!-- Practice Mode Settings (Instant vs Timed-Out Answer, Timer & Questions at a Time) -->
        <section class="practice-settings-bar" aria-label="Practice session settings">
          <div class="setting-group">
            <div class="setting-label-row">
              <span class="setting-label">Answer Mode</span>
            </div>
            <div class="segmented-control" role="group" aria-label="Answer display mode">
              <button type="button" class="seg-btn ${prefs.marksMode === "instant" ? "is-active" : ""}" data-marks-mode="instant" id="opt-marks-instant">
                Instant Answer
              </button>
              <button type="button" class="seg-btn ${prefs.marksMode === "timed_out" ? "is-active" : ""}" data-marks-mode="timed_out" id="opt-marks-timed-out">
                Timed-Out Answer
              </button>
            </div>
            <p class="setting-hint">
              ${prefs.marksMode === "instant"
                ? "Live marks &amp; step-by-step answer explanation shown immediately after each click."
                : "Exam-style: answers stay hidden and full marks + solutions are revealed on submit or time expiry."}
            </p>
          </div>

          <div class="setting-group">
            <div class="setting-label-row">
              <span class="setting-label">Practice Timer</span>
              <span class="badge badge-navy tabular">Max: ${maxMinutes} min</span>
            </div>
            <div class="segmented-control" role="group" aria-label="Practice timer mode">
              <button type="button" class="seg-btn ${!prefs.timedEnabled ? "is-active" : ""}" data-timed-toggle="false" id="opt-timer-untimed">
                Untimed
              </button>
              <button type="button" class="seg-btn ${prefs.timedEnabled ? "is-active" : ""}" data-timed-toggle="true" id="opt-timer-timed">
                Timed Countdown
              </button>
            </div>
            ${prefs.timedEnabled ? `
              <div class="timer-config-row">
                ${presetMinutes.map((m) => `
                  <button type="button" class="time-chip ${effectiveTimeMinutes === m ? "is-active" : ""}" data-time-preset="${m}">${m}m</button>
                `).join("")}
                <label class="time-input-wrap" for="practice-time-input">
                  <span>Custom:</span>
                  <input type="number" class="time-input tabular" id="practice-time-input" min="1" max="${maxMinutes}" value="${effectiveTimeMinutes}" aria-label="Practice time limit in minutes (1 to ${maxMinutes})" />
                  <span>min</span>
                </label>
              </div>
            ` : `<p class="setting-hint">Stopwatch tracks your pace with no cutoff. Switch to <strong>Timed Countdown</strong> to set a limit up to ${maxMinutes} minutes.</p>`}
          </div>

          <div class="setting-group">
            <div class="setting-label-row">
              <span class="setting-label">Questions at a Time</span>
              <span class="badge badge-easy">Auto-Shuffled</span>
            </div>
            <div class="segmented-control" role="group" aria-label="Questions per attempt mode">
              <button type="button" class="seg-btn ${!isCustomQCount ? "is-active" : ""}" data-qlimit-mode="all" id="opt-qlimit-all">
                All Questions
              </button>
              <button type="button" class="seg-btn ${isCustomQCount ? "is-active" : ""}" data-qlimit-mode="custom" id="opt-qlimit-custom">
                Custom Count
              </button>
            </div>
            ${isCustomQCount ? `
              <div class="timer-config-row">
                ${presetQCounts.map((c) => `
                  <button type="button" class="time-chip ${effectiveQCount === c ? "is-active" : ""}" data-qlimit-preset="${c}">${c}Q</button>
                `).join("")}
                <label class="time-input-wrap" for="practice-qcount-input">
                  <span>Custom:</span>
                  <input type="number" class="time-input tabular" id="practice-qcount-input" min="1" max="${maxQuestionsInSubject}" value="${effectiveQCount}" aria-label="Number of questions to attempt (1 to ${maxQuestionsInSubject})" />
                  <span>Qs</span>
                </label>
              </div>
            ` : `<p class="setting-hint">Questions &amp; options shuffle fresh every attempt. Switch to <strong>Custom Count</strong> to pick how many questions to attempt at a time.</p>`}
          </div>
        </section>

        ${filterPillsHtml}

        <div class="topic-grid">
          ${topicsHtml || `<p style="color: var(--ink-500);">No topics match the selected filter.</p>`}
        </div>
      </div>
    `;

    document.getElementById("back-to-dashboard-btn").addEventListener("click", () => navigateTo("dashboard"));
    document.getElementById("practice-all-subject-btn").addEventListener("click", () => startPracticeQuiz(subj.id, practiceAllTopicArg));

    rootEl.querySelectorAll("[data-marks-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.practicePrefs.marksMode = btn.dataset.marksMode;
        renderSubjectLayer();
      });
    });

    rootEl.querySelectorAll("[data-timed-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.practicePrefs.timedEnabled = btn.dataset.timedToggle === "true";
        renderSubjectLayer();
      });
    });

    rootEl.querySelectorAll("[data-time-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.practicePrefs.timeLimitMinutes = clampPracticeMinutes(btn.dataset.timePreset, maxMinutes);
        renderSubjectLayer();
      });
    });

    const timeInput = document.getElementById("practice-time-input");
    if (timeInput) {
      timeInput.addEventListener("change", () => {
        state.practicePrefs.timeLimitMinutes = clampPracticeMinutes(timeInput.value, maxMinutes);
        renderSubjectLayer();
      });
    }

    rootEl.querySelectorAll("[data-qlimit-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.practicePrefs.questionLimitMode = btn.dataset.qlimitMode;
        renderSubjectLayer();
      });
    });

    rootEl.querySelectorAll("[data-qlimit-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.practicePrefs.questionLimitCount = clampQuestionLimit(btn.dataset.qlimitPreset, maxQuestionsInSubject);
        renderSubjectLayer();
      });
    });

    const qCountInput = document.getElementById("practice-qcount-input");
    if (qCountInput) {
      qCountInput.addEventListener("change", () => {
        state.practicePrefs.questionLimitCount = clampQuestionLimit(qCountInput.value, maxQuestionsInSubject);
        renderSubjectLayer();
      });
    }

    rootEl.querySelectorAll("[data-diff-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.difficultyFilter = btn.dataset.diffFilter;
        renderSubjectLayer();
      });
    });

    rootEl.querySelectorAll("[data-rev-cat-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.revisionCategoryFilter = btn.dataset.revCatFilter;
        renderSubjectLayer();
      });
    });

    rootEl.querySelectorAll("[data-start-topic]").forEach((btn) => {
      btn.addEventListener("click", () => startPracticeQuiz(subj.id, btn.dataset.startTopic));
    });
  }

  // ---------------------------------------------------------------------------
  // Layer 2B: Full Mock Test Briefing Lobby (11 Full Papers + Dynamic Mocks)
  // ---------------------------------------------------------------------------
  function renderMockLobby() {
    const stats = Storage.getStats();
    const papers = DATA.mockPapers || [];
    const toughCount = papers.filter((p) => p.difficulty === "Hard").length;
    const quickCount = DATA.mockConfigs.length;

    const showFullPapers = state.mockFilter === "All" || state.mockFilter === "Full" || state.mockFilter === "Tough";
    const filteredPapers = showFullPapers
      ? papers.filter((p) => state.mockFilter !== "Tough" || p.difficulty === "Hard")
      : [];
    const showQuickMocks = state.mockFilter === "All" || state.mockFilter === "Quick";

    const paperCardsHtml = filteredPapers.map((paper) => {
      const best = stats.topicBest[`mock:${paper.id}`];
      const secSummary = paper.sections.map((s) => `${getSectionLabel(s.id, s.label)} (${s.count})`).join(" · ");
      const levelBadgeCls = paper.difficulty === "Hard" ? "badge-hard" : paper.levelTag === "Bilingual" ? "badge-easy" : "badge-navy";

      return `
        <article class="mock-card">
          <div>
            <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:10px; margin-bottom:8px;">
              <h2 style="font-size:1.12rem; font-weight:800; color:var(--navy-900); line-height:1.3;">${escapeHtml(paper.name)}</h2>
              <span class="badge ${levelBadgeCls}">${escapeHtml(paper.levelTag || paper.difficulty)}</span>
            </div>
            <p style="font-size:0.88rem; color:var(--ink-500);">${escapeHtml(paper.description)}</p>
          </div>

          <div class="mock-specs">
            <div class="mock-spec-box">
              <div class="mock-spec-label">Duration</div>
              <div class="mock-spec-val tabular">${paper.durationMinutes} min</div>
            </div>
            <div class="mock-spec-box">
              <div class="mock-spec-label">Questions</div>
              <div class="mock-spec-val tabular">${paper.totalQuestions} MCQs</div>
            </div>
            <div class="mock-spec-box">
              <div class="mock-spec-label">Marking</div>
              <div class="mock-spec-val tabular">+${paper.positiveMarks} / −${paper.negativeMarks}</div>
            </div>
          </div>

          <div class="rules-box" style="font-size:0.82rem;">
            <strong>Sections:</strong> ${escapeHtml(secSummary)}
            ${best ? `<div style="margin-top:6px; color:var(--emerald-700); font-weight:600;">Best Accuracy: ${best.bestAccuracy}% (${best.attempts} attempt${best.attempts === 1 ? "" : "s"})</div>` : ""}
          </div>

          <div style="margin-top:auto;">
            <button type="button" class="btn btn-primary" style="width:100%;" data-launch-paper="${paper.id}">
              Start Mock Test →
            </button>
          </div>
        </article>
      `;
    }).join("");

    const quickCardsHtml = showQuickMocks ? DATA.mockConfigs.map((cfg, i) => `
      <article class="mock-card">
        <div>
          <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:8px;">
            <h2 style="font-size:1.12rem; font-weight:800; color:var(--navy-900);">${escapeHtml(cfg.name)}</h2>
            <span class="badge ${i === 0 ? "badge-navy" : "badge-easy"}">Dynamic Mix</span>
          </div>
          <p style="font-size:0.88rem; color:var(--ink-500);">${escapeHtml(cfg.description)}</p>
        </div>

        <div class="mock-specs">
          <div class="mock-spec-box">
            <div class="mock-spec-label">Duration</div>
            <div class="mock-spec-val tabular">${cfg.durationMinutes} min</div>
          </div>
          <div class="mock-spec-box">
            <div class="mock-spec-label">Questions</div>
            <div class="mock-spec-val tabular">${cfg.totalQuestions} MCQs</div>
          </div>
          <div class="mock-spec-box">
            <div class="mock-spec-label">Marking</div>
            <div class="mock-spec-val tabular">+${cfg.positiveMarks} / −${cfg.negativeMarks}</div>
          </div>
        </div>

        <div class="rules-box" style="font-size:0.82rem;">
          <strong>Randomized Mix:</strong> ${cfg.questionsPerSection} Reasoning · ${cfg.questionsPerSection} Quantitative Aptitude · ${cfg.questionsPerSection} English (no hints until submission).
        </div>

        <div style="margin-top:auto;">
          <button type="button" class="btn btn-secondary" style="width:100%;" data-launch-mock="${cfg.id}">
            Start ${escapeHtml(cfg.name)} →
          </button>
        </div>
      </article>
    `).join("") : "";

    rootEl.innerHTML = `
      <div class="container layer-view">
        <button type="button" class="back-btn" id="mock-back-btn">← Back to Dashboard</button>

        <div class="layer-header">
          <div>
            <h1 class="layer-title">Full Mock Test Simulator</h1>
            <p class="layer-subtitle">Choose from ${papers.length} full-length 100-question exam papers (Standard, Tough Level PO Mains &amp; Bilingual) or randomized quick drills under strict +1 / −0.25 negative marking.</p>
          </div>
        </div>

        <div class="filter-pills" role="group" aria-label="Filter mock tests">
          <button type="button" class="pill-btn ${state.mockFilter === "All" ? "is-active" : ""}" data-mock-filter="All">All Tests (${papers.length + quickCount})</button>
          <button type="button" class="pill-btn ${state.mockFilter === "Full" ? "is-active" : ""}" data-mock-filter="Full">100-Q Full Papers (${papers.length})</button>
          <button type="button" class="pill-btn ${state.mockFilter === "Tough" ? "is-active" : ""}" data-mock-filter="Tough">Tough Level (${toughCount})</button>
          <button type="button" class="pill-btn ${state.mockFilter === "Quick" ? "is-active" : ""}" data-mock-filter="Quick">Dynamic Quick Mocks (${quickCount})</button>
        </div>

        <div class="mock-grid">
          ${paperCardsHtml}
          ${quickCardsHtml}
        </div>
      </div>
    `;

    document.getElementById("mock-back-btn").addEventListener("click", () => navigateTo("dashboard"));

    rootEl.querySelectorAll("[data-mock-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.mockFilter = btn.dataset.mockFilter;
        renderMockLobby();
      });
    });

    rootEl.querySelectorAll("[data-launch-paper]").forEach((btn) => {
      btn.addEventListener("click", () => startMockPaper(btn.dataset.launchPaper));
    });

    rootEl.querySelectorAll("[data-launch-mock]").forEach((btn) => {
      btn.addEventListener("click", () => startMockTest(btn.dataset.launchMock));
    });
  }

  // ---------------------------------------------------------------------------
  // Layer 3: Interactive MCQ Quiz Engine
  // ---------------------------------------------------------------------------
  function getPaletteStatusClass(idx) {
    const qz = state.quiz;
    const ans = qz.answers[idx];
    const isMarked = qz.marked[idx];
    const isAnswered = ans !== null;

    if (isAnswered && isMarked) return "status-answered-marked";
    if (isMarked) return "status-marked";
    if (isAnswered) {
      if (qz.marksMode === "instant" && ans !== qz.questions[idx].correctIndex) {
        return "status-wrong";
      }
      return "status-answered";
    }
    return "";
  }

  function buildPaletteMarkup(isModal) {
    const qz = state.quiz;
    const total = qz.questions.length;
    const answered = qz.answers.filter((a) => a !== null).length;
    const unanswered = total - answered;
    const marked = qz.marked.filter(Boolean).length;

    const PAGE_SIZE = 100;
    const totalPages = Math.ceil(total / PAGE_SIZE);
    const activePage = Math.max(0, Math.min(qz.palettePage || 0, totalPages - 1));
    const startIdx = total > PAGE_SIZE ? activePage * PAGE_SIZE : 0;
    const endIdx = total > PAGE_SIZE ? Math.min(total, startIdx + PAGE_SIZE) : total;

    let rangeBarHtml = "";
    if (total > PAGE_SIZE) {
      const rangeBtns = [];
      for (let p = 0; p < totalPages; p++) {
        const s = p * PAGE_SIZE + 1;
        const e = Math.min(total, (p + 1) * PAGE_SIZE);
        rangeBtns.push(`
          <button type="button" class="palette-range-btn ${p === activePage ? "is-active" : ""}" data-palette-page="${p}">
            ${s}–${e}
          </button>
        `);
      }
      rangeBarHtml = `<div class="palette-range-bar" role="group" aria-label="Question range pages">${rangeBtns.join("")}</div>`;
    }

    const buttonsHtmlParts = [];
    for (let idx = startIdx; idx < endIdx; idx++) {
      const statusCls = getPaletteStatusClass(idx);
      const currCls = idx === qz.currentIndex ? "is-current" : "";
      buttonsHtmlParts.push(`
        <button type="button" class="palette-item ${statusCls} ${currCls}" data-jump-idx="${idx}" aria-label="Go to Question ${idx + 1}">
          ${idx + 1}
        </button>
      `);
    }
    const buttonsHtml = buttonsHtmlParts.join("");

    const activeQ = qz.questions[qz.currentIndex];
    const optRangeLabel = activeQ && activeQ.options.length >= 5 ? "A–E" : "A–D";

    return `
      <div class="palette-header">
        <h2 class="palette-title">Question Palette</h2>
        <span class="badge badge-navy tabular">${answered}/${total}</span>
      </div>

      <div class="palette-counts">
        <div class="palette-stat">
          <div class="palette-stat-num tabular" style="color: var(--emerald-600);">${answered}</div>
          <div class="palette-stat-lbl">Answered</div>
        </div>
        <div class="palette-stat">
          <div class="palette-stat-num tabular">${unanswered}</div>
          <div class="palette-stat-lbl">Left</div>
        </div>
        <div class="palette-stat">
          <div class="palette-stat-num tabular" style="color: var(--amber-600);">${marked}</div>
          <div class="palette-stat-lbl">Review</div>
        </div>
      </div>

      ${rangeBarHtml}

      <div class="palette-grid">
        ${buttonsHtml}
      </div>

      <div class="palette-legend">
        <div class="legend-item"><span class="legend-dot answered"></span><span>Answered</span></div>
        <div class="legend-item"><span class="legend-dot unanswered"></span><span>Not Answered</span></div>
        <div class="legend-item"><span class="legend-dot marked"></span><span>Marked Review</span></div>
        <div class="legend-item"><span class="legend-dot current"></span><span>Current</span></div>
      </div>

      <button type="button" class="btn btn-emerald" style="width:100%;" data-trigger-submit="true">
        Submit Test
      </button>
      ${isModal ? "" : `<p class="shortcut-hint">Shortcuts: ${optRangeLabel} select · ← / → navigate · M mark</p>`}
    `;
  }

  function renderQuizLayer() {
    const qz = state.quiz;
    if (!qz) {
      navigateTo("dashboard");
      return;
    }

    const q = qz.questions[qz.currentIndex];
    const userAns = qz.answers[qz.currentIndex];
    const isMarked = qz.marked[qz.currentIndex];
    const isInstant = qz.marksMode === "instant";
    const isPracticeRevealed = isInstant && userAns !== null;
    const isUserCorrect = isPracticeRevealed && userAns === q.correctIndex;
    const topic = getTopic(q.subject, q.topic);

    // Live instant score computation (shown only in Instant Marks mode)
    let liveMarksHtml = "";
    if (isInstant) {
      let liveCorrect = 0;
      let liveAttempted = 0;
      qz.questions.forEach((item, i) => {
        if (qz.answers[i] !== null) {
          liveAttempted += 1;
          if (qz.answers[i] === item.correctIndex) liveCorrect += 1;
        }
      });
      liveMarksHtml = `<div class="live-marks-pill tabular" id="live-marks-pill" aria-label="Live score">Marks: ${liveCorrect}/${liveAttempted}</div>`;
    }

    // Build dynamic section tabs for Mock Test Mode (supports 3-section & 4-section papers)
    let sectionTabsHtml = "";
    if (qz.mode === "mock") {
      const seenSec = {};
      const sections = [];
      qz.questions.forEach((item) => {
        if (!seenSec[item.subject]) {
          seenSec[item.subject] = true;
          sections.push({ id: item.subject, label: getSectionLabel(item.subject, item.sectionLabel) });
        }
      });
      sectionTabsHtml = `
        <div class="section-tabs" role="tablist" aria-label="Mock test sections">
          ${sections.map((sec) => {
            const firstIdx = qz.questions.findIndex((item) => item.subject === sec.id);
            const secQuestions = qz.questions
              .map((item, i) => ({ item, i }))
              .filter((x) => x.item.subject === sec.id);
            const secAnswered = secQuestions.filter((x) => qz.answers[x.i] !== null).length;
            const isActive = q.subject === sec.id;
            return `
              <button type="button" class="section-tab ${isActive ? "is-active" : ""}" data-jump-idx="${firstIdx}">
                <span>${escapeHtml(sec.label)}</span>
                <span class="section-tab-count">${secAnswered}/${secQuestions.length}</span>
              </button>
            `;
          }).join("")}
        </div>
      `;
    }

    // Passage or Data Table box if present
    const passageHtml = q.passage
      ? `<div class="passage-box ${q.passage.includes("|") ? "is-table" : ""}">${escapeHtml(q.passage)}</div>`
      : "";

    // Selectable Options (A–D or A–E)
    const optionsHtml = q.options.map((optText, idx) => {
      let stateClass = "";
      let stateTag = "";
      if (isPracticeRevealed) {
        if (idx === q.correctIndex) {
          stateClass = "is-correct";
          stateTag = `<span class="option-state-tag">Correct</span>`;
        } else if (idx === userAns) {
          stateClass = "is-wrong";
          stateTag = `<span class="option-state-tag">Your Choice</span>`;
        }
      } else if (userAns === idx) {
        stateClass = "is-selected";
      }

      return `
        <button type="button" class="option-btn ${stateClass}" data-option-idx="${idx}" ${isPracticeRevealed ? "disabled" : ""}>
          <span class="option-key">${OPTION_LETTERS[idx]}</span>
          <span class="option-label">${escapeHtml(optText)}</span>
          ${stateTag}
        </button>
      `;
    }).join("");

    // Instant Practice Explanation (only shown in Instant Marks mode)
    const explanationHtml = isPracticeRevealed ? `
      <div class="explanation-box ${isUserCorrect ? "is-correct" : "is-wrong"}" role="status">
        <div class="explanation-title">
          ${isUserCorrect
            ? "✓ Correct Answer! (+1 mark)"
            : `✕ Incorrect — Correct answer is Option ${OPTION_LETTERS[q.correctIndex]}`}
        </div>
        <p class="explanation-text">${escapeHtml(q.explanation)}</p>
      </div>
    ` : "";

    const timerText = qz.isCountdown
      ? formatTime(qz.remainingSeconds)
      : formatTime(qz.elapsedSeconds);
    const warnThreshold = qz.isCountdown ? Math.min(300, Math.max(60, Math.floor(qz.durationSeconds * 0.2))) : 0;
    const timerCls = qz.isCountdown
      ? (qz.remainingSeconds <= warnThreshold ? "is-warning" : "")
      : "is-practice";

    let modeSubtitle = "Mock Test Mode · +1 / −0.25 Marking";
    if (qz.mode === "practice") {
      const marksLabel = isInstant ? "Instant Answer" : "Timed-Out Answer (Revealed on Submit / Timeout)";
      const countLabel = qz.totalPoolSize && qz.questions.length < qz.totalPoolSize
        ? `${qz.questions.length} of ${qz.totalPoolSize} Shuffled`
        : `${qz.questions.length} Shuffled`;
      const timeLabel = qz.isCountdown ? `${Math.round(qz.durationSeconds / 60)} min Countdown` : "Untimed";
      modeSubtitle = `Practice Mode · ${marksLabel} · ${countLabel} · ${timeLabel}`;
    }

    const subtopicBadgeText = (q.subject === "whole-revision" || q.topic === "percentage-2-0") && q.sectionLabel
      ? q.sectionLabel
      : (topic ? topic.name : "");

    rootEl.innerHTML = `
      <div class="container layer-view">
        <!-- Quiz Status Top Bar -->
        <div class="quiz-topbar">
          <div class="quiz-title-group">
            <h1 class="quiz-title">${escapeHtml(qz.title)}</h1>
            <div class="quiz-mode-meta">
              <span>${modeSubtitle}</span>
            </div>
          </div>
          <div class="quiz-status-right">
            ${liveMarksHtml}
            <div class="timer-badge ${timerCls}" id="quiz-timer-badge" aria-label="${qz.isCountdown ? "Time remaining" : "Elapsed time"}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
              </svg>
              <span class="tabular" id="quiz-timer-text">${timerText}</span>
            </div>
            <button type="button" class="btn btn-secondary btn-sm mobile-palette-trigger" id="open-mobile-palette-btn">
              Palette (${qz.currentIndex + 1}/${qz.questions.length})
            </button>
            <button type="button" class="btn btn-emerald btn-sm" data-trigger-submit="true">Submit Test</button>
          </div>
        </div>

        ${sectionTabsHtml}

        <!-- 2-Column Workspace -->
        <div class="quiz-layout">
          <section class="question-card" aria-label="Active question">
            <div class="question-header">
              <span class="question-counter tabular">Question ${qz.currentIndex + 1} of ${qz.questions.length}</span>
              <div class="question-tags">
                <span class="badge badge-navy">${escapeHtml(getSectionLabel(q.subject, q.sectionLabel))}</span>
                ${subtopicBadgeText ? `<span class="badge badge-navy" style="background:var(--surface-subtle); color:var(--ink-700); border-color:var(--border-subtle);">${escapeHtml(subtopicBadgeText)}</span>` : ""}
                <span class="badge ${difficultyBadgeClass(q.difficulty)}">${escapeHtml(q.difficulty)}</span>
              </div>
            </div>

            ${passageHtml}

            <div class="question-text">${escapeHtml(q.question)}</div>

            <div class="options-list" role="radiogroup" aria-label="Answer options">
              ${optionsHtml}
            </div>

            ${explanationHtml}

            <!-- Controls: Previous, Next, Mark for Review, Clear Response -->
            <div class="quiz-controls">
              <div class="quiz-controls-left">
                <button type="button" class="btn btn-amber btn-sm ${isMarked ? "is-active" : ""}" id="btn-mark-review">
                  ${isMarked ? "★ Marked for Review" : "☆ Mark for Review"}
                </button>
                <button type="button" class="btn btn-ghost btn-sm" id="btn-clear-response" ${userAns === null ? "disabled" : ""}>
                  Clear Response
                </button>
              </div>
              <div class="quiz-controls-right">
                <button type="button" class="btn btn-secondary" id="btn-prev-q" ${qz.currentIndex === 0 ? "disabled" : ""}>
                  ← Previous
                </button>
                ${qz.currentIndex < qz.questions.length - 1
                  ? `<button type="button" class="btn btn-primary" id="btn-next-q">Next →</button>`
                  : `<button type="button" class="btn btn-emerald" data-trigger-submit="true">Finish &amp; Submit</button>`
                }
              </div>
            </div>
          </section>

          <!-- Desktop Sticky Question Palette Sidebar -->
          <aside class="palette-card palette-sidebar-desktop" aria-label="Question navigation palette">
            ${buildPaletteMarkup(false)}
          </aside>
        </div>
      </div>
    `;

    // Bind Option Selection
    rootEl.querySelectorAll("[data-option-idx]").forEach((btn) => {
      btn.addEventListener("click", () => selectOption(Number(btn.dataset.optionIdx)));
    });

    // Bind Question Jump (Palette & Mock Section Tabs)
    rootEl.querySelectorAll("[data-jump-idx]").forEach((btn) => {
      btn.addEventListener("click", () => jumpToQuestion(Number(btn.dataset.jumpIdx)));
    });

    // Bind Palette Range Page Switching (for 1,000+ question sets)
    rootEl.querySelectorAll("[data-palette-page]").forEach((btn) => {
      btn.addEventListener("click", () => {
        qz.palettePage = Number(btn.dataset.palettePage);
        renderQuizLayer();
      });
    });

    // Bind Controls
    document.getElementById("btn-mark-review").addEventListener("click", toggleMarkForReview);
    document.getElementById("btn-clear-response").addEventListener("click", clearCurrentResponse);
    document.getElementById("btn-prev-q").addEventListener("click", () => jumpToQuestion(qz.currentIndex - 1));
    const nextBtn = document.getElementById("btn-next-q");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => jumpToQuestion(qz.currentIndex + 1));
    }

    rootEl.querySelectorAll("[data-trigger-submit]").forEach((btn) => {
      btn.addEventListener("click", openSubmitConfirmation);
    });

    // Mobile Palette Drawer
    const mobilePaletteBtn = document.getElementById("open-mobile-palette-btn");
    if (mobilePaletteBtn) {
      const renderMobilePaletteModal = () => {
        openModal(`
          ${buildPaletteMarkup(true)}
          <div style="margin-top:12px;">
            <button type="button" class="btn btn-secondary" style="width:100%;" id="close-palette-modal">Close Palette</button>
          </div>
        `);
        modalDialogEl.querySelectorAll("[data-palette-page]").forEach((btn) => {
          btn.addEventListener("click", () => {
            qz.palettePage = Number(btn.dataset.palettePage);
            renderMobilePaletteModal();
          });
        });
        modalDialogEl.querySelectorAll("[data-jump-idx]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const idx = Number(btn.dataset.jumpIdx);
            closeModal();
            jumpToQuestion(idx);
          });
        });
        modalDialogEl.querySelectorAll("[data-trigger-submit]").forEach((btn) => {
          btn.addEventListener("click", () => {
            closeModal();
            openSubmitConfirmation();
          });
        });
        document.getElementById("close-palette-modal").addEventListener("click", closeModal);
      };
      mobilePaletteBtn.addEventListener("click", renderMobilePaletteModal);
    }
  }

  // ---------------------------------------------------------------------------
  // Layer 4: Results & Detailed Analysis
  // ---------------------------------------------------------------------------
  function renderResultsLayer() {
    const res = state.lastResult;
    if (!res) {
      navigateTo("dashboard");
      return;
    }

    const breakdownHtml = res.breakdown.map((sec) => {
      const correctPct = sec.total > 0 ? (sec.correct / sec.total) * 100 : 0;
      const wrongPct = sec.total > 0 ? (sec.incorrect / sec.total) * 100 : 0;
      const secAttempted = sec.correct + sec.incorrect;
      const secAcc = secAttempted > 0 ? Math.round((sec.correct / secAttempted) * 100) : 0;

      return `
        <div class="breakdown-row">
          <div class="breakdown-row-head">
            <span class="breakdown-name">${escapeHtml(sec.label)}</span>
            <div class="breakdown-stats tabular">
              <span>Score: <strong style="color:var(--navy-900);">${formatScore(sec.score)} / ${sec.total}</strong></span>
              <span style="color:var(--emerald-700);">${sec.correct} Correct</span>
              <span style="color:var(--red-700);">${sec.incorrect} Wrong</span>
              <span>${sec.unattempted} Skipped</span>
              <span class="badge ${secAcc >= 75 ? "badge-easy" : secAcc >= 50 ? "badge-medium" : "badge-hard"}">${secAcc}% Acc</span>
            </div>
          </div>
          <div class="progress-track" role="img" aria-label="${escapeHtml(sec.label)}: ${sec.correct} correct, ${sec.incorrect} incorrect out of ${sec.total}">
            <div class="progress-fill-correct" style="width:${correctPct.toFixed(1)}%"></div>
            <div class="progress-fill-wrong" style="width:${wrongPct.toFixed(1)}%"></div>
          </div>
        </div>
      `;
    }).join("");

    const filteredItems = res.items.filter((item) => {
      if (state.reviewFilter === "correct") return item.isCorrect;
      if (state.reviewFilter === "wrong") return !item.isSkipped && !item.isCorrect;
      if (state.reviewFilter === "skipped") return item.isSkipped;
      return true;
    });

    const reviewCardsHtml = filteredItems.map((item) => {
      const q = item.question;
      const statusCls = item.isSkipped ? "is-skipped" : item.isCorrect ? "is-correct" : "is-wrong";
      const badgeCls = item.isSkipped ? "skipped" : item.isCorrect ? "correct" : "wrong";
      const badgeLabel = item.isSkipped
        ? "Unattempted (0)"
        : item.isCorrect
          ? `Correct (+${res.positiveMarks})`
          : `Incorrect (${res.negativeMarks > 0 ? "−" + res.negativeMarks : "0"})`;

      const userChoiceText = item.isSkipped
        ? "Not Attempted"
        : `${OPTION_LETTERS[item.userAnswer]}. ${q.options[item.userAnswer]}`;
      const correctChoiceText = `${OPTION_LETTERS[q.correctIndex]}. ${q.options[q.correctIndex]}`;

      return `
        <article class="review-card ${statusCls}">
          <div class="review-head">
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <span class="review-qnum tabular">Question ${item.index + 1}</span>
              <span class="badge badge-navy">${escapeHtml(getSectionLabel(q.subject, q.sectionLabel))}</span>
              <span class="badge ${difficultyBadgeClass(q.difficulty)}">${escapeHtml(q.difficulty)}</span>
            </div>
            <span class="review-status ${badgeCls} tabular">${badgeLabel}</span>
          </div>

          ${q.passage ? `<div class="passage-box ${q.passage.includes("|") ? "is-table" : ""}" style="margin-bottom:12px;">${escapeHtml(q.passage)}</div>` : ""}

          <div class="review-question">${escapeHtml(q.question)}</div>

          <div class="review-answers">
            <div class="review-answer-box ${item.isSkipped ? "" : item.isCorrect ? "user-correct" : "user-wrong"}">
              <span class="review-answer-label">Your Selected Option</span>
              <span>${escapeHtml(userChoiceText)}</span>
            </div>
            <div class="review-answer-box correct-key">
              <span class="review-answer-label">Correct Option</span>
              <span>${escapeHtml(correctChoiceText)}</span>
            </div>
          </div>

          <div class="review-explanation">
            <strong>Explanation:</strong> ${escapeHtml(q.explanation)}
          </div>
        </article>
      `;
    }).join("");

    rootEl.innerHTML = `
      <div class="container layer-view">
        <!-- Score Summary Hero Card -->
        <section class="results-hero" aria-labelledby="results-heading">
          <div class="results-top">
            <div>
              <span class="badge ${res.mode === "mock" ? "badge-navy" : "badge-easy"}" style="margin-bottom:8px;">
                ${res.mode === "mock"
                  ? "Mock Test Analysis"
                  : (res.marksMode === "timed_out" ? "Practice · Timed-Out Marks" : "Practice · Instant Marks")}${res.autoSubmitted ? " · Time Expired" : ""}
              </span>
              <h1 class="layer-title" id="results-heading">${escapeHtml(res.title)}</h1>
              <p class="layer-subtitle">
                ${res.mode === "mock"
                  ? `Scored using standard banking marking (+${res.positiveMarks} correct, −${res.negativeMarks} wrong, 0 unattempted).`
                  : "Review your accuracy, timing, and step-by-step explanations below."}
              </p>
            </div>
            <div class="results-actions">
              <button type="button" class="btn btn-primary" id="btn-retake-test">Retake Test</button>
              <button type="button" class="btn btn-secondary" id="btn-results-dashboard">Back to Dashboard</button>
            </div>
          </div>

          <div class="kpi-grid">
            <div class="kpi-card kpi-primary">
              <div class="kpi-label">Total Score</div>
              <div class="kpi-value tabular">${escapeHtml(res.scoreText)}</div>
              <div class="kpi-sub">${res.mode === "mock" ? `+1 / −0.25 scheme` : `${res.total} questions total`}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Accuracy</div>
              <div class="kpi-value tabular ${res.accuracy >= 70 ? "is-emerald" : ""}">${res.accuracy}%</div>
              <div class="kpi-sub tabular">${res.attempted} of ${res.total} attempted</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Correct</div>
              <div class="kpi-value tabular is-emerald">${res.correct}</div>
              <div class="kpi-sub tabular">+${formatScore(res.correct * res.positiveMarks)} marks</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Incorrect</div>
              <div class="kpi-value tabular is-red">${res.incorrect}</div>
              <div class="kpi-sub tabular">${res.negativeMarks > 0 ? "−" + formatScore(res.incorrect * res.negativeMarks) + " penalty" : "No negative marks"}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Unattempted / Time</div>
              <div class="kpi-value tabular">${res.unattempted}</div>
              <div class="kpi-sub tabular">Time taken: ${formatTime(res.timeSeconds)}</div>
            </div>
          </div>
        </section>

        <!-- Section / Topic Breakdown -->
        <section class="breakdown-card" aria-labelledby="breakdown-heading">
          <h2 class="section-title" id="breakdown-heading">${res.mode === "mock" ? "Section-Wise Performance Breakdown" : "Topic Performance Breakdown"}</h2>
          <p class="section-subtitle">Green indicates correct answers; red indicates incorrect answers; gray indicates unattempted.</p>
          <div class="breakdown-grid">
            ${breakdownHtml}
          </div>
        </section>

        <!-- Detailed Answer Review -->
        <section aria-labelledby="review-heading">
          <div class="section-header">
            <div>
              <h2 class="section-title" id="review-heading">Full Answer Review</h2>
              <p class="section-subtitle">Compare your responses against the official solutions.</p>
            </div>
          </div>

          <div class="filter-pills" role="group" aria-label="Filter answer review">
            <button type="button" class="pill-btn ${state.reviewFilter === "all" ? "is-active" : ""}" data-review-filter="all">All (${res.total})</button>
            <button type="button" class="pill-btn ${state.reviewFilter === "correct" ? "is-active" : ""}" data-review-filter="correct">Correct (${res.correct})</button>
            <button type="button" class="pill-btn ${state.reviewFilter === "wrong" ? "is-active" : ""}" data-review-filter="wrong">Incorrect (${res.incorrect})</button>
            <button type="button" class="pill-btn ${state.reviewFilter === "skipped" ? "is-active" : ""}" data-review-filter="skipped">Unattempted (${res.unattempted})</button>
          </div>

          <div class="review-list">
            ${reviewCardsHtml || `<div class="review-card"><p style="color:var(--ink-500);">No questions in this filter category.</p></div>`}
          </div>
        </section>
      </div>
    `;

    document.getElementById("btn-retake-test").addEventListener("click", retakeLastTest);
    document.getElementById("btn-results-dashboard").addEventListener("click", () => navigateTo("dashboard"));

    rootEl.querySelectorAll("[data-review-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.reviewFilter = btn.dataset.reviewFilter;
        renderResultsLayer();
      });
    });
  }

  // ---------------------------------------------------------------------------
  // Master Render & Global Event Binding
  // ---------------------------------------------------------------------------
  function render() {
    renderBreadcrumb();
    if (state.layer === "dashboard") {
      renderDashboard();
    } else if (state.layer === "subject") {
      renderSubjectLayer();
    } else if (state.layer === "mock-lobby") {
      renderMockLobby();
    } else if (state.layer === "quiz") {
      renderQuizLayer();
    } else if (state.layer === "results") {
      renderResultsLayer();
    }
  }

  // Global Topbar Actions
  document.getElementById("brand-home-btn").addEventListener("click", () => {
    if (state.layer === "quiz") {
      promptLeaveQuiz(() => navigateTo("dashboard"));
    } else {
      navigateTo("dashboard");
    }
  });

  document.getElementById("nav-dashboard-btn").addEventListener("click", () => {
    if (state.layer === "quiz") {
      promptLeaveQuiz(() => navigateTo("dashboard"));
    } else {
      navigateTo("dashboard");
    }
  });

  document.getElementById("nav-mock-btn").addEventListener("click", () => {
    if (state.layer === "quiz") {
      promptLeaveQuiz(() => navigateTo("mock-lobby"));
    } else {
      navigateTo("mock-lobby");
    }
  });

  breadcrumbEl.addEventListener("click", (e) => {
    const target = e.target.closest("[data-nav]");
    if (!target) return;
    const nav = target.dataset.nav;
    if (nav === "dashboard") {
      navigateTo("dashboard");
    } else if (nav === "confirm-exit-dashboard") {
      promptLeaveQuiz(() => navigateTo("dashboard"));
    } else if (nav === "confirm-exit-subject" && state.quiz && state.quiz.subjectId) {
      const sid = state.quiz.subjectId;
      promptLeaveQuiz(() => navigateTo("subject", { subjectId: sid }));
    }
  });

  // Keyboard shortcuts during active quiz (when modal is closed)
  document.addEventListener("keydown", (e) => {
    if (state.layer !== "quiz" || !state.quiz || !modalBackdropEl.hidden) return;
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;

    const key = e.key.toLowerCase();
    if (key === "a" || key === "1") selectOption(0);
    else if (key === "b" || key === "2") selectOption(1);
    else if (key === "c" || key === "3") selectOption(2);
    else if (key === "d" || key === "4") selectOption(3);
    else if (key === "e" || key === "5") selectOption(4);
    else if (e.key === "ArrowRight") jumpToQuestion(state.quiz.currentIndex + 1);
    else if (e.key === "ArrowLeft") jumpToQuestion(state.quiz.currentIndex - 1);
    else if (key === "m") toggleMarkForReview();
  });

  // Boot Application
  render();
})();
