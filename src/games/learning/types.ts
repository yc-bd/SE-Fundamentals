export type TrackId = "network" | "architecture";

export const difficultyLabels = { easy: "쉬움", normal: "보통" } as const;
export type Difficulty = keyof typeof difficultyLabels;

type Prompt = {
  id: string;
  prompt: string;
  explanation: string;
  difficulty: Difficulty;
};

export type Question =
  | (Prompt & { type: "scenario"; options: readonly string[]; correct: number })
  | (Prompt & { type: "true-false"; correct: boolean })
  | (Prompt & { type: "order"; steps: readonly string[] })
  | (Prompt & { type: "match"; pairs: readonly (readonly [string, string])[] });

export type Answer = number | boolean | readonly number[] | readonly (number | null)[];

export type Stage = {
  id: string;
  title: string;
  summary: string;
  difficulty: Difficulty;
  lesson: {
    concepts: readonly (readonly [name: string, description: string])[];
    example: { title: string; description: string; steps?: readonly string[] };
  };
  questions: readonly Question[];
};

export type Track = {
  id: TrackId;
  title: string;
  description: string;
  sections: readonly {
    title: string;
    kind?: "boss";
    stages: readonly Stage[];
  }[];
};
