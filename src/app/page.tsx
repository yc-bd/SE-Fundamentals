import Link from "next/link";
import { SyncTrigger } from "@/components/SyncModal";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center gap-10 px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold tracking-widest text-amber-500 uppercase">Software Engineering</p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-stone-800 bg-stone-900/70 px-3 py-1 text-xs text-stone-400">
              💾 로그인 없이 브라우저에 자동 저장
            </span>
            <SyncTrigger />
          </div>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-stone-100 sm:text-4xl">SE Fundamentals</h1>
        <p className="max-w-2xl text-stone-400">
          SW마에스트로 1·2차 코딩테스트(Python DSA + SQL) 대비부터 탄탄한 기초를 다지는 수련장입니다. 모든 코드와 쿼리는 브라우저 안에서 바로 실행·채점돼요.
        </p>
      </header>

      <section aria-label="학습 트랙" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link
          href="/dsa"
          className="group flex flex-col justify-between rounded-2xl border border-amber-700/60 bg-gradient-to-br from-amber-950/50 to-stone-900 p-6 transition-colors hover:border-amber-400"
        >
          <div className="space-y-2">
            <span className="inline-block rounded-md bg-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-300">Python · 0~11장</span>
            <h2 className="text-2xl font-bold text-stone-100">DSA 수련</h2>
            <p className="text-sm leading-6 text-stone-400">
              0장 파이썬 손 풀기 던전부터 1~11장 핵심 로드맵까지. 한 줄 코드 해설, 몸풀기 퀴즈, 챕터 보스전, 7일 뒤 재풀이로 실전 감각을 익혀요.
            </p>
          </div>
          <div className="mt-6 flex items-center justify-between text-sm font-semibold text-amber-400 group-hover:text-amber-300">
            <span>DSA 시작하기</span>
            <span aria-hidden>→</span>
          </div>
        </Link>

        <Link
          href="/sql"
          className="group flex flex-col justify-between rounded-2xl border border-emerald-700/50 bg-gradient-to-br from-emerald-950/40 to-stone-900 p-6 transition-colors hover:border-emerald-400"
        >
          <div className="space-y-2">
            <span className="inline-block rounded-md bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-300">MySQL · PostgreSQL</span>
            <h2 className="text-2xl font-bold text-stone-100">SQL 수련</h2>
            <p className="text-sm leading-6 text-stone-400">
              SELECT, GROUP BY, JOIN, 서브쿼리, 윈도 함수까지. 브라우저 내장 SQL 엔진으로 쿼리를 바로 돌려 보고 채점해요.
            </p>
          </div>
          <div className="mt-6 flex items-center justify-between text-sm font-semibold text-emerald-400 group-hover:text-emerald-300">
            <span>SQL 시작하기</span>
            <span aria-hidden>→</span>
          </div>
        </Link>

        <div className="flex flex-col justify-between rounded-2xl border border-stone-800/90 bg-stone-900/45 p-6 opacity-80">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-block rounded-md bg-stone-800 px-2 py-0.5 text-xs font-semibold text-stone-400">HTTP · TCP/IP · DNS</span>
              <span className="rounded-full border border-stone-700 bg-stone-800/80 px-2.5 py-0.5 text-xs font-medium text-stone-300">준비 중</span>
            </div>
            <h2 className="text-2xl font-bold text-stone-300">네트워크</h2>
            <p className="text-sm leading-6 text-stone-500">
              HTTP/HTTPS, TCP/UDP, DNS, TLS, REST·WebSocket까지 웹·백엔드 개발의 핵심 네트워크 원리를 다져요.
            </p>
          </div>
          <div className="mt-6 text-sm font-medium text-stone-500">준비 중</div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-stone-800/90 bg-stone-900/45 p-6 opacity-80">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-block rounded-md bg-stone-800 px-2 py-0.5 text-xs font-semibold text-stone-400">확장성 · 캐시 · 분산 시스템</span>
              <span className="rounded-full border border-stone-700 bg-stone-800/80 px-2.5 py-0.5 text-xs font-medium text-stone-300">준비 중</span>
            </div>
            <h2 className="text-2xl font-bold text-stone-300">시스템 아키텍처</h2>
            <p className="text-sm leading-6 text-stone-500">
              로드밸런싱, 캐싱, DB 복제·샤딩, 메시지 큐, 장애 대응까지 대규모 서비스 설계의 기초를 익혀요.
            </p>
          </div>
          <div className="mt-6 text-sm font-medium text-stone-500">준비 중</div>
        </div>
      </section>

      <section aria-label="바로가기" className="grid gap-3 sm:grid-cols-2">
        <Link
          href="/dsa/path"
          className="flex items-center justify-between gap-3 rounded-xl border border-stone-800 bg-stone-900/60 px-4 py-3.5 text-sm hover:border-amber-500"
        >
          <span>
            <span className="block font-semibold text-stone-100">🗓️ 맞춤 커리큘럼 던전 (/dsa/path)</span>
            <span className="text-xs text-stone-400">4·6·8·12주 일정 선택 · 단계별 손코딩 · SQL 통합 경로</span>
          </span>
          <span className="text-amber-400" aria-hidden>→</span>
        </Link>
        <Link
          href="/rehearsal"
          className="flex items-center justify-between gap-3 rounded-xl border border-amber-800/60 bg-amber-950/20 px-4 py-3.5 text-sm hover:border-amber-500"
        >
          <span>
            <span className="block font-semibold text-amber-200">⏱️ 120분 실전 혼합 보스전</span>
            <span className="text-xs text-stone-400">알고리즘 4문제 + SQL 1문제 타임어택</span>
          </span>
          <span className="text-amber-400" aria-hidden>→</span>
        </Link>
      </section>
    </main>
  );
}
