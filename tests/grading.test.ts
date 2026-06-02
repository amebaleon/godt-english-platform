import { describe, expect, it } from "vitest";
import { compareShadowing, gradeSubmission } from "@/lib/grading";

describe("gradeSubmission", () => {
  it("scores selected answers and marks wrong answers", () => {
    const result = gradeSubmission(
      { q1: 3, q2: 1 },
      [
        { questionId: "q1", selectedIndex: 3 },
        { questionId: "q2", selectedIndex: 5 }
      ]
    );

    expect(result.score).toBe(50);
    expect(result.correctCount).toBe(1);
    expect(result.wrongCount).toBe(1);
    expect(result.graded[1].isCorrect).toBe(false);
  });
});

describe("compareShadowing", () => {
  it("passes when important words are recognized", () => {
    const result = compareShadowing("I need to submit my science project before five today.", "need submit science project before five today");
    expect(result.passed).toBe(true);
    expect(result.score).toBeGreaterThanOrEqual(72);
  });

  it("fails short unrelated speech", () => {
    const result = compareShadowing("The outdoor concert has been canceled because of heavy rain.", "concert");
    expect(result.passed).toBe(false);
  });
});
