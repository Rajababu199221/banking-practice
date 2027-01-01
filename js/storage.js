/**
 * Banking Practice — Persistent Storage Module (localStorage with safe fallback)
 */
window.BankingStorage = (function () {
  const STORAGE_KEY = "banking_practice_state_v1";

  const DEFAULT_STATE = {
    totalAttempted: 0,
    totalCorrect: 0,
    testsCompleted: 0,
    topicBest: {}, // key: `${subject}:${topic}` -> { bestAccuracy, attempts }
    history: []    // most recent 15 completed tests
  };

  let memoryFallback = JSON.parse(JSON.stringify(DEFAULT_STATE));

  function load() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        totalAttempted: Number(parsed.totalAttempted) || 0,
        totalCorrect: Number(parsed.totalCorrect) || 0,
        testsCompleted: Number(parsed.testsCompleted) || 0,
        topicBest: parsed.topicBest && typeof parsed.topicBest === "object" ? parsed.topicBest : {},
        history: Array.isArray(parsed.history) ? parsed.history : []
      };
    } catch (_err) {
      return clone(memoryFallback);
    }
  }

  function save(state) {
    memoryFallback = clone(state);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Safe no-op if storage is unavailable
    }
  }

  function recordResult(summary) {
    const state = load();
    state.totalAttempted += summary.attempted;
    state.totalCorrect += summary.correct;
    state.testsCompleted += 1;

    if (summary.topicKey) {
      const prev = state.topicBest[summary.topicKey] || { bestAccuracy: 0, attempts: 0 };
      state.topicBest[summary.topicKey] = {
        bestAccuracy: Math.max(prev.bestAccuracy, summary.accuracy),
        attempts: prev.attempts + 1
      };
    }

    state.history.unshift({
      id: "att-" + Date.now(),
      title: summary.title,
      mode: summary.mode,
      scoreText: summary.scoreText,
      accuracy: summary.accuracy,
      correct: summary.correct,
      incorrect: summary.incorrect,
      unattempted: summary.unattempted,
      total: summary.total,
      timeSeconds: summary.timeSeconds,
      completedAt: new Date().toISOString()
    });

    if (state.history.length > 15) {
      state.history = state.history.slice(0, 15);
    }

    save(state);
    return state;
  }

  function reset() {
    const fresh = clone(DEFAULT_STATE);
    save(fresh);
    return fresh;
  }

  function getStats() {
    const state = load();
    const overallAccuracy = state.totalAttempted > 0
      ? Math.round((state.totalCorrect / state.totalAttempted) * 100)
      : 0;
    return {
      totalAttempted: state.totalAttempted,
      totalCorrect: state.totalCorrect,
      overallAccuracy,
      testsCompleted: state.testsCompleted,
      topicBest: state.topicBest,
      history: state.history
    };
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  return { getStats, recordResult, reset };
})();
