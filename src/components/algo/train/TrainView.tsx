"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { getTopic, getTrainProblem, topicHref, type Topic } from "@/games/algo/data/curriculum";
import { getAlgoProgress, getServerAlgoProgress, restartTrain, subscribeAlgo, type AlgoProgress } from "@/lib/algoStorage";
import FavoriteButton from "@/components/favorites/FavoriteButton";
import { PathHeader } from "@/components/path/PathUI";
import { bootRunner } from "../pyRunner";
import { Columns, TopicList, type Pane } from "./Columns";
import LessonCards from "./LessonCards";
import TopicVizPanel from "./TopicVizPanel";
import Workspace, { firstStep } from "./Workspace";

/**
 * One topic with its problems: 개념 → 의사코드 → 풀기 → 정리. Reading is in the
 * middle, writing on the right, the list on the left (tabs on a phone).
 * /algo/topic/<id> starts at the lesson, /algo/train/<id> at the problem.
 */
export default function TrainView({ topicId, problemId }: { topicId: string; problemId?: string }) {
  const topic = getTopic(topicId)!;
  const problem = problemId ? getTrainProblem(problemId) : topic.problems[0];
  const progress = useSyncExternalStore(subscribeAlgo, getAlgoProgress, getServerAlgoProgress);
  // Counts "처음부터 다시 풀기": a new key gives an empty workspace.
  const [attempt, setAttempt] = useState(0);
  const hasProblem = !!problem;

  useEffect(() => {
    if (hasProblem) bootRunner().catch(() => {});
  }, [hasProblem]);

  return (
    <main className="mx-auto flex w-full max-w-[110rem] flex-1 flex-col">
      <PathHeader title="알고리즘-수련" back="/dsa" backLabel="로드맵으로">
        <a href="/dsa/cheatsheet" target="_blank" rel="noopener" className="hidden text-sm whitespace-nowrap text-stone-400 hover:text-amber-300 sm:block">
          Cheatsheet ↗
        </a>
      </PathHeader>
      {!progress ? (
        <h1 className="px-4 py-4 text-xl font-bold text-stone-100 sm:px-6">{problemId ? problem!.title : topic.ko}</h1>
      ) : problem ? (
        <Workspace
          key={`${problem.id}:${attempt}`}
          topic={topic}
          problem={problem}
          progress={progress}
          first={attempt ? "plan" : problemId ? firstStep(progress, problem.id) : "learn"}
          onRestart={() => {
            restartTrain(problem.id);
            setAttempt(attempt + 1);
          }}
        />
      ) : (
        <PlainTopic topic={topic} progress={progress} />
      )}
    </main>
  );
}

/** A topic without core problems yet: lesson side and picture only. */
function PlainTopic({ topic, progress }: { topic: Topic; progress: AlgoProgress }) {
  const [pane, setPane] = useState<Pane>("read");
  return (
    <Columns
      pane={pane}
      onPane={setPane}
      writeLabel="시각화"
      title={
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="text-xl font-bold text-stone-100">
            {topic.order ? <span className="mr-2 text-amber-500 tabular-nums">{topic.order}</span> : null}
            {topic.ko}
          </h1>
          <FavoriteButton fav={{ href: topicHref(topic.id), title: topic.ko, track: "algo", label: "수련 개념" }} />
        </div>
      }
      list={<TopicList topic={topic} progress={progress} />}
      read={<LessonCards topic={topic} solvedMore={progress.mockSolved} solvedLessons={progress.lessons} />}
      write={<TopicVizPanel topic={topic} />}
    />
  );
}
