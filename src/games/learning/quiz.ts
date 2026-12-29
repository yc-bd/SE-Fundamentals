import type { Answer, Difficulty, Question } from "./types";

export function scenario(
  id: string, prompt: string, options: readonly string[], correct: number, explanation: string,
  difficulty: Difficulty = "normal",
): Question {
  return { id, type: "scenario", prompt, options, correct, explanation, difficulty };
}

export function ox(id: string, prompt: string, correct: boolean, explanation: string, difficulty: Difficulty = "easy"): Question {
  return { id, type: "true-false", prompt, correct, explanation, difficulty };
}

export function order(
  id: string, prompt: string, steps: readonly string[], explanation: string, difficulty: Difficulty = "normal",
): Question {
  return { id, type: "order", prompt, steps, explanation, difficulty };
}

export function match(
  id: string, prompt: string, pairs: readonly (readonly [string, string])[], explanation: string,
  difficulty: Difficulty = "easy",
): Question {
  return { id, type: "match", prompt, pairs, explanation, difficulty };
}

export function isCorrect(question: Question, answer: Answer): boolean {
  switch (question.type) {
    case "scenario":
    case "true-false":
      return answer === question.correct;
    case "order":
    case "match": {
      const size = question.type === "order" ? question.steps.length : question.pairs.length;
      return Array.isArray(answer) && answer.length === size && answer.every((value, index) => value === index);
    }
  }
}
