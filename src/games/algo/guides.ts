/**
 * "막혔어요" guide data per problem: a plain restatement, a hand trace of the
 * first example, guided thinking questions, edge cases, and a generator of
 * small random inputs used to search for counterexamples.
 */
import { GOLD_GUIDES } from "./goldMeta";
import { rng } from "./util";

type Rng = ReturnType<typeof rng>;

export interface ThinkStep {
  q: string;
  choices: string[];
  answer: number;
  why: string;
}

export interface Guide {
  restate: string;
  trace: string[];
  steps: ThinkStep[];
  edges: string[];
  /** Largest main input size, for loop-count estimates. */
  scale: number;
  /** A small random input (counterexample search). */
  small: (r: Rng) => string;
}

const nums = (r: Rng, n: number, lo: number, hi: number) => Array.from({ length: n }, () => r.int(lo, hi)).join(" ");

function validBrackets(r: Rng, pairs: number): string {
  const open = "([{";
  const close = ")]}";
  const st: number[] = [];
  let s = "";
  let left = pairs;
  while (left > 0 || st.length) {
    if (st.length && (left === 0 || r.next() < 0.5)) s += close[st.pop()!];
    else {
      const k = r.int(0, 2);
      st.push(k);
      s += open[k];
      left--;
    }
  }
  return s;
}

function grid(r: Rng, R: number, C: number, wall: number): string[] {
  return Array.from({ length: R }, () => Array.from({ length: C }, () => (r.next() < wall ? "0" : "1")).join(""));
}

function edges(r: Rng, n: number, m: number, maxW: number, distinct: boolean): string[] {
  const out: string[] = [];
  for (let i = 0; i < m; i++) {
    const a = r.int(1, n);
    let b = r.int(1, n);
    if (distinct) while (n > 1 && b === a) b = r.int(1, n);
    out.push(maxW ? `${a} ${b} ${r.int(1, maxW)}` : `${a} ${b}`);
  }
  return out;
}

const body = (head: string, rows: string[]) => `${head}\n${rows.join("\n")}${rows.length ? "\n" : ""}`;

