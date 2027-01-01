/**
 * Banking Practice — RFC-4180 CSV Parser & Multi-Subject Topic Loader
 * Parses standard banking MCQ CSV files with columns:
 * Q_No, Topic_ID, Section, Difficulty, [Passage], Question, Option_A, Option_B, Option_C, Option_D, Correct_Answer, Explanation
 */
window.BankingCSV = (function () {
  "use strict";

  // Unified CSV file lookup across all subjects (filename -> { subjectId, topicId, difficulty, csv })
  const registry = {};

  function parseCSVText(csvText) {
    const rows = [];
    let currentRow = [];
    let currentField = "";
    let inQuotes = false;

    const text = String(csvText || "").replace(/^\uFEFF/, "");
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const next = text[i + 1];

      if (inQuotes) {
        if (ch === '"' && next === '"') {
          currentField += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          currentField += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ",") {
          currentRow.push(currentField);
          currentField = "";
        } else if (ch === "\r" && next === "\n") {
          currentRow.push(currentField);
          rows.push(currentRow);
          currentRow = [];
          currentField = "";
          i++;
        } else if (ch === "\n" || ch === "\r") {
          currentRow.push(currentField);
          rows.push(currentRow);
          currentRow = [];
          currentField = "";
        } else {
          currentField += ch;
        }
      }
    }
    if (currentField.length > 0 || currentRow.length > 0) {
      currentRow.push(currentField);
      rows.push(currentRow);
    }

    if (rows.length < 2) return [];

    const headers = rows[0].map((h) => h.trim());
    const objects = [];
    for (let r = 1; r < rows.length; r++) {
      const cols = rows[r];
      if (cols.every((c) => !c || !c.trim())) continue;
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h] = (cols[idx] || "").trim();
      });
      objects.push(obj);
    }
    return objects;
  }

  function parseAnswerIndex(raw) {
    const cleaned = String(raw || "").trim().toLowerCase().replace(/[().\s]/g, "");
    const map = { a: 0, b: 1, c: 2, d: 3, e: 4 };
    return Object.prototype.hasOwnProperty.call(map, cleaned) ? map[cleaned] : 0;
  }

  function rowsToQuestions(rows, defaults) {
    const subjectId = defaults.subjectId || "english";
    const fallbackTopicId = defaults.topicId || "custom-csv";
    const fallbackDifficulty = defaults.difficulty || "Medium";

    return rows
      .filter((r) => r.Question && r.Option_A && r.Option_B && r.Option_C && r.Option_D)
      .map((r, idx) => {
        const topicId = r.Topic_ID || fallbackTopicId;
        const qNo = r.Q_No || String(idx + 1);
        const options = [r.Option_A, r.Option_B, r.Option_C, r.Option_D];
        if (r.Option_E) options.push(r.Option_E);
        const rawCorrect = parseAnswerIndex(r.Correct_Answer);
        const correctIndex = rawCorrect < options.length ? rawCorrect : 0;
        const letter = ["A", "B", "C", "D", "E"][correctIndex];
        const explanation =
          r.Explanation ||
          `Correct answer is Option (${letter}): ${options[correctIndex]}.`;

        const item = {
          id: `${subjectId}-${topicId}-${qNo}-${idx}`,
          subject: subjectId,
          topic: topicId,
          difficulty: r.Difficulty || fallbackDifficulty,
          question: r.Question,
          options,
          correctIndex,
          explanation,
          sourceCsv: defaults.csvFile || null
        };
        if (r.Section) {
          item.sectionLabel = r.Section;
        }
        if (r.Passage) {
          item.passage = r.Passage;
        }
        return item;
      });
  }

  function hydrateBundledCSVs(bankingData, csvBundle, subjectId) {
    if (!bankingData || !csvBundle) return 0;
    let addedCount = 0;

    Object.keys(csvBundle).forEach((csvFile) => {
      const entry = csvBundle[csvFile];
      registry[csvFile] = {
        subjectId,
        topicId: entry.topicId,
        difficulty: entry.difficulty,
        csv: entry.csv
      };
      const rows = parseCSVText(entry.csv);
      const questions = rowsToQuestions(rows, {
        subjectId,
        topicId: entry.topicId,
        difficulty: entry.difficulty,
        csvFile
      });
      bankingData.questions.push(...questions);
      addedCount += questions.length;
    });

    return addedCount;
  }

  function rowsToMockQuestions(rows, defaults) {
    const paperId = defaults.paperId || "custom-mock";
    const fallbackDifficulty = defaults.difficulty || "Medium";

    return rows
      .filter((r) => r.Question && r.Option_A && r.Option_B && r.Option_C && r.Option_D)
      .map((r, idx) => {
        const qNo = r.Q_No || String(idx + 1);
        const secId = (r.Section_ID || "").toLowerCase() || inferSectionId(r.Section);
        const secLabel = r.Section || secId;
        const options = [r.Option_A, r.Option_B, r.Option_C, r.Option_D];
        if (r.Option_E) options.push(r.Option_E);
        const rawCorrect = parseAnswerIndex(r.Correct_Answer);
        const correctIndex = rawCorrect < options.length ? rawCorrect : 0;
        const letter = ["A", "B", "C", "D", "E"][correctIndex];
        const explanation =
          r.Explanation ||
          `Correct answer is Option (${letter}): ${options[correctIndex]}.`;

        const item = {
          id: `${paperId}-q${qNo}-${idx}`,
          subject: secId,
          sectionLabel: secLabel,
          topic: secId,
          difficulty: r.Difficulty || fallbackDifficulty,
          question: r.Question,
          options,
          correctIndex,
          explanation,
          sourceCsv: defaults.csvFile || null
        };
        if (r.Passage) item.passage = r.Passage;
        return item;
      });
  }

  function inferSectionId(sectionName) {
    const s = String(sectionName || "").toLowerCase();
    if (s.includes("bank") || s.includes("aware") || s.includes("risk") || s.includes("capital")) return "banking";
    if (s.includes("quant") || s.includes("math") || s.includes("aptitude")) return "quant";
    if (s.includes("reason") || s.includes("logic")) return "reasoning";
    if (s.includes("english") || s.includes("vocab") || s.includes("computer")) return "english";
    return "general";
  }

  function hydrateBundledMockPapers(bankingData, mockCsvBundle) {
    if (!bankingData || !mockCsvBundle) return 0;
    if (!Array.isArray(bankingData.mockPapers)) bankingData.mockPapers = [];
    let totalAdded = 0;

    Object.keys(mockCsvBundle).forEach((csvFile) => {
      const entry = mockCsvBundle[csvFile];
      registry[csvFile] = {
        subjectId: "mock",
        topicId: entry.paperId,
        difficulty: entry.difficulty,
        csv: entry.csv
      };
      const rows = parseCSVText(entry.csv);
      const questions = rowsToMockQuestions(rows, {
        paperId: entry.paperId,
        difficulty: entry.difficulty,
        csvFile
      });
      // Summarize ordered sections
      const sectionCounts = [];
      const seen = {};
      questions.forEach((q) => {
        if (!seen[q.subject]) {
          seen[q.subject] = { id: q.subject, label: q.sectionLabel || q.subject, count: 0 };
          sectionCounts.push(seen[q.subject]);
        }
        seen[q.subject].count += 1;
      });

      bankingData.mockPapers.push({
        id: entry.paperId,
        name: entry.title,
        difficulty: entry.difficulty || "Medium",
        levelTag: entry.levelTag || "Standard",
        durationMinutes: entry.durationMinutes || 60,
        totalQuestions: questions.length,
        positiveMarks: 1,
        negativeMarks: 0.25,
        csvFile,
        description: entry.description || "",
        sections: sectionCounts,
        questions
      });
      totalAdded += questions.length;
    });

    return totalAdded;
  }

  function registerCSV(filename, entry) {
    registry[filename] = entry;
  }

  function getCSVEntry(filename) {
    return filename ? registry[filename] || null : null;
  }

  function downloadCSV(filename, csvText) {
    const blob = new Blob([csvText], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return {
    parseCSVText,
    rowsToQuestions,
    rowsToMockQuestions,
    hydrateBundledCSVs,
    hydrateBundledMockPapers,
    hydrateBundledEnglishCSVs: (data, bundle) => hydrateBundledCSVs(data, bundle, "english"),
    registerCSV,
    getCSVEntry,
    downloadCSV
  };
})();
