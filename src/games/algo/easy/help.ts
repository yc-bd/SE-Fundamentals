import type { Word } from "../fn/words";
import { wordsOf } from "../fn/words";
import type { Step } from "../quiz";
import { termsIn } from "./terms";

/** Everything written on the screen of a step, without its answer. */
function parts(step: Step): { text: string; code: string } {
  switch (step.kind) {
    case "info":
      return { text: [step.title, ...step.body, ...(step.hand ?? [])].join("\n"), code: step.code ?? "" };
    case "choice":
      return { text: [step.prompt, ...step.choices].join("\n"), code: step.code ?? "" };
    case "order":
      return { text: step.prompt, code: [...step.context, ...step.lines].join("\n") };
    case "match":
      return { text: [step.prompt, ...step.pairs.flat()].join("\n"), code: step.pairs.flat().join("\n") };
    default:
      return { text: step.prompt, code: step.code };
  }
}

/** Words of a step a beginner may not know, terms first. */
export function helpWords(step: Step): Word[] {
  const { text, code } = parts(step);
  return [...termsIn(text), ...wordsOf(code)];
}
