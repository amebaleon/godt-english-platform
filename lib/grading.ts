export type AnswerMap = Record<string, number>;

export type StudentAnswer = {
  questionId: string;
  selectedIndex: number | null;
};

export function gradeSubmission(correct: AnswerMap, answers: StudentAnswer[]) {
  const graded = answers.map((answer) => {
    const expected = correct[answer.questionId];
    return {
      ...answer,
      expected,
      isCorrect: answer.selectedIndex !== null && answer.selectedIndex === expected
    };
  });

  const total = graded.length;
  const correctCount = graded.filter((answer) => answer.isCorrect).length;
  const score = total === 0 ? 0 : Math.round((correctCount / total) * 100);

  return {
    total,
    correctCount,
    wrongCount: total - correctCount,
    score,
    graded
  };
}

export function normalizeSpeech(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function compareShadowing(target: string, recognized: string) {
  const targetWords = normalizeSpeech(target).split(" ").filter(Boolean);
  const recognizedWords = new Set(normalizeSpeech(recognized).split(" ").filter(Boolean));
  const importantWords = targetWords.filter((word) => !["a", "an", "the", "to", "of", "is", "am", "are"].includes(word));
  const matches = importantWords.filter((word) => recognizedWords.has(word)).length;
  const score = importantWords.length === 0 ? 0 : Math.round((matches / importantWords.length) * 100);

  return {
    score,
    passed: score >= 72 && recognizedWords.size >= Math.ceil(targetWords.length * 0.55),
    missingWords: importantWords.filter((word) => !recognizedWords.has(word)).slice(0, 4)
  };
}