export const GUIDES: Record<string, Guide> = {
  "1-1": {
    restate: "두 정수를 더한 값, 뺀 값, 곱한 값을 순서대로 리스트에 담아 return 하면 돼요.",
    trace: ["a = 3, b = 5를 받아요", "3 + 5 = 8, 3 − 5 = −2, 3 × 5 = 15", "[8, −2, 15]를 return"],
    steps: [
      {
        q: "a = 3, b = −5라면 a − b는? (예제에 음수가 없어도 경계를 먼저 생각해요)",
        choices: ["-2", "8", "3--5"],
        answer: 1,
        why: "3 − (−5) = 8이에요. 예제만 보고 '양수만 온다'고 가정하면 B − A로 써도 예제가 우연히 맞을 수 있어요. 순서와 부호가 바뀌는 입력으로 직접 확인해요.",
      },
      {
        q: "A × B가 10¹⁸처럼 아주 커지면 파이썬에서는?",
        choices: ["오버플로가 나서 따로 처리해야 한다", "그대로 정확히 계산된다", "float로 바꿔야 한다"],
        answer: 1,
        why: "파이썬 정수는 크기 제한이 없어요. float로 바꾸면 오히려 큰 수에서 정확도가 깨져요.",
      },
      {
        q: "화면에는 답이 보이는데 채점은 '실패'예요. 다음 중 채점기가 답을 받지 못하는 코드는?",
        choices: ["return [a + b, a - b, a * b]", "print([a + b, a - b, a * b])", "answer = [a + b, a - b, a * b] 다음 줄에 return answer"],
        answer: 1,
        why: "print는 화면에 보여 주기만 하고 값을 돌려주지 않아요. 채점기는 solution이 return 한 값만 보니 꼭 return 해야 해요.",
      },
    ],
    edges: ["음수끼리 곱하기, 0이 섞인 경우", "A − B의 순서 (B − A가 아님)"],
    scale: 1e9,
    small: (r) => `${r.int(-20, 20)} ${r.int(-20, 20)}\n`,
  },
  "1-2": {
    restate: "점수 목록에서 가장 큰 값을 찾고, 그 값이 처음 나오는 학생 번호(1부터)를 함께 return 해요.",
    trace: ["점수 70 95 80 95 60", "지금까지 최고: 70(1번) → 95(2번) → 80은 작음 → 95는 같으니 그대로 → 60은 작음", "답: 95 2"],
    steps: [
      {
        q: "최고 점수가 여러 명이면 어떤 번호가 답일까?",
        choices: ["가장 뒤 번호", "가장 앞 번호", "아무 번호"],
        answer: 1,
        why: "문제에서 가장 앞 번호를 요구해요. 그래서 '더 클 때만' 갱신해야 해요.",
      },
      {
        q: "직접 구현할 때 최고 점수를 갱신하는 조건은?",
        choices: ["score >= best", "score > best", "score != best"],
        answer: 1,
        why: ">=로 하면 같은 점수의 뒤쪽 학생으로 바뀌어요.",
      },
      {
        q: "best = max(scores)로 최댓값을 구한 뒤 scores.index(best)로 위치를 찾으면 전체 복잡도는?",
        choices: ["O(N²): 함수 두 개가 겹쳐 돈다", "O(N): 두 번 훑어도 N + N", "O(1): 내장 함수라서"],
        answer: 1,
        why: "max와 index는 각각 한 번씩 리스트를 훑어요. 차례로 부르면 2N이라 O(N)이에요. 반복문 '안에서' 부를 때만 N × N이 돼요. 번호는 index가 0부터라 1을 더해요.",
      },
    ],
    edges: ["모든 점수가 같은 경우", "학생이 1명", "최고 점수가 맨 끝에 있는 경우", "모두 0점 (best를 0으로 시작하면 위치가 안 바뀌어요)"],
    scale: 1000,
    small: (r) => {
      const n = r.int(1, 6);
      return `${n}\n${nums(r, n, 0, 3)}\n`;
    },
  },
  "2-1": {
    restate: "각 단어가 앞에서 읽으나 뒤에서 읽으나 같은지 YES/NO로 답해요.",
    trace: ["level → 뒤집으면 level → 같음 → YES", "abca → 뒤집으면 acba → 다름 → NO", "x → 한 글자는 항상 회문 → YES"],
    steps: [
      {
        q: "s == s[::-1]과 양 끝에서 안쪽으로 비교하는 투 포인터의 차이는?",
        choices: ["s[::-1]이 O(N²)라서 투 포인터만 통과한다", "둘 다 O(N)이지만, 뒤집기는 복사본을 만들고 투 포인터는 다른 글자를 만나면 바로 멈춘다", "투 포인터는 O(log N)이다"],
        answer: 1,
        why: "s[::-1]은 길이 N인 새 문자열을 만들어요(시간·메모리 O(N)). 투 포인터는 추가 메모리 없이 i < j인 동안만 비교하고, 다르면 즉시 끝나요. 이 문제 크기에선 둘 다 통과해요.",
      },
      {
        q: "투 포인터로 비교할 때 s[i]와 짝이 되는 글자는? (n = 길이)",
        choices: ["s[i+1]", "s[n-1-i]", "s[n-i]"],
        answer: 1,
        why: "0번 ↔ n−1번, 1번 ↔ n−2번… 두 인덱스의 합이 항상 n−1이에요.",
      },
      {
        q: "return s == s[::-1]처럼 비교식을 바로 return 하면?",
        choices: ["에러가 난다", "같으면 True, 다르면 False가 돌아간다", "항상 True가 돌아간다"],
        answer: 1,
        why: "비교의 결과가 이미 True나 False예요. if로 나눠 쓰지 않아도 돼요.",
      },
    ],
    edges: ["길이 1인 문자열", "길이가 짝수인 회문 (abba)"],
    scale: 1e5,
    small: (r) => {
      const t = r.int(1, 3);
      const ws = Array.from({ length: t }, () => {
        const half = r.word(0, 3, "ab");
        let w = half + (r.next() < 0.5 ? r.word(0, 1, "ab") : "") + half.split("").reverse().join("");
        if (r.next() < 0.4) w = w + r.word(1, 1, "ab");
        return w || "a";
      });
      return body(String(t), ws);
    },
  },
  "2-2": {
    restate: "가장 많이 나온 글자와 그 횟수를 return 해요. 횟수가 같으면 알파벳이 앞선 글자를 골라요.",
    trace: ["banana → a: 3, b: 1, n: 2", "가장 많은 횟수 3 → a", "답: a 3"],
    steps: [
      {
        q: "Counter(s).most_common(1)로 답하면 'bab'처럼 동점이 없는 입력은 맞는데, 'baab'에서는?",
        choices: ["항상 'a'가 나온다", "먼저 등장한 'b'가 나와 틀린다", "에러가 난다"],
        answer: 1,
        why: "most_common은 횟수가 같으면 '먼저 센 순서'를 유지해요. 문제는 알파벳 순을 원하니 min(cnt, key=lambda c: (-cnt[c], c))처럼 기준을 직접 정하거나 26칸 배열에서 처음 나오는 최댓값을 골라요.",
      },
      {
        q: "동점일 때 알파벳이 앞선 글자를 고르려면?",
        choices: ["최댓값이 마지막으로 나오는 칸", "최댓값이 처음 나오는 칸", "가장 늦게 센 글자"],
        answer: 1,
        why: "칸 번호가 알파벳 순서라서, 처음 나오는 칸이 가장 앞선 글자예요.",
      },
      {
        q: "글자마다 s.count(ch)를 불러 개수를 세면(길이 10만)?",
        choices: ["O(N²)이라 시간 초과", "26 × N = 260만 번이라 통과한다", "O(1)이다"],
        answer: 1,
        why: "s.count는 한 번에 O(N)이지만 종류가 26개뿐이라 26N이에요. 반복 횟수가 '입력 크기'가 아니라 '상수'에 묶이면 괜찮아요. 글자 종류가 N개까지 늘 수 있다면 O(N²)이 돼요.",
      },
    ],
    edges: ["모든 글자가 한 번씩 나오는 동점", "한 글자짜리 문자열", "뒤쪽 알파벳만 있는 경우 (zzy)"],
    scale: 1e5,
    small: (r) => `${r.word(1, 8, "abc")}\n`,
  },
  "3-1": {
    restate: "질문마다 l번째부터 r번째까지의 합을 답해요. 질문이 최대 10만 개라 빨라야 해요.",
    trace: ["a = 3 1 4 1 5", "P = 0 3 4 8 9 14 (P[i] = 앞에서 i개의 합)", "질문 2~4: P[4] − P[1] = 9 − 3 = 6"],
    steps: [
      {
        q: "질문마다 반복문으로 직접 더하면 최악 연산 수는?",
        choices: ["약 10만", "약 100억", "약 1억"],
        answer: 1,
        why: "질문 10만 개 × 구간 길이 10만 = 100억. 시간 초과예요.",
      },
      {
        q: "P[i] = a[1] + … + a[i]일 때 l~r의 합은?",
        choices: ["P[r] − P[l]", "P[r] − P[l−1]", "P[r] + P[l−1]"],
        answer: 1,
        why: "P[r]에서 l번째 바로 앞까지의 합 P[l−1]을 빼면 l~r만 남아요.",
      },
      {
        q: "질문 10만 개의 답을 모으는 가장 좋은 방법은?",
        choices: ["질문마다 print로 찍는다", "빈 리스트에 append로 모아 마지막에 한 번 return", "질문마다 answer = answer + [답]으로 새 리스트를 만든다"],
        answer: 1,
        why: "append는 한 번에 O(1)이에요. answer + [답]은 매번 리스트 전체를 복사해서 느려지고, print는 채점되지 않아요.",
      },
    ],
    edges: ["l = 1 (P[0] = 0이 필요해요)", "l = r (한 칸짜리 구간)", "음수가 섞인 합"],
    scale: 1e5,
    small: (r) => {
      const n = r.int(1, 6);
      const q = r.int(1, 4);
      const qs = Array.from({ length: q }, () => {
        const l = r.int(1, n);
        return `${l} ${r.int(l, n)}`;
      });
      return body(`${n} ${q}\n${nums(r, n, -5, 5)}`, qs);
    },
  },
  "3-2": {
    restate: "점수가 높은 순서로, 점수가 같으면 이름의 사전 순서로 이름을 늘어놓아요.",
    trace: ["kim 90, lee 95, ahn 90, park 70", "점수 순: lee(95) → kim·ahn(90) → park(70)", "90점 두 명은 이름 순: ahn → kim"],
    steps: [
      {
        q: "'점수 내림차순, 같으면 이름 오름차순' 정렬 key는?",
        choices: ["(점수, 이름)", "(−점수, 이름)", "(이름, −점수)"],
        answer: 1,
        why: "튜플은 앞에서부터 비교해요. 점수에 −를 붙이면 큰 점수가 먼저 와요.",
      },
      {
        q: "점수를 int로 바꾸지 않고 문자열로 정렬하면 '100'과 '95'는?",
        choices: ["100이 더 크다고 판단", "'100' < '95'라고 판단", "에러"],
        answer: 1,
        why: "문자열은 첫 글자부터 비교해서 '1' < '9'예요.",
      },
      {
        q: "튜플 key 대신 sort를 두 번 하고 싶어요. 올바른 순서는?",
        choices: ["점수 내림차순으로 정렬 → 이름순으로 정렬", "이름순으로 정렬 → 점수 내림차순으로 정렬", "어떤 순서든 같다"],
        answer: 1,
        why: "파이썬 정렬은 안정 정렬이라 '나중에 하는 정렬'이 1순위가 되고, 같은 점수 안에서는 앞서 만든 이름순이 유지돼요. 각 정렬은 O(N log N)이에요.",
      },
    ],
    edges: ["모든 점수가 같음 (이름 순서만 남음)", "한 이름이 다른 이름의 앞부분 (ab, abc)", "학생 1명"],
    scale: 1e5,
    small: (r) => {
      const n = r.int(1, 5);
      return body(String(n), Array.from({ length: n }, () => `${r.word(1, 3, "ab")} ${r.int(0, 2)}`));
    },
  },
  "4-1": {
    restate: "각 x마다 'x 이하인 수가 몇 개인지' 답해요. 정렬해 두면 경계 위치가 곧 개수예요.",
    trace: ["정렬: 1 3 3 5 8", "x = 3 → 3보다 큰 수가 처음 나오는 위치는 인덱스 3 → 3개", "x = 0 → 0개, x = 10 → 5개"],
    steps: [
      {
        q: "정렬된 배열에서 'x 이하인 수의 개수'와 같은 것은?",
        choices: ["x가 처음 나오는 위치", "x보다 큰 수가 처음 나오는 위치", "x가 마지막으로 나오는 위치"],
        answer: 1,
        why: "그 위치 앞은 전부 x 이하예요. x가 배열에 없어도 성립해요.",
      },
      {
        q: "그 위치를 구하는 파이썬 함수는?",
        choices: ["bisect_left(a, x)", "bisect_right(a, x)", "a.index(x)"],
        answer: 1,
        why: "bisect_left는 'x 이상' 첫 위치라 x와 같은 수를 빠뜨려요. index는 O(N)이고 x가 없으면 에러예요.",
      },
      {
        q: "직접 이분 탐색할 때 a[mid] <= x이면?",
        choices: ["hi = mid", "lo = mid + 1", "lo = mid"],
        answer: 1,
        why: "mid까지는 x 이하이니 답은 mid보다 오른쪽이에요. lo = mid로 두면 무한 루프가 날 수 있어요.",
      },
    ],
    edges: ["x가 배열에 없을 때", "x가 모든 수보다 작거나 클 때", "같은 수가 여러 개일 때"],
    scale: 1e5,
    small: (r) => {
      const n = r.int(1, 6);
      const q = r.int(1, 4);
      return `${n} ${q}\n${nums(r, n, -3, 3)}\n${nums(r, q, -4, 4)}\n`;
    },
  },
  "4-2": {
    restate: "케이블을 모두 같은 길이 L로 잘라 K개 이상 만들 수 있는 가장 큰 L을 구해요. 불가능하면 0.",
    trace: [
      "L = 200: 802//200 + 743//200 + 457//200 + 539//200 = 4 + 3 + 2 + 2 = 11 ≥ 11 → 가능",
      "L = 201: 3 + 3 + 2 + 2 = 10 < 11 → 불가능",
      "가능한 가장 큰 L = 200",
    ],
    steps: [
      {
        q: "L이 커지면 만들 수 있는 조각 수는?",
        choices: ["늘어난다", "줄어들거나 같다", "알 수 없다"],
        answer: 1,
        why: "이 성질(단조성) 덕분에 '가능 → 불가능' 경계가 딱 한 번이라 이분 탐색할 수 있어요.",
      },
      {
        q: "L의 탐색 범위로 알맞은 것은?",
        choices: ["0 ~ 가장 긴 케이블", "1 ~ 가장 긴 케이블", "1 ~ K"],
        answer: 1,
        why: "0으로 나누면 에러예요. 가장 긴 케이블보다 길면 한 조각도 나오지 않아요.",
      },
      {
        q: "mid가 가능하다면 다음에 볼 범위는?",
        choices: ["lo ~ mid − 1", "mid + 1 ~ hi (ans = mid 기록)", "탐색을 멈춘다"],
        answer: 1,
        why: "가능하면 답 후보로 기록하고 더 긴 L을 시도해요.",
      },
    ],
    edges: ["길이 1로도 K개가 안 될 때 → 0", "K = 1", "케이블이 1개"],
    scale: 1e5,
    small: (r) => {
      const n = r.int(1, 3);
      return `${n} ${r.int(1, 12)}\n${nums(r, n, 1, 10)}\n`;
    },
  },
  "5-1": {
    restate: "괄호 문자열이 종류와 순서까지 올바르게 닫히는지 YES/NO로 답해요.",
    trace: [
      "([]{}): ( 넣기 → [ 넣기 → ]는 맨 위 [와 짝 → { 넣기 → }와 짝 → )와 짝 → 스택이 비었음 → YES",
      "([)]: ( [ 넣기 → )가 왔는데 맨 위는 [ → NO",
    ],
    steps: [
      {
        q: "닫는 괄호는 어떤 여는 괄호와 짝이어야 할까?",
        choices: ["가장 먼저 열린 괄호", "가장 최근에 열렸고 아직 안 닫힌 괄호", "같은 종류면 아무거나"],
        answer: 1,
        why: "'가장 최근 것 먼저'는 스택의 성질이에요.",
      },
      {
        q: "닫는 괄호가 왔는데 스택이 비어 있다면?",
        choices: ["무시한다", "바로 NO", "YES"],
        answer: 1,
        why: "닫을 짝이 없으니 올바르지 않아요. 비었는지 먼저 확인하지 않으면 pop()에서 에러가 나요.",
      },
      {
        q: "끝까지 문제없이 봤다면 마지막으로 확인할 것은?",
        choices: ["스택이 비어 있는지", "문자열 길이가 짝수인지", "확인할 것 없음"],
        answer: 0,
        why: "'((' 처럼 닫히지 않은 괄호가 남을 수 있어요.",
      },
    ],
    edges: ["닫는 괄호로 시작 (}{)", "여는 괄호만 있음 ((()", "종류만 다른 짝 (])"],
    scale: 1e5,
    small: (r) => {
      const t = r.int(1, 3);
      return body(
        String(t),
        Array.from({ length: t }, () => (r.next() < 0.5 ? validBrackets(r, r.int(1, 3)) : r.word(1, 6, "()[]{}"))),
      );
    },
  },
  "5-2": {
    restate: "앞의 수와 뒤의 수를 하나씩 골라 합이 K가 되는 쌍이 몇 개인지 세요.",
    trace: [
      "a = 1 5 3 3 2, K = 6",
      "1: 짝 5를 본 적 없음 → 0 / 5: 짝 1을 1번 봄 → 1",
      "3: 짝 3을 본 적 없음 → 0 / 3: 짝 3을 1번 봄 → 1 / 2: 짝 4 없음 → 답 2",
    ],
    steps: [
      {
        q: "N = 10만일 때 모든 쌍을 확인하면?",
        choices: ["약 10만 번", "약 50억 번", "약 1억 번"],
        answer: 1,
        why: "N(N−1)/2 ≈ 50억 번이라 시간 초과예요.",
      },
      {
        q: "a[j]를 볼 때 필요한 정보는?",
        choices: ["앞에 나온 수들의 합", "앞에서 K − a[j]가 나온 횟수", "a[j]의 위치"],
        answer: 1,
        why: "그 횟수만큼 쌍이 생겨요. 딕셔너리로 O(1)에 찾을 수 있어요.",
      },
      {
        q: "x를 볼 때 올바른 순서는?",
        choices: ["기록한 뒤 짝 세기", "짝을 센 뒤 기록", "상관없다"],
        answer: 1,
        why: "먼저 기록하면 K = 2x일 때 자기 자신과 짝을 지어 버려요.",
      },
    ],
    edges: ["K = 2x (같은 수끼리의 쌍)", "모든 수가 같음", "음수와 0"],
    scale: 1e5,
    small: (r) => {
      const n = r.int(1, 6);
      return `${n} ${r.int(-3, 3)}\n${nums(r, n, -3, 3)}\n`;
    },
  },
  "6-1": {
    restate: "수열에서 1개 이상을 골라 합이 S가 되는 방법의 수를 세요.",
    trace: ["1 2 3, S = 3", "부분집합: {1} {2} {3} {1,2} {1,3} {2,3} {1,2,3}", "합이 3인 것: {3}, {1,2} → 2개"],
    steps: [
      {
        q: "N = 18일 때 부분집합의 수는?",
        choices: ["18개", "약 26만 개 (2¹⁸)", "18!개"],
        answer: 1,
        why: "원소마다 넣는다/안 넣는다 2가지라 2^N개예요. 모두 확인해도 충분히 빨라요.",
      },
      {
        q: "재귀 go(i, s)에서 i == n이 되면?",
        choices: ["무조건 ans += 1", "s == S인지 확인", "처음부터 다시"],
        answer: 1,
        why: "부분집합 하나가 완성된 거예요. 합이 S일 때만 세요.",
      },
      {
        q: "S = 0일 때 조심할 점은?",
        choices: ["없다", "아무것도 고르지 않은 빈 집합도 합이 0이라 빼야 한다", "0은 셀 수 없다"],
        answer: 1,
        why: "문제는 크기 1 이상만 세요.",
      },
    ],
    edges: ["S = 0", "N = 1", "모든 수가 0"],
    scale: 18,
    small: (r) => {
      const n = r.int(1, 6);
      return `${n} ${r.int(-3, 3)}\n${nums(r, n, -3, 3)}\n`;
    },
  },
  "6-2": {
    restate: "N×N 판에 서로 공격하지 않도록 퀸 N개를 놓는 방법의 수를 세요.",
    trace: ["N = 4: 0행 1열 → 1행 3열 → 2행 0열 → 3행 2열 → 성공", "좌우 대칭인 0행 2열 시작도 성공 → 답 2"],
    steps: [
      {
        q: "한 행에 놓을 수 있는 퀸의 수는?",
        choices: ["여러 개", "정확히 1개", "0개 이상"],
        answer: 1,
        why: "같은 행끼리 공격하니 행마다 하나씩, 즉 '행마다 열 하나 고르기' 문제가 돼요.",
      },
      {
        q: "(r, c)와 같은 ↗ 대각선 위 칸들의 공통점은?",
        choices: ["r − c가 같다", "r + c가 같다", "r × c가 같다"],
        answer: 1,
        why: "↗ 대각선은 r + c, ↘ 대각선은 r − c가 같아요.",
      },
      {
        q: "재귀에서 돌아온 뒤 꼭 할 일은?",
        choices: ["아무것도 없다", "표시를 해제(되돌리기)", "카운트를 줄인다"],
        answer: 1,
        why: "되돌리지 않으면 다음 열을 시도할 때 칸이 막힌 채로 남아요.",
      },
    ],
    edges: ["N = 1 → 1", "N = 2, 3 → 0"],
    scale: 10,
    small: (r) => `${r.int(1, 8)}\n`,
  },
  "7-1": {
    restate: "겹치지 않게 회의를 최대한 많이 고르세요. 한 회의가 끝나는 시각에 다음 회의를 바로 시작할 수 있어요.",
    trace: ["끝나는 시각 순: (1,4) (3,5) (0,6) (5,7) (8,9)", "(1,4) 선택 → (3,5)·(0,6)은 겹침 → (5,7) 선택 → (8,9) 선택", "답 3"],
    steps: [
      {
        q: "가장 안전한 첫 선택은?",
        choices: ["가장 짧은 회의", "가장 빨리 끝나는 회의", "가장 빨리 시작하는 회의"],
        answer: 1,
        why: "빨리 끝날수록 남는 시간이 많아요. 다른 두 기준은 반례가 있어요.",
      },
      {
        q: "끝나는 시각이 같을 때 정렬 순서는?",
        choices: ["시작 시각이 빠른 것 먼저", "시작 시각이 늦은 것 먼저", "상관없다"],
        answer: 0,
        why: "(1,2)와 (2,2)를 보세요. (2,2)를 먼저 고르면 (1,2)를 놓쳐요. 예제 2가 바로 이 경우예요.",
      },
      {
        q: "다음 회의를 고르는 조건은?",
        choices: ["시작 > 이전 끝", "시작 ≥ 이전 끝", "끝 ≥ 이전 끝"],
        answer: 1,
        why: "끝나는 시각에 바로 시작할 수 있으니 같아도 돼요.",
      },
    ],
    edges: ["시작 = 끝인 회의", "끝나는 시각이 같은 회의들", "모두 겹치는 회의 → 1"],
    scale: 1e5,
    small: (r) => {
      const n = r.int(1, 5);
      return body(
        String(n),
        Array.from({ length: n }, () => {
          const s = r.int(0, 6);
          return `${s} ${s + r.int(0, 3)}`;
        }),
      );
    },
  },
  "7-2": {
    restate: "연속한 구간의 합이 S 이상인 것 중 가장 짧은 길이를 구해요. 없으면 0.",
    trace: ["… 5 10 7 …에서 r이 7에 오면 구간 [5, 10, 7]의 합 22 ≥ 15", "l을 당기면 10 + 7 = 17 ≥ 15 → 길이 2, 한 번 더 당기면 7 < 15 → 멈춤", "길이 1로는 15를 못 만드니 답 2"],
    steps: [
      {
        q: "모든 수가 양수일 때 구간의 왼쪽을 줄이면 합은?",
        choices: ["커진다", "반드시 작아진다", "알 수 없다"],
        answer: 1,
        why: "이 성질 덕분에 l을 뒤로 되돌릴 필요가 없어서 O(N)이 돼요.",
      },
      {
        q: "합이 S 이상이 되면 할 일은?",
        choices: ["바로 r을 늘린다", "길이를 기록하고 l을 당긴다", "처음부터 다시 센다"],
        answer: 1,
        why: "S 이상인 동안 l을 당겨서 r마다 가장 짧은 구간을 찾아요.",
      },
      {
        q: "조건을 만족하는 구간이 하나도 없으면?",
        choices: ["−1", "0", "N"],
        answer: 1,
        why: "best를 N + 1로 시작하면 한 번도 갱신되지 않았는지 알 수 있어요.",
      },
    ],
    edges: ["전체 합도 S보다 작을 때 → 0", "한 수가 이미 S 이상 → 1", "N = 1"],
    scale: 1e5,
    small: (r) => {
      const n = r.int(1, 6);
      return `${n} ${r.int(1, 15)}\n${nums(r, n, 1, 5)}\n`;
    },
  },
  "8-1": {
    restate: "왼쪽 위에서 오른쪽 아래까지 1인 칸만 밟고 가는 최소 칸 수(시작·도착 포함)를 구해요. 못 가면 −1.",
    trace: ["시작 (0,0)의 거리 = 1", "거리 2인 칸들 → 거리 3인 칸들 … 순서로 퍼져 나가요", "(R−1, C−1)에 처음 닿은 순간의 거리가 답"],
    steps: [
      {
        q: "모든 이동 비용이 1일 때 최단 거리를 구하는 방법은?",
        choices: ["DFS", "BFS", "정렬"],
        answer: 1,
        why: "BFS는 가까운 칸부터 방문해서 처음 도착한 거리가 곧 최단 거리예요.",
      },
      {
        q: "방문 표시는 언제 할까?",
        choices: ["큐에서 꺼낼 때", "큐에 넣을 때", "도착했을 때만"],
        answer: 1,
        why: "넣을 때 표시해야 같은 칸이 큐에 여러 번 들어가지 않아요.",
      },
      {
        q: "시작 칸이 0(벽)이면?",
        choices: ["1을 return", "−1을 return", "그대로 BFS"],
        answer: 1,
        why: "출발조차 할 수 없으니 도착할 수 없어요.",
      },
    ],
    edges: ["1×1 미로", "시작이나 도착이 벽", "길이 막혀 −1", "뱀처럼 꼬인 긴 길"],
    scale: 300,
    small: (r) => {
      const R = r.int(1, 4);
      const C = r.int(1, 4);
      const g = grid(r, R, C, 0.3);
      if (r.next() < 0.8) {
        g[0] = "1" + g[0].slice(1);
        g[R - 1] = g[R - 1].slice(0, -1) + "1";
      }
      return body(`${R} ${C}`, g);
    },
  },
  "8-2": {
    restate: "상하좌우로 이어진 1(땅) 묶음이 몇 개인지, 가장 큰 묶음이 몇 칸인지 구해요.",
    trace: ["예제 1: 왼쪽 위 2×2 덩어리 = 4칸", "오른쪽 (1,3)(1,4)(2,3) = 3칸, 왼쪽 아래 (3,0) = 1칸", "섬 3개, 가장 큰 섬 4칸"],
    steps: [
      {
        q: "새 섬을 발견했다는 신호는?",
        choices: ["땅 칸을 만났을 때", "아직 방문하지 않은 땅 칸을 만났을 때", "바다를 만났을 때"],
        answer: 1,
        why: "이미 방문한 땅은 앞에서 센 섬의 일부예요.",
      },
      {
        q: "300×300이 전부 땅일 때 재귀 DFS는?",
        choices: ["문제없다", "재귀 깊이가 9만까지 가서 RecursionError 위험", "더 빠르다"],
        answer: 1,
        why: "반복문 + 리스트 스택(또는 deque BFS)이 안전해요.",
      },
      {
        q: "섬의 크기는 언제 세면 정확할까?",
        choices: ["스택에서 꺼낼 때마다 +1", "이웃을 볼 때마다 +1", "섬을 찾았을 때 +1"],
        answer: 0,
        why: "각 칸은 정확히 한 번만 꺼내지니 꺼낼 때 세면 돼요.",
      },
    ],
    edges: ["섬이 하나도 없음 → 0 0", "전부 땅", "대각선으로만 닿은 땅은 다른 섬"],
    scale: 300,
    small: (r) => {
      const R = r.int(1, 4);
      const C = r.int(1, 4);
      return body(`${R} ${C}`, grid(r, R, C, 0.5));
    },
  },
  "9-1": {
    restate: "한 번에 1칸 또는 2칸씩 올라 N번 계단을 밟을 때, 밟은 계단의 비용 합의 최솟값을 구해요.",
    trace: ["비용 3 9 2 8 1, dp[0] = 0", "dp[1] = 3, dp[2] = 9 + min(3, 0) = 9, dp[3] = 2 + min(9, 3) = 5", "dp[4] = 8 + min(5, 9) = 13, dp[5] = 1 + min(13, 5) = 6 → 답 6"],
    steps: [
      {
        q: "N번 계단을 밟기 직전에 있을 수 있는 곳은?",
        choices: ["N−1번만", "N−1번 또는 N−2번", "어디든"],
        answer: 1,
        why: "한 번에 1칸이나 2칸만 오르니까요. 이게 점화식의 출발점이에요.",
      },
      {
        q: "dp[i]의 점화식은?",
        choices: ["dp[i] = dp[i−1] + dp[i−2]", "dp[i] = cost[i] + min(dp[i−1], dp[i−2])", "dp[i] = min(cost)"],
        answer: 1,
        why: "i번을 밟는 비용 + 직전까지 오는 더 싼 방법이에요.",
      },
      {
        q: "메모 없이 재귀로만 짜면 시간 복잡도는?",
        choices: ["O(N)", "O(2^N)", "O(N²)"],
        answer: 1,
        why: "같은 계단을 수없이 다시 계산해요. 표를 앞에서부터 채우세요.",
      },
    ],
    edges: ["N = 1", "비용이 0인 계단", "N = 2 (바로 2칸 오르기)"],
    scale: 1e5,
    small: (r) => {
      const n = r.int(1, 6);
      return `${n}\n${nums(r, n, 0, 9)}\n`;
    },
  },
  "9-2": {
    restate: "무게 합이 W를 넘지 않게 물건(각각 최대 한 번)을 골라 가치 합을 최대로 만들어요.",
    trace: ["물건 (6,13) (4,8) (3,6) (5,12), W = 7", "(4,8) + (3,6) → 무게 7, 가치 14", "(6,13)이나 (5,12)는 다른 물건과 함께 못 담아서 14가 최대"],
    steps: [
      {
        q: "가치가 가장 높은 물건부터 담는 그리디는?",
        choices: ["항상 정답", "틀릴 수 있다", "무게가 작을 때만 정답"],
        answer: 1,
        why: "예제에서 13짜리를 먼저 담으면 13이 최대예요. 정답은 14예요.",
      },
      {
        q: "dp[w]의 뜻으로 알맞은 것은?",
        choices: ["물건 w개의 가치", "무게 합 w 이하로 얻는 최대 가치", "w번째 물건의 가치"],
        answer: 1,
        why: "물건을 하나씩 보면서 이 표를 갱신해요.",
      },
      {
        q: "1차원 dp에서 w를 도는 방향은?",
        choices: ["작은 w부터", "큰 w부터 (W → 무게)", "상관없다"],
        answer: 1,
        why: "작은 쪽부터 돌면 방금 갱신한 값을 다시 써서 같은 물건을 여러 번 넣게 돼요.",
      },
    ],
    edges: ["W보다 무거운 물건", "가치가 0인 물건", "물건 1개"],
    scale: 5000,
    small: (r) => {
      const n = r.int(1, 4);
      return body(`${n} ${r.int(1, 10)}`, Array.from({ length: n }, () => `${r.int(1, 6)} ${r.int(0, 9)}`));
    },
  },
  "10-1": {
    restate: "S에서 출발해 각 정점까지의 최단 거리(간선 길이 합)를 구해요. 갈 수 없으면 −1.",
    trace: ["1에서: 2까지 2, 3까지 3 (1→3 직행)", "4까지: 1→2→4 = 7, 1→3→4 = 9 → 7", "5로 들어오는 간선이 없음 → −1"],
    steps: [
      {
        q: "간선 길이가 제각각일 때 BFS는?",
        choices: ["그대로 정답", "틀릴 수 있다", "더 빠르다"],
        answer: 1,
        why: "간선 수가 적은 길이 길이 합은 더 클 수 있어요.",
      },
      {
        q: "힙에서 다음으로 꺼낼 정점은?",
        choices: ["번호가 가장 작은 정점", "지금까지 거리가 가장 짧은 정점", "간선이 가장 많은 정점"],
        answer: 1,
        why: "음수 간선이 없으니 그 정점의 거리는 더 줄어들 수 없어서 확정이에요.",
      },
      {
        q: "꺼낸 (d, u)에서 d > dist[u]라면?",
        choices: ["갱신한다", "건너뛴다 (옛날 정보)", "에러"],
        answer: 1,
        why: "이미 더 짧은 길로 처리된 정점이에요.",
      },
    ],
    edges: ["갈 수 없는 정점 → −1", "같은 두 정점 사이의 간선 여러 개", "간선 0개", "시작 정점 → 0"],
    scale: 1e5,
    small: (r) => {
      const n = r.int(1, 5);
      const m = r.int(0, 6);
      return body(`${n} ${m} ${r.int(1, n)}`, edges(r, n, m, 9, false));
    },
  },
  "10-2": {
    restate: "선수 과목 순서를 지키면서, 들을 수 있는 과목 중 번호가 가장 작은 것부터 듣는 순서를 return 해요. 불가능하면 −1.",
    trace: ["관계: 4→2, 3→1, 2→1", "처음 들을 수 있는 과목: 3, 4 → 3 선택 (1은 아직 2가 남음)", "4 → 2 → 1 → 답 3 4 2 1"],
    steps: [
      {
        q: "지금 바로 들을 수 있는 과목은?",
        choices: ["번호가 작은 과목", "진입 차수(남은 선수 과목 수)가 0인 과목", "아무 과목"],
        answer: 1,
        why: "선수 과목이 하나도 남지 않아야 들을 수 있어요.",
      },
      {
        q: "후보 중 번호가 가장 작은 것을 빠르게 꺼내려면?",
        choices: ["리스트를 매번 정렬", "최소 힙 (heapq)", "큐 (deque)"],
        answer: 1,
        why: "일반 큐는 넣은 순서대로라 '가장 작은 번호 먼저' 조건을 못 지켜요.",
      },
      {
        q: "모든 과목을 꺼내지 못하고 끝났다면?",
        choices: ["남은 과목을 뒤에 붙인다", "사이클이 있으니 −1", "0"],
        answer: 1,
        why: "서로가 서로의 선수 과목이라 영원히 들을 수 없어요.",
      },
    ],
    edges: ["관계 0개 → 1 2 … N", "같은 관계가 두 번", "사이클"],
    scale: 5e4,
    small: (r) => {
      const n = r.int(1, 5);
      const m = n === 1 ? 0 : r.int(0, 5);
      return body(`${n} ${m}`, edges(r, n, m, 0, true));
    },
  },
  "10-3": {
    restate: "모든 도시가 연결되도록 도로를 골라 비용 합을 최소로 만들어요. 연결할 수 없으면 −1.",
    trace: ["비용 순: 1-2(1), 3-4(2), 1-3(3), 2-3(4), 2-4(5)", "1-2 ✓, 3-4 ✓, 1-3 ✓ → 간선 3개 = N−1, 모두 연결", "합 1 + 2 + 3 = 6"],
    steps: [
      {
        q: "어떤 도로부터 고려할까?",
        choices: ["비싼 것부터", "싼 것부터", "번호 순서대로"],
        answer: 1,
        why: "크루스칼은 싼 간선부터 고르는 그리디예요.",
      },
      {
        q: "도로를 버려야 하는 경우는?",
        choices: ["비용이 클 때", "두 도시가 이미 같은 그룹일 때 (사이클)", "도시 번호가 클 때"],
        answer: 1,
        why: "이미 연결된 도시를 또 이으면 비용만 늘어요. 유니온 파인드로 확인해요.",
      },
      {
        q: "모두 연결됐는지 확인하는 방법은?",
        choices: ["고른 간선 수가 N−1인지", "간선을 모두 봤는지", "비용 합이 0보다 큰지"],
        answer: 0,
        why: "N개 도시를 사이클 없이 잇는 데는 정확히 N−1개의 간선이 필요해요.",
      },
    ],
    edges: ["N = 1 → 0", "간선이 부족해 연결 불가 → −1", "같은 도시 쌍을 잇는 도로 여러 개"],
    scale: 1e5,
    small: (r) => {
      const n = r.int(1, 5);
      const m = r.int(0, 6);
      return body(`${n} ${m}`, edges(r, n, m, 9, false));
    },
  },
  "11-1": {
    restate: "값 바꾸기와 구간 합 질문이 섞여서 와요. 둘 다 빠르게 처리해야 해요.",
    trace: ["1 2 3 4 5에서 2~4 합 = 2 + 3 + 4 = 9", "3번째 수를 10으로 → 1 2 10 4 5", "2~4 합 = 16, 1~5 합 = 22"],
    steps: [
      {
        q: "누적 합 배열을 쓰면 값이 바뀔 때마다 드는 시간은?",
        choices: ["O(1)", "O(N) (다시 만들어야 함)", "O(log N)"],
        answer: 1,
        why: "변경 5만 번 × 5만 = 25억이라 너무 느려요.",
      },
      {
        q: "'i번째를 x로 바꾸기'를 펜윅 트리의 '더하기'로 바꾸면?",
        choices: ["update(i, x)", "update(i, x − a[i]) 후 a[i] = x", "update(i, −x)"],
        answer: 1,
        why: "현재 값을 따로 기억해 두고 차이만큼만 더해요.",
      },
      {
        q: "펜윅 트리로 l~r의 합을 구하는 식은?",
        choices: ["query(r) − query(l)", "query(r) − query(l − 1)", "query(r − l)"],
        answer: 1,
        why: "query(i)는 1~i의 합이에요. 누적 합과 같은 원리예요.",
      },
    ],
    edges: ["같은 칸을 여러 번 바꾸기", "l = 1", "음수로 바꾸기"],
    scale: 5e4,
    small: (r) => {
      const n = r.int(1, 5);
      const q = r.int(1, 5);
      const cmds = Array.from({ length: q }, () => {
        if (r.next() < 0.5) return `1 ${r.int(1, n)} ${r.int(-5, 5)}`;
        const l = r.int(1, n);
        return `2 ${l} ${r.int(l, n)}`;
      });
      if (!cmds.some((c) => c.startsWith("2"))) cmds.push(`2 1 ${n}`);
      return body(`${n} ${cmds.length}\n${nums(r, n, -5, 5)}`, cmds);
    },
  },
  "11-2": {
    restate: "1번 도시에서 출발해 모든 도시를 한 번씩 들르고 돌아오는 최소 비용을 구해요. 비용 0은 길이 없다는 뜻이에요.",
    trace: ["1 → 2 (10) → 4 (10) → 3 (9) → 1 (6) = 35", "다른 방문 순서는 모두 35 이상"],
    steps: [
      {
        q: "N = 12에서 모든 방문 순서를 확인하면?",
        choices: ["약 12번", "11! ≈ 4천만 가지", "2¹² = 4096가지"],
        answer: 1,
        why: "순서마다 비용을 더하면 수억 번이라 파이썬으로는 너무 느려요.",
      },
      {
        q: "앞으로의 최적 경로를 정하는 데 필요한 정보는?",
        choices: ["지금까지의 방문 순서 전체", "방문한 도시 집합 + 현재 도시", "현재 도시만"],
        answer: 1,
        why: "방문 순서는 앞으로의 선택에 영향을 주지 않아요. 그래서 상태가 2^N × N개로 줄어요.",
      },
      {
        q: "mask에 j번 도시가 들어 있는지 확인하는 식은?",
        choices: ["mask + j", "mask >> j & 1", "mask == j"],
        answer: 1,
        why: "j번째 비트를 맨 오른쪽으로 옮겨서 1인지 봐요.",
      },
    ],
    edges: ["마지막에 1번으로 돌아오는 길(W[i][0])이 0인 경우", "순회가 불가능 → −1", "N = 2"],
    scale: 12,
    small: (r) => {
      const n = r.int(2, 4);
      const rows = Array.from({ length: n }, (_, i) =>
        Array.from({ length: n }, (_, j) => (i === j || r.next() < 0.25 ? 0 : r.int(1, 9))).join(" "),
      );
      return body(String(n), rows);
    },
  },
  "11-3": {
    restate: "순서를 유지한 채 몇 개를 골라 만든, 엄격하게 증가하는 부분 수열의 최대 길이를 구해요.",
    trace: [
      "10 9 2 5 3 7 101 18",
      "tails: [10] → [9] → [2] → [2,5] → [2,3] → [2,3,7] → [2,3,7,101] → [2,3,7,18]",
      "tails의 길이 4가 답",
    ],
    steps: [
      {
        q: "O(N²) DP를 N = 10만에서 돌리면?",
        choices: ["약 10만 번", "약 50억 번", "약 170만 번"],
        answer: 1,
        why: "이중 반복이라 N²/2 ≈ 50억이에요.",
      },
      {
        q: "tails[k]에 저장하는 값은?",
        choices: ["길이 k+1 증가 수열의 가장 큰 끝 값", "길이 k+1 증가 수열의 가장 작은 끝 값", "k번째 원소"],
        answer: 1,
        why: "끝이 작을수록 뒤에 이어 붙이기 쉬워요. 그래서 가장 작은 끝만 기억하면 충분해요.",
      },
      {
        q: "엄격한 증가일 때 x의 자리를 찾는 함수는?",
        choices: ["bisect_left", "bisect_right", "index"],
        answer: 0,
        why: "bisect_right를 쓰면 같은 값이 이어 붙어 '비감소' 수열의 길이가 나와요.",
      },
    ],
    edges: ["같은 값만 있는 수열 → 1", "감소하는 수열 → 1", "이미 증가하는 수열 → N"],
    scale: 1e5,
    small: (r) => {
      const n = r.int(1, 7);
      return `${n}\n${nums(r, n, 0, 4)}\n`;
    },
  },
  ...GOLD_GUIDES,
};
