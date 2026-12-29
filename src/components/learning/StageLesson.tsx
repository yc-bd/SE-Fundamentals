import type { Stage } from "@/games/learning/types";

export default function StageLesson({ lesson }: { lesson: Stage["lesson"] }) {
  return (
    <div className="space-y-4">
      <dl className="grid gap-2.5">
        {lesson.concepts.map(([name, description]) => (
          <div key={name} className="rounded-xl border border-stone-800 bg-stone-950/45 px-4 py-3">
            <dt className="font-semibold leading-snug text-stone-100">{name}</dt>
            <dd className="mt-1 text-sm leading-relaxed text-stone-300">{description}</dd>
          </div>
        ))}
      </dl>

      <div className="rounded-xl border border-amber-900/60 bg-amber-950/25 px-4 py-3">
        <h3 className="font-semibold text-amber-200">예시 · {lesson.example.title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-stone-200">{lesson.example.description}</p>
        {lesson.example.steps && (
          <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-stone-200 marker:font-semibold marker:text-amber-300">
            {lesson.example.steps.map((step) => <li key={step} className="pl-1">{step}</li>)}
          </ol>
        )}
      </div>
    </div>
  );
}
