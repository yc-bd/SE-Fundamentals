import type { FnSpec } from "../types";

export const CORE: FnSpec[] = [
  {
    id: "1-1",
    input: "a b",
    returns: "int[]",
    params: [
      { name: "a", desc: "정수. -1,000,000,000 이상 1,000,000,000 이하예요." },
      { name: "b", desc: "정수. -1,000,000,000 이상 1,000,000,000 이하예요." },
    ],
    story: [
      "정수 두 개 `a`와 `b`가 있어요. 계산기 버튼을 세 번 누른다고 생각하고 더한 값, 뺀 값, 곱한 값을 차례로 구해요.",
      "`a`와 `b`가 주어질 때, `[a + b, a - b, a × b]`를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "3 + 5 = 8, 3 - 5 = -2, 3 × 5 = 15이므로 [8, -2, 15]를 return 해요.",
      "아주 큰 수도 파이썬은 그대로 계산해요. 따로 할 일은 없어요.",
    ],
    easy: "함수는 자판기예요. 재료(a, b)를 넣으면 return으로 결과가 나와요.",
    steps: [
      "`a`와 `b`는 이미 숫자로 들어와 있어요. 바로 계산에 쓰면 돼요.",
      "더하기는 +, 빼기는 -, 곱하기는 * 예요.",
      "값 세 개를 한 번에 돌려주려면 대괄호로 묶어 리스트로 만들어요: `return [a + b, a - b, a * b]`",
    ],
    mistakes: [
      "print로 화면에 찍기만 하면 채점되지 않아요. 답은 꼭 return 해야 해요.",
    ],
    answer: `def solution(a, b):
    return [a + b, a - b, a * b]
`,
  },
  {
    id: "1-2",
    input: "-n; scores[n]",
    returns: "int[]",
    params: [
      { name: "scores", desc: "학생들의 점수. 길이는 1 이상 1,000 이하, 점수는 0 이상 100 이하예요." },
    ],
    story: [
      "반 학생들의 점수가 1번 학생부터 차례로 `scores`에 담겨 있어요. 가장 높은 점수와, 그 점수를 받은 학생의 번호를 알고 싶어요. 1등이 여러 명이면 번호가 가장 앞선 학생을 골라요.",
      "`[가장 높은 점수, 학생 번호]`를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "가장 높은 점수는 95점이에요. 2번과 4번 학생이 받았으니 앞 번호인 2를 골라요.",
      "학생이 한 명뿐이면 그 학생이 1등이에요.",
    ],
    easy: "점수표를 훑어 가장 큰 수를 찾고, 그 수가 처음 나오는 자리를 세는 문제예요.",
    steps: [
      "가장 큰 점수는 `max(scores)`로 구해요.",
      "그 점수가 처음 나오는 자리는 `scores.index(best)`로 찾아요. index는 가장 앞의 자리를 알려 줘요.",
      "파이썬은 자리를 0부터 세요. 학생 번호는 1부터니까 1을 더해요.",
    ],
    mistakes: [
      "1을 더하는 것을 잊으면 번호가 하나씩 작게 나와요.",
    ],
    answer: `def solution(scores):
    best = max(scores)
    return [best, scores.index(best) + 1]
`,
  },
  {
    id: "2-1",
    input: "-t; @t; s$",
    returns: "bool",
    params: [
      { name: "s", desc: "알파벳 소문자로 된 문자열. 길이는 1 이상 1,000 이하예요." },
    ],
    story: [
      "‘level’처럼 앞에서 읽어도 뒤에서 읽어도 같은 단어를 회문이라고 해요.",
      "문자열 `s`가 회문이면 True를, 아니면 False를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "level은 뒤집어도 level이라 True, abca는 뒤집으면 acba라 False, 한 글자 x는 항상 True예요.",
    ],
    easy: "단어를 거울에 비춘 것과 원래 단어가 같은지 비교하는 문제예요.",
    steps: [
      "문자열을 뒤집는 가장 짧은 방법은 `s[::-1]`이에요. 뒤에서부터 한 글자씩 읽으라는 뜻이에요.",
      "원래 `s`와 뒤집은 것을 `==`로 비교해요.",
      "비교 결과가 이미 True나 False라서 그대로 return 하면 돼요.",
    ],
    mistakes: [
      "\"True\"처럼 따옴표를 붙이면 글자가 되어 틀려요. True 그대로 써요.",
    ],
    answer: `def solution(s):
    return s == s[::-1]
`,
  },
  {
    id: "2-2",
    input: "s$",
    returns: "any[]",
    params: [
      { name: "s", desc: "알파벳 소문자로 된 문자열. 길이는 1 이상 100,000 이하예요." },
    ],
    story: [
      "친구가 보낸 메시지 `s`에서 어떤 글자를 가장 많이 썼는지 세어 봐요.",
      "가장 많이 나온 글자와 그 횟수를 `[글자, 횟수]`로 return 하도록 solution 함수를 완성해 주세요. 횟수가 같은 글자가 여러 개면 알파벳 순서로 가장 앞선 글자를 골라요.",
    ],
    examples: [
      "banana에는 a가 3번, n이 2번, b가 1번 나와요. 그래서 [\"a\", 3]이에요.",
      "a, b, c가 모두 2번이에요. 알파벳 순서로 가장 앞선 a를 골라요.",
    ],
    easy: "투표함을 열어 글자마다 표를 세는 것과 같아요. 상자 26개(a~z)를 두고 표를 하나씩 넣어요.",
    steps: [
      "0이 26개 든 리스트 `cnt`를 만들어요. 0번 칸이 a, 1번 칸이 b예요.",
      "`ord(ch) - 97`은 a를 0, b를 1로 바꿔 줘요. 글자를 하나 볼 때마다 그 칸에 1을 더해요.",
      "`max(cnt)`로 가장 큰 횟수를, `cnt.index(m)`으로 그 칸 번호를 찾아요. index는 가장 앞 칸을 주니까 알파벳 순서도 저절로 맞아요.",
      "칸 번호를 `chr(i + 97)`로 다시 글자로 바꿔 return 해요.",
    ],
    mistakes: [
      "글자마다 `s.count(ch)`를 부르면 매번 처음부터 다시 세느라 느려요.",
    ],
    answer: `def solution(s):
    cnt = [0] * 26
    for ch in s:
        cnt[ord(ch) - 97] += 1
    m = max(cnt)
    i = cnt.index(m)
    return [chr(i + 97), m]
`,
  },
  {
    id: "2-3",
    input: "-n -m; r c d; g:board{n,m}; -k; cmds:commands$",
    returns: "any[][]",
    params: [
      { name: "board", desc: "방의 모습. 한 줄이 문자열 하나이고, 가로와 세로는 각각 1 이상 100 이하예요." },
      { name: "r", desc: "시작 칸의 행. 0부터 세요." },
      { name: "c", desc: "시작 칸의 열. 0부터 세요. 시작 칸은 항상 빈칸이에요." },
      { name: "d", desc: "처음 보는 방향. 0 위, 1 오른쪽, 2 아래, 3 왼쪽이에요." },
      { name: "commands", desc: "명령 문자열. 길이는 1 이상 100,000 이하예요." },
    ],
    story: [
      "방 청소 로봇이 격자 모양 방 `board`에 있어요. \".\"은 빈칸, \"#\"은 벽이에요. 로봇은 `r`행 `c`열에서 방향 `d`를 보고 있어요. 방향은 0이 위, 1이 오른쪽, 2가 아래, 3이 왼쪽이고, 행과 열은 0부터 세요.",
      "리모컨 명령 `commands`를 앞에서부터 한 글자씩 실행해요. \"L\"은 왼쪽으로 90도 돌기, \"R\"은 오른쪽으로 90도 돌기, \"F\"는 앞으로 한 칸, \"B\"는 보는 방향은 그대로 두고 뒤로 한 칸이에요. 가려는 칸이 방 밖이거나 벽이면 그 명령은 무시해요.",
      "명령을 모두 실행한 뒤 `[[마지막 행, 마지막 열], [머문 서로 다른 칸의 수]]`를 return 하도록 solution 함수를 완성해 주세요. 시작 칸도 머문 칸이에요.",
    ],
    examples: [
      "(3, 1)에서 위로 가려 하면 (2, 1), 그다음 (1, 1)은 벽이라 무시해요. 끝까지 실행하면 (1, 3)에 있고, 다녀간 칸은 5개예요.",
      "첫 F로 (0, 1), 다음 F로 (0, 2), B로 다시 (0, 1)에 와요. 오른쪽으로 돌아 아래로 가려 하면 벽이에요. 다녀간 칸은 3개예요.",
    ],
    easy: "보드게임 말을 규칙대로 한 칸씩 옮기는 문제예요. 똑똑한 방법은 필요 없고, 규칙을 빠짐없이 옮겨 적으면 돼요.",
    steps: [
      "방향마다 행과 열이 얼마나 바뀌는지 표로 적어요. 위는 행 -1, 오른쪽은 열 +1이에요: `dr = [-1, 0, 1, 0]`, `dc = [0, 1, 0, -1]`",
      "오른쪽으로 돌면 방향 번호가 1 커지고, 왼쪽으로 돌면 1 작아져요. 3 다음은 0이니 `% 4`로 돌려요. 왼쪽은 `(d + 3) % 4`예요.",
      "F와 B는 먼저 갈 칸 `(nr, nc)`를 계산만 해요. 방 안이고 빈칸일 때만 진짜로 옮겨요. B는 부호만 반대예요.",
      "다녀간 칸은 set에 넣어요. set은 같은 칸을 두 번 넣어도 하나로 세요.",
    ],
    mistakes: [
      "방 밖인지 확인하기 전에 `board[nr][nc]`를 보면 에러가 나거나 반대쪽 끝을 봐요.",
    ],
    answer: `def solution(board, r, c, d, commands):
    n, m = len(board), len(board[0])
    dr = [-1, 0, 1, 0]
    dc = [0, 1, 0, -1]
    seen = {(r, c)}
    for ch in commands:
        if ch == "L":
            d = (d + 3) % 4
        elif ch == "R":
            d = (d + 1) % 4
        else:
            s = 1 if ch == "F" else -1
            nr, nc = r + dr[d] * s, c + dc[d] * s
            if 0 <= nr < n and 0 <= nc < m and board[nr][nc] == ".":
                r, c = nr, nc
                seen.add((r, c))
    return [[r, c], [len(seen)]]
`,
  },
  {
    id: "3-1",
    input: "-n -q; a:numbers[n]; queries{q}(ii)",
    returns: "int[]",
    params: [
      { name: "numbers", desc: "정수 리스트. 길이는 1 이상 100,000 이하, 각 수는 -10,000 이상 10,000 이하예요." },
      { name: "queries", desc: "질문 [l, r]의 리스트. 길이는 1 이상 100,000 이하이고 1 ≤ l ≤ r ≤ numbers의 길이예요." },
    ],
    story: [
      "용돈 기입장처럼 수가 차례로 적힌 `numbers`가 있어요. ‘2번째부터 4번째까지 더하면 얼마야?’ 같은 질문이 아주 많이 들어와요.",
      "질문 `[l, r]`이 담긴 `queries`가 주어질 때, 질문마다 l번째부터 r번째까지의 합을 구해 순서대로 리스트에 담아 return 하도록 solution 함수를 완성해 주세요. 번호는 1부터 세요.",
    ],
    examples: [
      "1~5번째 합은 3+1+4+1+5 = 14, 2~4번째 합은 1+4+1 = 6, 3번째 수는 4예요.",
    ],
    easy: "매일 저금통의 ‘지금까지 합계’를 적어 두면, 어느 기간에 모은 돈이든 뺄셈 한 번으로 알 수 있어요.",
    steps: [
      "질문마다 처음부터 더하면 최대 10만 × 10만 = 100억 번이라 시간이 모자라요.",
      "`P[i]`를 ‘앞에서 i개를 더한 값’으로 정하고 미리 한 번만 만들어요. `P[0]`은 0이에요.",
      "l번째부터 r번째까지의 합은 `P[r] - P[l - 1]`이에요. r개의 합에서 필요 없는 앞부분을 빼는 거예요.",
      "질문마다 뺄셈 한 번이면 끝나요. 답을 리스트에 모아 return 해요.",
    ],
    mistakes: [
      "`P[r] - P[l]`로 쓰면 l번째 수가 빠져요. 꼭 `l - 1`이에요.",
    ],
    answer: `def solution(numbers, queries):
    n = len(numbers)
    P = [0] * (n + 1)
    for i in range(n):
        P[i + 1] = P[i] + numbers[i]

    out = []
    for l, r in queries:
        out.append(P[r] - P[l - 1])
    return out
`,
  },
  {
    id: "3-2",
    input: "-n; students{n}(si)",
    returns: "str[]",
    params: [
      { name: "students", desc: "[이름, 점수]의 리스트. 길이는 1 이상 100,000 이하예요. 이름은 알파벳 소문자 1~10자, 점수는 0 이상 100 이하예요." },
    ],
    story: [
      "시험이 끝나고 성적표를 벽에 붙이려고 해요. `students`에는 학생마다 `[이름, 점수]`가 들어 있어요.",
      "점수가 높은 학생부터, 점수가 같으면 이름의 사전 순서로 줄을 세워 이름만 담은 리스트를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "95점 lee가 맨 앞이에요. ahn과 kim은 90점으로 같아서 이름 순서로 ahn이 먼저, 마지막이 70점 park예요.",
    ],
    easy: "줄 세우는 기준이 두 개예요. 첫 번째 기준이 같을 때만 두 번째 기준을 봐요.",
    steps: [
      "파이썬의 정렬은 작은 것부터 세워요. 점수는 큰 것이 먼저여야 하니 `-점수`로 바꿔요. 95는 -95가 되어 앞으로 와요.",
      "`(-점수, 이름)` 쌍으로 정렬하면 점수를 먼저 비교하고, 같을 때만 이름을 비교해요.",
      "정렬이 끝나면 이름만 꺼내 리스트로 만들어요.",
    ],
    mistakes: [
      "`reverse=True`로 뒤집으면 이름 순서까지 거꾸로 돼요.",
    ],
    answer: `def solution(students):
    students.sort(key=lambda s: (-s[1], s[0]))
    return [name for name, score in students]
`,
  },
  {
    id: "3-3",
    input: "-n -m; board{n}(*); queries{m}(iiii)",
    returns: "int[]",
    params: [
      { name: "board", desc: "N행 N열의 표. 1 ≤ N ≤ 500이고, 수는 0 이상 1,000 이하예요." },
      { name: "queries", desc: "질문의 리스트. 길이는 1 이상 100,000 이하이고 x1 ≤ x2, y1 ≤ y2예요." },
    ],
    story: [
      "엑셀 표처럼 수가 채워진 정사각형 표 `board`가 있어요. 마우스로 네모를 그리면 그 안의 합계가 바로 나오게 만들고 싶어요.",
      "질문 `[x1, y1, x2, y2]`는 x1행 y1열부터 x2행 y2열까지의 네모예요. 질문마다 네모 안의 합을 구해 순서대로 담아 return 하도록 solution 함수를 완성해 주세요. 행과 열은 1부터 세요.",
    ],
    examples: [
      "첫 질문은 2~3행, 2~4열이에요. 3+4+5 + 4+5+6 = 27이에요.",
      "네 질문이 모두 한 칸짜리라 그 칸의 수가 답이에요.",
    ],
    easy: "큰 색종이에서 필요 없는 띠 두 개를 잘라 내는데, 겹친 모서리는 두 번 잘렸으니 한 번 돌려주는 문제예요.",
    steps: [
      "`P[i][j]`를 ‘맨 왼쪽 위부터 i행 j열까지 네모의 합’으로 정하고 표를 미리 만들어요.",
      "한 줄을 왼쪽부터 더한 값 `s`에 바로 윗줄까지의 합 `P[i-1][j]`를 더하면 `P[i][j]`가 돼요.",
      "구하려는 네모 = 큰 네모 `P[x2][y2]` - 위쪽 띠 `P[x1-1][y2]` - 왼쪽 띠 `P[x2][y1-1]` + 두 번 뺀 모서리 `P[x1-1][y1-1]`",
      "질문마다 이 식을 한 번 계산해 답에 넣어요.",
    ],
    mistakes: [
      "두 번 빠진 모서리를 다시 더하는 것을 잊기 쉬워요.",
    ],
    answer: `def solution(board, queries):
    n = len(board)
    P = [[0] * (n + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        s = 0
        for j in range(1, n + 1):
            s += board[i - 1][j - 1]
            P[i][j] = P[i - 1][j] + s
    out = []
    for x1, y1, x2, y2 in queries:
        out.append(P[x2][y2] - P[x1 - 1][y2] - P[x2][y1 - 1] + P[x1 - 1][y1 - 1])
    return out
`,
  },
  {
    id: "4-1",
    input: "-n -q; a:numbers[n]; qs:queries[q]",
    returns: "int[]",
    params: [
      { name: "numbers", desc: "정수 리스트. 길이는 1 이상 100,000 이하, 각 수의 절댓값은 10억 이하예요." },
      { name: "queries", desc: "질문 x의 리스트. 길이는 1 이상 100,000 이하, 각 수의 절댓값은 10억 이하예요." },
    ],
    story: [
      "상품 가격이 뒤죽박죽 적힌 `numbers`가 있어요. 손님들이 ‘x원 이하인 상품은 몇 개예요?’라고 계속 물어봐요.",
      "질문이 담긴 `queries`의 각 x마다 x 이하인 수의 개수를 구해, 순서대로 담아 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "정렬하면 [1, 3, 3, 5, 8]이에요. 3 이하는 3개, 0 이하는 0개, 10 이하는 5개, 4 이하는 3개예요.",
    ],
    easy: "가나다순으로 꽂힌 책장에서 가운데를 펼쳐 ‘더 앞인지 뒤인지’만 보며 반씩 좁히는 방법이에요.",
    steps: [
      "먼저 `numbers`를 작은 것부터 정렬해요. 그러면 x 이하인 수는 모두 앞쪽에 모여요.",
      "앞에서부터 몇 개까지가 x 이하인지, 그 경계만 찾으면 개수가 나와요.",
      "경계는 반씩 좁혀 찾아요. 10만 개라도 17번이면 돼요. 파이썬의 `bisect_right(numbers, x)`가 이 일을 해 줘요.",
      "질문마다 구한 값을 리스트에 담아 return 해요.",
    ],
    mistakes: [
      "`bisect_left`는 x와 같은 수를 세지 않아요. ‘이하’에는 `bisect_right`를 써요.",
    ],
    answer: `from bisect import bisect_right

def solution(numbers, queries):
    numbers = sorted(numbers)
    return [bisect_right(numbers, x) for x in queries]
`,
  },
  {
    id: "4-2",
    input: "-n k; a:cables[n]",
    returns: "int",
    params: [
      { name: "cables", desc: "케이블 길이의 리스트. 길이는 1 이상 100,000 이하, 각 케이블은 1 이상 10억 이하예요." },
      { name: "k", desc: "필요한 개수. 1 이상 10억 이하예요." },
    ],
    story: [
      "길이가 제각각인 케이블 `cables`를 잘라 똑같은 길이의 케이블을 `k`개 이상 만들려고 해요. 자르고 남은 자투리는 버리고, 케이블끼리 이어 붙일 수는 없어요.",
      "만들 수 있는 가장 긴 길이(정수)를 return 하도록 solution 함수를 완성해 주세요. 길이 1로 잘라도 `k`개가 안 되면 0을 return 해요.",
    ],
    examples: [
      "200으로 자르면 4 + 3 + 2 + 2 = 11개예요. 201로 자르면 10개뿐이라 200이 가장 길어요.",
      "길이 1로 잘라도 7개라 10개를 만들 수 없어요.",
    ],
    easy: "숫자 맞히기 놀이예요. ‘이 길이로 k개가 나와?’라고 묻고, 되면 더 길게, 안 되면 더 짧게 불러요.",
    steps: [
      "길이를 하나 정하면 몇 개가 나오는지는 쉬워요. 케이블마다 `x // 길이`를 더하면 돼요.",
      "길이가 길어질수록 개수는 줄기만 해요. 그래서 ‘된다’와 ‘안 된다’의 경계가 딱 하나 있어요.",
      "1부터 가장 긴 케이블까지를 후보로 두고 가운데 값 `mid`를 시험해요.",
      "k개 이상이면 `mid`를 답으로 적어 두고 더 긴 쪽을, 아니면 더 짧은 쪽을 봐요. 후보가 없어지면 끝이에요.",
    ],
    mistakes: [
      "0부터 시작하면 0으로 나누는 에러가 날 수 있어요. 1부터 시작해요.",
    ],
    answer: `def solution(cables, k):
    lo, hi, ans = 1, max(cables), 0
    while lo <= hi:
        mid = (lo + hi) // 2
        if sum(x // mid for x in cables) >= k:
            ans = mid
            lo = mid + 1
        else:
            hi = mid - 1
    return ans
`,
  },
  {
    id: "5-1",
    input: "-t; @t; s$",
    returns: "bool",
    params: [
      { name: "s", desc: "괄호로만 된 문자열. 길이는 1 이상 100,000 이하예요." },
    ],
    story: [
      "코드 편집기는 괄호 짝이 안 맞으면 빨간 줄을 그어 줘요. 그 기능을 만들어 봐요.",
      "괄호 (, ), [, ], {, }로만 된 문자열 `s`가 주어져요. 모든 괄호가 같은 모양끼리 올바른 순서로 닫히면 True를, 아니면 False를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "([]{})는 안쪽부터 잘 닫혀 True예요. ([)]는 [를 닫기 전에 )가 와서 False, ((는 닫히지 않아 False, }{는 닫는 괄호가 먼저 와서 False예요.",
    ],
    easy: "접시 쌓기예요. 가장 나중에 올린 접시부터 치울 수 있듯, 가장 나중에 연 괄호부터 닫아야 해요.",
    steps: [
      "빈 리스트 `st`를 접시 더미로 써요. 여는 괄호를 만나면 위에 올려요(`append`).",
      "닫는 괄호를 만나면 맨 위 것을 꺼내(`pop`) 같은 모양인지 확인해요.",
      "더미가 비었는데 닫는 괄호가 왔거나 모양이 다르면 바로 False예요.",
      "끝까지 갔을 때 더미가 비어 있어야 해요. 남아 있으면 안 닫힌 괄호가 있는 거예요.",
    ],
    mistakes: [
      "마지막에 더미가 비었는지 확인하지 않으면 ((를 맞다고 해요.",
    ],
    answer: `def solution(s):
    pair = {")": "(", "]": "[", "}": "{"}
    st = []
    for ch in s:
        if ch in "([{":
            st.append(ch)
        elif not st or st.pop() != pair[ch]:
            return False
    return not st
`,
  },
  {
    id: "5-2",
    input: "-n k; a:numbers[n]",
    returns: "int",
    params: [
      { name: "numbers", desc: "정수 리스트. 길이는 1 이상 100,000 이하, 각 수의 절댓값은 10억 이하예요." },
      { name: "k", desc: "목표 합. 절댓값은 10억 이하예요." },
    ],
    story: [
      "숫자 카드가 한 줄로 놓여 있어요. 두 장을 골라 합이 정확히 `k`가 되는 짝이 몇 쌍인지 궁금해요.",
      "서로 다른 두 위치를 골라 `numbers`의 두 수를 더한 값이 `k`가 되는 쌍의 개수를 return 하도록 solution 함수를 완성해 주세요. 값이 같아도 위치가 다르면 다른 카드예요.",
    ],
    examples: [
      "1 + 5 = 6, 3 + 3 = 6으로 두 쌍이에요.",
      "1이 네 개라 두 개를 고르는 방법이 6가지예요.",
    ],
    easy: "파티에서 손님이 들어올 때마다 ‘내 짝이 이미 와 있나?’ 하고 명단을 확인하는 것과 같아요.",
    steps: [
      "두 장씩 모두 짝지으면 약 50억 번이라 너무 느려요.",
      "지금 보는 수가 x라면 필요한 짝은 `k - x` 하나로 정해져요.",
      "앞에서 본 수가 각각 몇 번 나왔는지 딕셔너리 `cnt`에 적어 둬요. `cnt.get(k - x, 0)`이 지금 만들 수 있는 짝의 수예요.",
      "답에 더한 다음, x를 `cnt`에 적고 다음 수로 가요.",
    ],
    mistakes: [
      "x를 먼저 적고 나서 세면 자기 자신과 짝이 돼요. 먼저 세고 나중에 적어요.",
    ],
    answer: `def solution(numbers, k):
    cnt = {}
    ans = 0
    for x in numbers:
        ans += cnt.get(k - x, 0)
        cnt[x] = cnt.get(x, 0) + 1
    return ans
`,
  },
  {
    id: "5-3",
    input: "-n; a:numbers[n]",
    returns: "int[]",
    params: [
      { name: "numbers", desc: "자연수 리스트. 길이는 1 이상 500,000 이하, 각 수는 1 이상 1,000,000 이하예요." },
    ],
    story: [
      "키가 다른 사람들이 한 줄로 서서 오른쪽을 보고 있어요. 각자 자기보다 큰 사람 중 가장 먼저 보이는 사람은 누구일까요?",
      "`numbers`의 각 수마다, 오른쪽에 있으면서 자기보다 큰 수 중 가장 가까운 수를 구해 리스트로 return 하도록 solution 함수를 완성해 주세요. 그런 수가 없으면 -1이에요.",
    ],
    examples: [
      "3의 오른쪽에서 처음 만나는 큰 수는 5예요. 5와 2는 7을 만나고, 7보다 큰 수는 없어서 -1이에요.",
      "9보다 큰 수는 없어요. 5와 4는 둘 다 8을 만나요.",
    ],
    easy: "답을 못 찾은 사람들이 대기실에서 기다리다가, 자기보다 큰 사람이 오면 답을 적고 나가는 거예요.",
    steps: [
      "수마다 오른쪽을 끝까지 훑으면 최대 1,250억 번이라 안 돼요.",
      "아직 답을 못 찾은 위치를 `stack`에 쌓아 두고 왼쪽부터 한 번만 훑어요.",
      "새 수 x가 왔을 때 대기실 맨 위 사람이 x보다 작으면, 그 사람의 답은 x예요. 꺼내서 적고 다음 사람도 확인해요.",
      "다 내보낸 뒤 자기 위치를 대기실에 넣어요. 끝까지 남은 사람은 처음에 적어 둔 -1 그대로예요.",
    ],
    mistakes: [
      "stack에는 값이 아니라 위치(번호)를 넣어야 어디에 답을 적을지 알 수 있어요.",
    ],
    answer: `def solution(numbers):
    n = len(numbers)
    ans = [-1] * n
    stack = []
    for i, x in enumerate(numbers):
        while stack and numbers[stack[-1]] < x:
            ans[stack.pop()] = x
        stack.append(i)
    return ans
`,
  },
  {
    id: "6-1",
    input: "-n S:target; a:numbers[n]",
    returns: "int",
    params: [
      { name: "numbers", desc: "정수 리스트. 길이는 1 이상 18 이하, 각 수의 절댓값은 100,000 이하예요." },
      { name: "target", desc: "목표 합. 절댓값은 1,000,000 이하예요." },
    ],
    story: [
      "간식마다 점수가 붙어 있어요. 마이너스 점수인 간식도 있어요. 하나 이상 골라 점수 합을 딱 `target`으로 맞추는 방법이 몇 가지인지 세어 봐요.",
      "`numbers`에서 하나 이상 고른 수의 합이 `target`이 되는 경우의 수를 return 하도록 solution 함수를 완성해 주세요. 값이 같아도 위치가 다르면 다른 것으로 세요.",
    ],
    examples: [
      "-3, -2, 5를 고르면 합이 0이에요. 이 방법 하나뿐이에요.",
      "[3]과 [1, 2]로 두 가지예요.",
    ],
    easy: "간식 앞에서 ‘담을까, 말까’를 하나씩 정하는 문제예요. 갈림길을 전부 가 보면 돼요.",
    steps: [
      "수가 많아야 18개예요. 담는다/안 담는다 두 갈래니까 최대 2의 18제곱, 약 26만 가지라 전부 해 봐도 돼요.",
      "`go(i, s)`를 ‘i번째 수를 정할 차례이고 지금까지 합이 s’라고 정해요.",
      "갈림길마다 담는 경우 `go(i + 1, s + numbers[i])`와 안 담는 경우 `go(i + 1, s)`를 둘 다 가요.",
      "끝까지 정했을 때 합이 `target`이면 하나 세요.",
      "하나도 안 고른 경우의 합은 0이에요. `target`이 0이면 그 한 가지를 빼요.",
    ],
    mistakes: [
      "`target`이 0일 때 빈 선택을 빼는 것을 잊기 쉬워요.",
    ],
    answer: `def solution(numbers, target):
    n = len(numbers)
    ans = 0

    def go(i, s):
        nonlocal ans
        if i == n:
            if s == target:
                ans += 1
            return
        go(i + 1, s + numbers[i])
        go(i + 1, s)

    go(0, 0)
    if target == 0:
        ans -= 1
    return ans
`,
  },
  {
    id: "6-2",
    input: "n",
    returns: "int",
    params: [
      { name: "n", desc: "체스판 한 변의 길이. 1 이상 10 이하예요." },
    ],
    story: [
      "체스의 퀸은 가로, 세로, 대각선으로 몇 칸이든 갈 수 있어요. 서로 잡을 수 없게 퀸을 놓는 유명한 퍼즐이에요.",
      "`n` × `n` 체스판에 퀸 `n`개를 서로 공격할 수 없게 놓는 방법의 수를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "4 × 4에서는 놓는 방법이 2가지예요. 첫 줄의 2번째나 3번째 칸에서 시작하는 배치예요.",
      "한 칸에 퀸 하나를 놓는 방법은 1가지예요.",
    ],
    easy: "자리 배치를 하다가 싸울 자리라면 바로 지우고 다른 자리를 시도하는 거예요. 이런 방법을 백트래킹이라고 해요.",
    steps: [
      "한 줄에 퀸은 하나씩만 놓을 수 있어요. 그래서 0번 줄부터 ‘이 줄에서는 어느 열에 놓을까’만 정해요.",
      "이미 쓴 열을 `col`에 표시해요. 대각선은 규칙이 있어요. ↙ 방향은 행 + 열이 같고, ↘ 방향은 행 - 열이 같아요.",
      "세 가지 모두 비어 있으면 놓고(표시), 다음 줄로 가요.",
      "돌아오면 표시를 지우고 다음 칸을 시도해요. 마지막 줄까지 놓았으면 하나 세요.",
    ],
    mistakes: [
      "돌아온 뒤 표시를 지우지 않으면 다음 시도가 막혀 버려요.",
    ],
    answer: `def solution(n):
    col = [False] * n
    d1 = [False] * (2 * n)
    d2 = [False] * (2 * n)
    cnt = 0

    def go(r):
        nonlocal cnt
        if r == n:
            cnt += 1
            return
        for c in range(n):
            if col[c] or d1[r + c] or d2[r - c + n - 1]:
                continue
            col[c] = d1[r + c] = d2[r - c + n - 1] = True
            go(r + 1)
            col[c] = d1[r + c] = d2[r - c + n - 1] = False

    go(0)
    return cnt
`,
  },
  {
    id: "6-3",
    input: "-n; g:image{n}",
    returns: "str",
    params: [
      { name: "image", desc: "사진의 한 줄이 문자열 하나예요. 가로와 세로는 같고 1, 2, 4, …, 64 중 하나예요." },
    ],
    story: [
      "흑백 사진을 작게 저장하는 방법이에요. 네모 전체가 같은 색이면 숫자 하나로 줄이고, 섞여 있으면 네 조각으로 나눠 조각마다 같은 일을 되풀이해요.",
      "0과 1로 된 사진 `image`를 압축해요. 전체가 0이면 \"0\", 전체가 1이면 \"1\"이에요. 섞여 있으면 왼쪽 위, 오른쪽 위, 왼쪽 아래, 오른쪽 아래 순서로 압축한 결과를 괄호 ( ) 안에 이어 써요. 압축 결과를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "왼쪽 위 조각은 (110(0101)), 오른쪽 위는 (0010), 왼쪽 아래는 1, 오른쪽 아래는 (0001)이에요. 이것을 괄호로 묶어요.",
      "전부 0이라 0 하나로 줄어요.",
    ],
    easy: "큰 피자를 네 조각으로 자르고, 조각이 아직 섞여 있으면 그 조각을 또 네 조각으로 자르는 거예요.",
    steps: [
      "`go(r, c, size)`를 ‘(r, c)에서 시작하는 한 변 size인 네모를 압축한다’고 정해요.",
      "네모 안이 모두 같은 글자면 그 글자를 적고 끝내요.",
      "섞여 있으면 \"(\"를 적고, 반으로 줄인 네모 네 개를 순서대로 `go`에 맡긴 뒤 \")\"를 적어요.",
      "적어 둔 글자들을 `\"\".join(out)`으로 이어 return 해요.",
    ],
    mistakes: [
      "네 조각의 순서(왼쪽 위 → 오른쪽 위 → 왼쪽 아래 → 오른쪽 아래)를 바꾸면 틀려요.",
    ],
    answer: `def solution(image):
    n = len(image)
    out = []

    def go(r, c, size):
        first = image[r][c]
        if all(image[i][c:c + size] == first * size for i in range(r, r + size)):
            out.append(first)
            return
        h = size // 2
        out.append("(")
        go(r, c, h)
        go(r, c + h, h)
        go(r + h, c, h)
        go(r + h, c + h, h)
        out.append(")")

    go(0, 0, n)
    return "".join(out)
`,
  },
  {
    id: "7-1",
    input: "-n; ms:meetings{n}(ii)",
    returns: "int",
    params: [
      { name: "meetings", desc: "[시작, 끝]의 리스트. 길이는 1 이상 100,000 이하이고 0 ≤ 시작 ≤ 끝 ≤ 10억이에요." },
    ],
    story: [
      "회의실은 하나인데 쓰고 싶은 팀이 많아요. 되도록 많은 회의를 열어 주고 싶어요.",
      "회의마다 `[시작 시각, 끝나는 시각]`이 담긴 `meetings`가 주어질 때, 겹치지 않게 열 수 있는 회의의 최대 개수를 return 하도록 solution 함수를 완성해 주세요. 한 회의가 끝나는 시각에 다음 회의를 바로 시작할 수 있어요. 시작과 끝이 같은 회의도 있어요.",
    ],
    examples: [
      "(1, 4), (5, 7), (8, 9)를 열면 3개예요.",
      "(1, 2), (2, 2), (2, 3) 순서로 모두 열 수 있어요.",
    ],
    easy: "뷔페에서 빨리 먹을 수 있는 것부터 먹으면 더 많이 먹을 수 있는 것과 같아요. 빨리 끝나는 회의부터 골라요.",
    steps: [
      "일찍 끝나는 회의를 고를수록 뒤에 남는 시간이 많아요. 그래서 끝나는 시각이 빠른 순서로 정렬해요.",
      "끝나는 시각이 같으면 시작이 빠른 것부터 봐요. (1, 2)와 (2, 2)를 둘 다 열기 위해서예요.",
      "`end`에 마지막 회의가 끝난 시각을 적어 두고, 시작 시각이 `end` 이상인 회의만 골라 개수를 늘려요.",
    ],
    mistakes: [
      "시작이 빠른 순서로 고르면 아주 긴 회의 하나가 하루를 다 차지할 수 있어요.",
    ],
    answer: `def solution(meetings):
    meetings.sort(key=lambda x: (x[1], x[0]))
    end = cnt = 0
    for s, e in meetings:
        if s >= end:
            cnt += 1
            end = e
    return cnt
`,
  },
  {
    id: "7-2",
    input: "-n S:target; a:numbers[n]",
    returns: "int",
    params: [
      { name: "numbers", desc: "자연수 리스트. 길이는 1 이상 100,000 이하, 각 수는 1 이상 10,000 이하예요." },
      { name: "target", desc: "목표 합. 1 이상 10억 이하예요." },
    ],
    story: [
      "매일 걸은 걸음 수처럼 양수가 차례로 적힌 `numbers`가 있어요. 며칠만 이어서 모으면 목표 `target`을 채울 수 있을까요?",
      "연속한 구간의 합이 `target` 이상이 되는 것 중 가장 짧은 구간의 길이를 return 하도록 solution 함수를 완성해 주세요. 그런 구간이 없으면 0을 return 해요.",
    ],
    examples: [
      "5 + 10 = 15이므로 길이 2인 구간으로 목표를 채울 수 있어요.",
      "전부 더해도 6이라 100이 안 돼요.",
    ],
    easy: "늘었다 줄었다 하는 고무줄이에요. 모자라면 오른쪽을 늘리고, 충분하면 왼쪽을 줄여요.",
    steps: [
      "구간의 왼쪽 끝 `l`과 오른쪽 끝 `r`, 그리고 지금 구간의 합 `total`만 들고 다녀요.",
      "오른쪽 끝을 한 칸 늘릴 때마다 그 수를 `total`에 더해요.",
      "합이 목표 이상인 동안에는 길이를 기록하고, 왼쪽 수를 빼며 한 칸 줄여요. 더 짧은 구간이 있는지 보는 거예요.",
      "두 끝은 오른쪽으로만 가니 전체를 두 번 훑는 정도로 끝나요. 한 번도 기록하지 못했으면 0이에요.",
    ],
    mistakes: [
      "합이 충분할 때 한 번만 줄이면 안 돼요. `if`가 아니라 `while`로 끝까지 줄여요.",
    ],
    answer: `def solution(numbers, target):
    n = len(numbers)
    best = n + 1
    l = total = 0
    for r in range(n):
        total += numbers[r]
        while total >= target:
            best = min(best, r - l + 1)
            total -= numbers[l]
            l += 1
    return best if best <= n else 0
`,
  },
  {
    id: "7-3",
    input: "-n; lectures{n}(ii)",
    returns: "int",
    params: [
      { name: "lectures", desc: "[시작, 끝]의 리스트. 길이는 1 이상 200,000 이하이고 0 ≤ 시작 < 끝 ≤ 10억이에요." },
    ],
    story: [
      "학교에서 모든 강의를 빠짐없이 열어야 해요. 강의실은 몇 개나 필요할까요?",
      "강의마다 `[시작 시각, 끝나는 시각]`이 담긴 `lectures`가 주어질 때, 필요한 강의실의 최소 개수를 return 하도록 solution 함수를 완성해 주세요. 한 강의가 끝나는 시각에 같은 강의실에서 다음 강의를 시작할 수 있어요.",
    ],
    examples: [
      "(1, 3)이 끝난 방에서 (3, 5)를 열고, (2, 4)는 다른 방에서 열어요. 2개면 돼요.",
      "시각 2와 3 사이에 (1, 3), (2, 4), (2, 7)이 함께 열려서 3개가 필요해요.",
    ],
    easy: "식당 자리 안내와 같아요. 손님이 오면 가장 먼저 비는 자리를 보고, 비었으면 앉히고 아니면 새 자리를 만들어요.",
    steps: [
      "강의를 시작이 빠른 순서로 정렬해 하나씩 배정해요.",
      "강의실마다 ‘끝나는 시각’을 적어 둬요. 새 강의가 오면 그중 가장 빨리 끝나는 방만 확인하면 돼요.",
      "가장 작은 값을 빨리 꺼내는 도구가 힙(`heapq`)이에요. `rooms[0]`이 가장 빨리 비는 시각이에요.",
      "그 방이 이미 비었으면 끝나는 시각만 새 강의로 바꾸고(`heapreplace`), 아니면 방을 하나 추가해요(`heappush`).",
      "마지막에 남은 방의 수가 답이에요.",
    ],
    mistakes: [
      "끝나는 시각과 시작 시각이 같아도 이어서 쓸 수 있으니 `<`가 아니라 `<=`예요.",
    ],
    answer: `import heapq

def solution(lectures):
    lectures.sort()
    rooms = []  # 강의실마다 끝나는 시각
    for start, end in lectures:
        if rooms and rooms[0] <= start:
            heapq.heapreplace(rooms, end)
        else:
            heapq.heappush(rooms, end)
    return len(rooms)
`,
  },
  {
    id: "8-1",
    input: "-R -C; g:maps{R,C}",
    returns: "int",
    params: [
      { name: "maps", desc: "미로의 한 줄이 문자열 하나예요. 가로와 세로는 각각 1 이상 300 이하예요." },
    ],
    story: [
      "미로 맨 왼쪽 위에서 출발해 맨 오른쪽 아래로 나가야 해요. \"1\"은 지나갈 수 있는 칸, \"0\"은 벽이고, 위·아래·왼쪽·오른쪽으로 한 칸씩 움직여요.",
      "지나는 칸 수의 최솟값을 return 하도록 solution 함수를 완성해 주세요. 시작 칸과 도착 칸도 세고, 도착할 수 없으면 -1을 return 해요.",
    ],
    examples: [
      "벽을 피해 가장 빨리 가면 15칸을 지나요.",
      "두 \"1\"이 대각선으로만 닿아 있어 갈 수 없어요.",
    ],
    easy: "연못에 돌을 던지면 물결이 한 칸씩 퍼져요. 물결이 도착 칸에 처음 닿은 순간이 가장 빠른 길이에요.",
    steps: [
      "이 방법을 BFS(너비 우선 탐색)라고 해요. 가까운 칸부터 차례로 방문해요.",
      "줄 서기 도구 `deque`에 시작 칸을 넣고, 앞에서 하나씩 꺼내 상하좌우 칸을 살펴봐요.",
      "미로 안이고, 길이고, 처음 가는 칸이면 거리를 ‘지금 거리 + 1’로 적고 줄 뒤에 세워요.",
      "거리표를 -1로 채워 두면 ‘아직 안 간 칸’ 표시로도 쓸 수 있고, 끝까지 못 간 칸은 저절로 -1이에요.",
    ],
    mistakes: [
      "줄에 넣을 때 바로 거리를 적어야 해요. 꺼낼 때 적으면 같은 칸이 여러 번 들어가 느려져요.",
    ],
    answer: `from collections import deque

def solution(maps):
    R, C = len(maps), len(maps[0])
    dist = [[-1] * C for _ in range(R)]
    if maps[0][0] == "1":
        dist[0][0] = 1
        q = deque([(0, 0)])
        while q:
            r, c = q.popleft()
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < R and 0 <= nc < C and maps[nr][nc] == "1" and dist[nr][nc] == -1:
                    dist[nr][nc] = dist[r][c] + 1
                    q.append((nr, nc))
    return dist[R - 1][C - 1]
`,
  },
  {
    id: "8-2",
    input: "-R -C; g:maps{R,C}",
    returns: "int[]",
    params: [
      { name: "maps", desc: "지도의 한 줄이 문자열 하나예요. 가로와 세로는 각각 1 이상 300 이하예요." },
    ],
    story: [
      "하늘에서 바다를 내려다봐요. \"1\"은 땅, \"0\"은 바다이고, 상하좌우로 이어진 땅은 하나의 섬이에요.",
      "`[섬의 개수, 가장 큰 섬의 칸 수]`를 return 하도록 solution 함수를 완성해 주세요. 섬이 없으면 [0, 0]이에요.",
    ],
    examples: [
      "왼쪽 위 4칸, 오른쪽 3칸, 왼쪽 아래 1칸으로 섬이 3개이고 가장 큰 것은 4칸이에요.",
      "땅이 없어서 [0, 0]이에요.",
    ],
    easy: "땅 한 칸에 물감을 떨어뜨려 이어진 땅을 모두 칠하는 놀이예요. 물감을 떨어뜨린 횟수가 섬의 개수예요.",
    steps: [
      "지도를 한 칸씩 훑다가 아직 안 칠한 땅을 만나면 새 섬이에요. 개수를 1 늘려요.",
      "그 칸에서 시작해 이어진 땅을 모두 찾아 칠해요. 갈 칸을 리스트 `st`에 모아 두고 하나씩 꺼내면 돼요.",
      "꺼낼 때마다 `size`를 1 늘리면 섬의 크기가 나와요.",
      "섬 하나를 다 칠하면 가장 큰 크기 `best`와 비교해요.",
    ],
    mistakes: [
      "칠했다는 표시는 넣을 때 바로 해야 같은 칸을 두 번 세지 않아요.",
    ],
    answer: `def solution(maps):
    R, C = len(maps), len(maps[0])
    seen = [[False] * C for _ in range(R)]
    cnt = best = 0
    for i in range(R):
        for j in range(C):
            if maps[i][j] == "1" and not seen[i][j]:
                cnt += 1
                seen[i][j] = True
                st = [(i, j)]
                size = 0
                while st:
                    r, c = st.pop()
                    size += 1
                    for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                        if 0 <= nr < R and 0 <= nc < C and maps[nr][nc] == "1" and not seen[nr][nc]:
                            seen[nr][nc] = True
                            st.append((nr, nc))
                best = max(best, size)
    return [cnt, best]
`,
  },
  {
    id: "8-3",
    input: "-m -n; g:box{n,m}(*)",
    returns: "int",
    params: [
      { name: "box", desc: "상자의 칸. 가로와 세로는 각각 2 이상 500 이하이고, 익은 토마토가 하나 이상 있어요." },
    ],
    story: [
      "상자에 토마토가 있어요. 익은 토마토 옆(상하좌우)에 있는 안 익은 토마토는 하루가 지나면 익어요. `box`에서 1은 익은 토마토, 0은 안 익은 토마토, -1은 빈칸이에요.",
      "토마토가 모두 익는 데 걸리는 최소 날짜를 return 하도록 solution 함수를 완성해 주세요. 처음부터 다 익었으면 0, 끝까지 다 익지 못하면 -1이에요.",
    ],
    examples: [
      "오른쪽 아래 하나에서 시작해 맨 왼쪽 위까지 8일이 걸려요.",
      "왼쪽 위 토마토가 빈칸으로 막혀 있어 익을 수 없어요.",
    ],
    easy: "소문이 퍼지는 것과 같아요. 처음에 소문을 아는 사람이 여럿이면 여러 곳에서 동시에 퍼져요.",
    steps: [
      "물결처럼 퍼지니 BFS예요. 시작점이 여러 개니까 익은 토마토를 처음에 전부 줄(`deque`)에 넣어요.",
      "하나씩 꺼내 상하좌우의 안 익은 토마토(0)를 ‘내 값 + 1’로 바꾸고 줄에 넣어요. 값이 곧 날짜예요.",
      "줄이 비었는데 0이 남아 있으면 -1이에요.",
      "처음 익은 토마토가 1에서 시작했으니, 가장 큰 값에서 1을 빼면 걸린 날짜예요.",
    ],
    mistakes: [
      "익은 토마토마다 BFS를 따로 돌리면 너무 느리고 동시에 퍼지는 것도 표현하지 못해요.",
    ],
    answer: `from collections import deque

def solution(box):
    n, m = len(box), len(box[0])
    q = deque((i, j) for i in range(n) for j in range(m) if box[i][j] == 1)
    while q:
        r, c = q.popleft()
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < n and 0 <= nc < m and box[nr][nc] == 0:
                box[nr][nc] = box[r][c] + 1
                q.append((nr, nc))
    if any(0 in row for row in box):
        return -1
    return max(map(max, box)) - 1
`,
  },
  {
    id: "8-4",
    input: "-n -m; g:maps{n,m}",
    returns: "int",
    params: [
      { name: "maps", desc: "지도의 한 줄이 문자열 하나예요. 가로와 세로는 각각 1 이상 300 이하이고, 시작과 도착 칸은 항상 \"0\"이에요." },
    ],
    story: [
      "미로를 탈출하는데 손에 망치가 하나 있어요. 벽을 딱 한 번 부술 수 있어요. \"0\"은 길, \"1\"은 벽이에요.",
      "맨 왼쪽 위에서 맨 오른쪽 아래까지 상하좌우로 움직일 때, 지나는 칸 수의 최솟값을 return 하도록 solution 함수를 완성해 주세요. 시작 칸과 도착 칸도 세고, 벽은 안 부숴도 돼요. 갈 수 없으면 -1이에요.",
    ],
    examples: [
      "벽 하나를 부수면 15칸 만에 도착해요.",
      "벽을 두 개 이상 부숴야 해서 갈 수 없어요.",
    ],
    easy: "같은 미로가 1층과 2층에 있다고 생각해요. 망치를 쓰면 1층에서 2층으로 올라가고, 다시 내려오지 못해요.",
    steps: [
      "가장 짧은 길이니 BFS예요. 그런데 같은 칸이라도 ‘망치가 있는 나’와 ‘쓴 나’는 앞으로 갈 수 있는 곳이 달라요.",
      "그래서 거리표를 두 장 만들어요. `dist[0]`은 아직 안 부순 상태, `dist[1]`은 이미 부순 상태예요.",
      "옆 칸이 길이면 같은 표에서 이어 가요. 벽인데 아직 망치가 있으면 `dist[1]` 쪽으로 넘어가요.",
      "도착 칸을 처음 꺼냈을 때의 거리가 답이에요.",
    ],
    mistakes: [
      "방문 표시를 한 장만 쓰면, 망치를 먼저 쓴 길이 안 쓴 길을 막아 버려요.",
    ],
    answer: `from collections import deque

def solution(maps):
    n, m = len(maps), len(maps[0])
    dist = [[[0] * m for _ in range(n)] for _ in range(2)]
    dist[0][0][0] = 1
    q = deque([(0, 0, 0)])
    ans = -1
    while q:
        r, c, b = q.popleft()
        if r == n - 1 and c == m - 1:
            ans = dist[b][r][c]
            break
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < n and 0 <= nc < m:
                if maps[nr][nc] == "0" and not dist[b][nr][nc]:
                    dist[b][nr][nc] = dist[b][r][c] + 1
                    q.append((nr, nc, b))
                elif maps[nr][nc] == "1" and b == 0 and not dist[1][nr][nc]:
                    dist[1][nr][nc] = dist[0][r][c] + 1
                    q.append((nr, nc, 1))
    return ans
`,
  },
  {
    id: "9-1",
    input: "-n; c:cost[n]",
    returns: "int",
    params: [
      { name: "cost", desc: "계단 요금의 리스트. 길이는 1 이상 100,000 이하, 각 요금은 0 이상 10,000 이하예요." },
    ],
    story: [
      "돈을 내야 밟을 수 있는 계단이 있어요. 바닥에서 출발해 한 번에 한 칸이나 두 칸씩 올라가고, 맨 위 계단은 꼭 밟아야 해요.",
      "첫 번째 계단부터 차례로 요금이 담긴 `cost`가 주어질 때, 맨 위 계단까지 오르는 데 드는 최소 비용을 return 하도록 solution 함수를 완성해 주세요. 밟은 계단의 요금만 내요.",
    ],
    examples: [
      "1번(3) → 3번(2) → 5번(1)을 밟으면 3 + 2 + 1 = 6이에요.",
      "계단이 하나뿐이라 그 요금을 내요.",
    ],
    easy: "앞 계단까지의 가장 싼 값을 메모해 두면, 다음 계단은 메모 두 개만 비교하면 돼요. 이것이 DP예요.",
    steps: [
      "`dp[i]`를 ‘i번 계단을 밟았을 때 지금까지 낸 돈의 최솟값’으로 정해요.",
      "i번 계단에는 바로 아래(i-1)나 두 칸 아래(i-2)에서만 올 수 있어요.",
      "둘 중 싼 쪽에서 와서 지금 요금을 내요: `dp[i] = c[i] + min(dp[i-1], dp[i-2])`",
      "바닥은 0원, 1번 계단은 그 요금으로 시작해 차례로 채우면 마지막 값이 답이에요.",
    ],
    mistakes: [
      "눈앞의 싼 계단만 고르면(그리디) 전체로는 더 비쌀 수 있어요.",
    ],
    answer: `def solution(cost):
    n = len(cost)
    c = [0] + cost  # 바닥은 0원, c[1]이 첫 번째 계단
    dp = [0] * (n + 1)
    dp[1] = c[1]
    for i in range(2, n + 1):
        dp[i] = c[i] + min(dp[i - 1], dp[i - 2])
    return dp[n]
`,
  },
  {
    id: "9-2",
    input: "-n W:limit; items{n}(ii)",
    returns: "int",
    params: [
      { name: "items", desc: "[무게, 가치]의 리스트. 길이는 1 이상 100 이하이고, 무게는 1 이상 5,000 이하, 가치는 0 이상 1,000 이하예요." },
      { name: "limit", desc: "담을 수 있는 최대 무게. 1 이상 5,000 이하예요." },
    ],
    story: [
      "여행 가방에는 무게 `limit`까지만 담을 수 있어요. 어떤 물건을 챙겨야 가장 값지게 떠날 수 있을까요?",
      "물건마다 `[무게, 가치]`가 담긴 `items`가 주어질 때, 담은 물건의 가치 합의 최댓값을 return 하도록 solution 함수를 완성해 주세요. 물건은 하나씩만 있고 쪼갤 수 없어요.",
    ],
    examples: [
      "무게 4(가치 8)와 무게 3(가치 6)을 담으면 무게 7에 가치 14예요.",
    ],
    easy: "무게 한도가 0, 1, 2, …인 가방을 모두 늘어놓고, 물건을 하나씩 보여 주며 ‘넣는 게 이득이야?’라고 묻는 거예요.",
    steps: [
      "`dp[w]`를 ‘한도가 w인 가방에 담을 수 있는 최대 가치’로 정하고 0으로 시작해요.",
      "물건 하나를 볼 때 선택은 둘이에요. 안 넣으면 그대로, 넣으면 `dp[w - 무게] + 가치`예요. 큰 쪽을 적어요.",
      "한도가 큰 가방부터 거꾸로 고쳐요. 작은 쪽부터 고치면 같은 물건을 두 번 넣게 돼요.",
      "물건을 다 보고 나면 `dp[limit]`이 답이에요.",
    ],
    mistakes: [
      "가격 대비 무게가 좋은 것부터 담는 방법은 틀릴 수 있어요. 남는 무게가 생기기 때문이에요.",
    ],
    answer: `def solution(items, limit):
    dp = [0] * (limit + 1)
    for wt, v in items:
        for w in range(limit, wt - 1, -1):
            if dp[w - wt] + v > dp[w]:
                dp[w] = dp[w - wt] + v
    return dp[limit]
`,
  },
  {
    id: "9-3",
    input: "a:str1$; b:str2$",
    returns: "int",
    params: [
      { name: "str1", desc: "알파벳 대문자로 된 문자열. 길이는 1 이상 1,000 이하예요." },
      { name: "str2", desc: "알파벳 대문자로 된 문자열. 길이는 1 이상 1,000 이하예요." },
    ],
    story: [
      "두 사람의 하루 기록을 비교해, 순서를 지키면서 겹치는 부분이 얼마나 긴지 알아봐요. 글자가 붙어 있지 않아도 순서만 같으면 돼요.",
      "두 문자열 `str1`, `str2`에서 글자를 몇 개씩 지워 똑같은 문자열을 만들 때, 가장 긴 것의 길이를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "두 문자열에서 ACAK을 똑같이 만들 수 있어서 4예요.",
      "겹치는 글자가 없어서 0이에요.",
    ],
    easy: "두 단어의 앞부분만 놓고 답을 구한 뒤, 한 글자씩 늘려 가며 표를 채우는 문제예요.",
    steps: [
      "표의 칸을 ‘str1의 앞 i글자와 str2의 앞 j글자만 봤을 때의 답’으로 정해요.",
      "두 끝 글자가 같으면 둘을 짝지어요. 왼쪽 위 칸(둘 다 한 글자씩 뺀 답) + 1이에요.",
      "다르면 한쪽 끝 글자를 버려요. 위 칸과 왼쪽 칸 중 큰 값을 그대로 가져와요.",
      "바로 윗줄만 있으면 계산할 수 있어서 `prev`(윗줄)와 `cur`(지금 줄) 두 줄만 써요. 마지막 칸이 답이에요.",
    ],
    mistakes: [
      "글자가 연속해야 하는 문제와 헷갈리지 마세요. 여기서는 떨어져 있어도 돼요.",
    ],
    answer: `def solution(str1, str2):
    m = len(str2)
    prev = [0] * (m + 1)
    for ch in str1:
        cur = [0] * (m + 1)
        for j in range(1, m + 1):
            if ch == str2[j - 1]:
                cur[j] = prev[j - 1] + 1
            else:
                cur[j] = cur[j - 1] if cur[j - 1] > prev[j] else prev[j]
        prev = cur
    return prev[m]
`,
  },
  {
    id: "9-4",
    input: "-n; g:forest{n}(*)",
    returns: "int",
    params: [
      { name: "forest", desc: "정사각형 숲. 한 변은 1 이상 300 이하이고, 대나무 양은 1 이상 1,000,000 이하예요." },
    ],
    story: [
      "욕심 많은 판다가 대나무를 먹고 상하좌우로 옮겨 다녀요. 지금 칸보다 대나무가 더 많은 칸으로만 가고, 그런 칸이 없으면 멈춰요.",
      "칸마다 대나무 양이 적힌 `forest`가 주어질 때, 시작 칸을 잘 골라 판다가 머물 수 있는 칸 수의 최댓값을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "2 → 5 → 11 → 15처럼 네 칸을 지날 수 있어요.",
      "모두 같은 양이라 옮길 수 없어요. 시작 칸 하나뿐이에요.",
    ],
    easy: "가장 높은 산꼭대기부터 답을 적어 내려오면, 아래 칸은 위에 적힌 답을 보기만 하면 돼요.",
    steps: [
      "`dp[r][c]`를 ‘(r, c)에서 시작했을 때 머물 수 있는 칸 수’로 정해요.",
      "판다는 양이 많은 칸으로만 가요. 그러니 양이 많은 칸부터 답을 구하면, 갈 수 있는 칸의 답은 이미 나와 있어요.",
      "칸을 양이 많은 순서로 정렬해 하나씩 봐요.",
      "옆 칸 중 양이 더 많은 칸의 답에 1을 더한 것 중 가장 큰 값이 이 칸의 답이에요. 없으면 1이에요.",
      "모든 칸의 답 중 가장 큰 값을 return 해요.",
    ],
    mistakes: [
      "칸마다 끝까지 따라가 보면 같은 길을 수없이 다시 걸어요. 답을 적어 두고 다시 써야 해요.",
    ],
    answer: `def solution(forest):
    n = len(forest)
    cells = sorted(((forest[i][j], i, j) for i in range(n) for j in range(n)), reverse=True)
    dp = [[1] * n for _ in range(n)]
    for v, r, c in cells:
        best = 1
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < n and 0 <= nc < n and forest[nr][nc] > v:
                best = max(best, dp[nr][nc] + 1)
        dp[r][c] = best
    return max(map(max, dp))
`,
  },
  {
    id: "10-1",
    input: "n -m s:start; edges{m}(iii)",
    returns: "int[]",
    params: [
      { name: "n", desc: "지점의 수. 1 이상 20,000 이하예요." },
      { name: "edges", desc: "도로 [u, v, w]의 리스트. 길이는 0 이상 100,000 이하, w는 1 이상 10,000 이하예요. 같은 두 지점 사이에 도로가 여러 개일 수 있어요." },
      { name: "start", desc: "출발 지점의 번호예요." },
    ],
    story: [
      "내비게이션을 만들어요. 한 방향 도로로 이어진 지점 `n`개가 있고, 도로마다 길이가 있어요.",
      "도로 `[u, v, w]`는 u번에서 v번으로 가는 길이 w인 길이에요. `start`번 지점에서 1번부터 `n`번 지점까지의 최단 거리를 차례로 담아 return 하도록 solution 함수를 완성해 주세요. 갈 수 없는 지점은 -1이에요.",
    ],
    examples: [
      "1번에서 2번은 2, 3번은 3, 4번은 1 → 2 → 4로 7이에요. 5번에는 갈 수 없어요.",
    ],
    easy: "가장 가까운 곳부터 하나씩 ‘거리 확정’ 도장을 찍어 나가는 방법이에요. 이름은 다익스트라예요.",
    steps: [
      "지점마다 어디로 갈 수 있는지 `adj`에 정리해요. `adj[u]`에 (도착, 길이)를 모아요.",
      "거리표를 무한대로 채우고 출발점만 0으로 해요.",
      "힙에서 가장 가까운 지점을 꺼내요. 이미 더 짧은 길을 찾은 지점이면 건너뛰어요.",
      "그 지점을 거쳐 가는 길이 더 짧으면 거리표를 고치고 힙에 넣어요. 힙이 빌 때까지 되풀이해요.",
      "끝까지 무한대인 지점은 -1로 바꿔 return 해요.",
    ],
    mistakes: [
      "`if d > dist[u]: continue`를 빼먹으면 옛날 정보로 같은 일을 계속해 느려져요.",
    ],
    answer: `import heapq

def solution(n, edges, start):
    adj = [[] for _ in range(n + 1)]
    for u, v, w in edges:
        adj[u].append((v, w))

    INF = float("inf")
    dist = [INF] * (n + 1)
    dist[start] = 0
    pq = [(0, start)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue
        for v, w in adj[u]:
            nd = d + w
            if nd < dist[v]:
                dist[v] = nd
                heapq.heappush(pq, (nd, v))

    return [d if d < INF else -1 for d in dist[1:]]
`,
  },
  {
    id: "10-2",
    input: "n -m; relations{m}(ii)",
    returns: "int[]",
    params: [
      { name: "n", desc: "과목의 수. 1 이상 50,000 이하예요." },
      { name: "relations", desc: "규칙 [a, b]의 리스트. 길이는 0 이상 100,000 이하이고 a와 b는 달라요." },
    ],
    story: [
      "수강 신청을 하는데 ‘a를 들어야 b를 들을 수 있다’는 규칙이 있어요. 1번부터 `n`번까지 모든 과목을 들을 순서를 짜 봐요.",
      "규칙 `[a, b]`가 담긴 `relations`가 주어질 때, 과목을 듣는 순서를 return 하도록 solution 함수를 완성해 주세요. 지금 들을 수 있는 과목이 여러 개면 번호가 가장 작은 것부터 들어요. 모든 과목을 들을 수 없으면 [-1]을 return 해요.",
    ],
    examples: [
      "처음에는 3번과 4번만 들을 수 있어요. 작은 3번, 그다음 4번, 2번, 1번 순서예요.",
      "1 → 2 → 3 → 1로 꼬리를 물어서 시작할 수 있는 과목이 없어요.",
    ],
    easy: "양말을 신어야 신발을 신듯, 먼저 할 일이 남지 않은 것부터 하나씩 해치우는 방법이에요. 이름은 위상 정렬이에요.",
    steps: [
      "과목마다 ‘먼저 들어야 할 과목이 몇 개 남았는지’를 `indeg`에 세어 둬요.",
      "남은 수가 0인 과목은 지금 들을 수 있어요. 번호가 작은 것부터 꺼내려고 힙에 넣어요.",
      "하나를 꺼내 들으면, 그 과목을 기다리던 과목들의 남은 수를 1씩 줄여요. 0이 되면 힙에 넣어요.",
      "다 끝났는데 들은 과목이 `n`개가 아니면 꼬리를 문 규칙이 있는 거예요. [-1]을 return 해요.",
    ],
    mistakes: [
      "힙 대신 그냥 줄(deque)을 쓰면 ‘번호가 작은 것부터’를 지키지 못해요.",
    ],
    answer: `import heapq

def solution(n, relations):
    adj = [[] for _ in range(n + 1)]
    indeg = [0] * (n + 1)
    for a, b in relations:
        adj[a].append(b)
        indeg[b] += 1

    heap = [v for v in range(1, n + 1) if indeg[v] == 0]
    heapq.heapify(heap)
    order = []
    while heap:
        u = heapq.heappop(heap)
        order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                heapq.heappush(heap, v)

    return order if len(order) == n else [-1]
`,
  },
  {
    id: "10-3",
    input: "n -m; costs{m}(iii)",
    returns: "int",
    params: [
      { name: "n", desc: "섬의 수. 1 이상 50,000 이하이고 번호는 1부터예요." },
      { name: "costs", desc: "[a, b, w]의 리스트. 길이는 0 이상 100,000 이하, w는 1 이상 100,000 이하예요." },
    ],
    story: [
      "섬 `n`개에 전기를 연결하려고 해요. 모든 섬이 이어지기만 하면 되고, 돈은 가장 적게 쓰고 싶어요.",
      "놓을 수 있는 전선 `[a, b, w]`는 a번과 b번을 비용 w로 잇는다는 뜻이에요. 모든 곳을 잇는 최소 비용을 return 하도록 solution 함수를 완성해 주세요. 다 이을 수 없으면 -1이에요.",
    ],
    examples: [
      "비용 1, 2, 3인 전선을 고르면 모두 이어지고 합은 6이에요.",
      "3번 섬에 닿는 전선이 없어요.",
    ],
    easy: "싼 전선부터 사되, 이미 이어진 두 섬 사이의 전선은 사지 않는 거예요. 이름은 크루스칼이에요.",
    steps: [
      "전선을 비용이 싼 순서로 정렬해요.",
      "두 섬이 이미 이어졌는지 알려면 ‘대표’를 물어봐요. `find(x)`가 x가 속한 무리의 대표를 알려 줘요.",
      "대표가 다르면 전선을 사고 두 무리를 하나로 합쳐요. 대표가 같으면 이미 이어져 있으니 건너뛰어요.",
      "전선을 `n - 1`개 샀으면 모두 이어진 거예요. 못 채웠으면 -1이에요.",
    ],
    mistakes: [
      "이미 이어진 섬 사이에 전선을 또 놓으면 고리가 생기고 돈만 더 들어요.",
    ],
    answer: `def solution(n, costs):
    costs.sort(key=lambda c: c[2])  # 싼 것부터
    parent = list(range(n + 1))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    total = used = 0
    for a, b, w in costs:
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
            total += w
            used += 1
    return total if used == n - 1 else -1
`,
  },
  {
    id: "10-4",
    input: "n; -m; buses{m}(iii)",
    returns: "int[][]",
    params: [
      { name: "n", desc: "도시의 수. 2 이상 100 이하이고 번호는 1부터예요." },
      { name: "buses", desc: "노선 [a, b, c]의 리스트. 길이는 1 이상 100,000 이하, c는 1 이상 100,000 이하예요. 같은 두 도시를 잇는 노선이 여러 개일 수 있어요." },
    ],
    story: [
      "도시가 `n`개 있고, 한 방향으로만 다니는 버스 노선이 있어요. 모든 도시에서 모든 도시까지의 가장 싼 요금표를 만들어요.",
      "노선 `[a, b, c]`는 a번에서 b번으로 가는 요금 c인 버스예요. i번째 줄 j번째 수가 ‘i번에서 j번으로 가는 최소 요금’인 표를 return 하도록 solution 함수를 완성해 주세요. 갈 수 없거나 자기 자신이면 0이에요.",
    ],
    examples: [
      "1번에서 3번은 1 → 2 → 3으로 4 + 3 = 7이에요.",
      "1 → 2 노선이 두 개면 싼 3을 써요. 나머지는 갈 수 없어 0이에요.",
    ],
    easy: "‘k번 도시를 들렀다 가면 더 싸?’를 모든 도시 쌍에게 물어보는 방법이에요. 이름은 플로이드–워셜이에요.",
    steps: [
      "요금표 `d`를 무한대로 채우고, 자기 자신은 0, 노선이 있으면 가장 싼 요금을 적어요.",
      "들를 도시 k를 1번부터 하나씩 허락해요.",
      "모든 출발 i와 도착 j에 대해 `d[i][k] + d[k][j]`가 지금 값보다 싸면 바꿔요.",
      "끝까지 무한대인 칸은 0으로 바꿔 return 해요.",
    ],
    mistakes: [
      "반복문 순서는 꼭 k가 맨 바깥이에요.",
    ],
    answer: `def solution(n, buses):
    INF = float("inf")
    d = [[INF] * n for _ in range(n)]
    for i in range(n):
        d[i][i] = 0
    for a, b, c in buses:
        d[a - 1][b - 1] = min(d[a - 1][b - 1], c)
    for k in range(n):
        dk = d[k]
        for i in range(n):
            dik = d[i][k]
            if dik == INF:
                continue
            di = d[i]
            for j in range(n):
                if dik + dk[j] < di[j]:
                    di[j] = dik + dk[j]
    return [[0 if x == INF else x for x in row] for row in d]
`,
  },
  {
    id: "11-1",
    input: "-n -q; a:numbers[n]; queries{q}(iii)",
    returns: "int[]",
    params: [
      { name: "numbers", desc: "정수 리스트. 길이는 1 이상 50,000 이하, 각 수의 절댓값은 1,000,000 이하예요." },
      { name: "queries", desc: "명령의 리스트. 길이는 1 이상 50,000 이하예요." },
    ],
    story: [
      "실시간 매출표가 있어요. 어떤 칸의 값이 자꾸 바뀌고, 그 사이사이에 ‘l번째부터 r번째까지 합은?’이라는 질문이 와요.",
      "명령 `[1, i, x]`는 i번째 수를 x로 바꾸기, `[2, l, r]`은 l번째부터 r번째까지의 합 묻기예요. 2번 명령의 답을 순서대로 담아 return 하도록 solution 함수를 완성해 주세요. 번호는 1부터 세요.",
    ],
    examples: [
      "처음 2~4번째 합은 9예요. 3번째를 10으로 바꾸면 16, 전체 합은 22예요.",
    ],
    easy: "매출을 사원마다 하나씩이 아니라 팀장, 부장이 묶음으로 합계를 들고 있게 하는 방법이에요. 펜윅 트리라고 해요.",
    steps: [
      "누적 합은 값이 하나만 바뀌어도 뒤를 전부 고쳐야 해서 느려요.",
      "펜윅 트리의 칸 i는 끝에서부터 `i & -i`개의 합을 맡아요. 외워 두고 쓰는 도구예요.",
      "`update(i, d)`는 i번째 수가 d만큼 변했을 때, 그 수를 맡은 칸들에만 d를 더해요.",
      "`query(i)`는 앞에서 i개의 합이에요. 구간 합은 `query(r) - query(l - 1)`이에요.",
      "값을 바꿀 때는 새 값이 아니라 ‘새 값 - 옛 값’을 더해요.",
    ],
    mistakes: [
      "옛 값을 새 값으로 고쳐 두지 않으면 다음에 바꿀 때 차이가 틀려요.",
    ],
    answer: `def solution(numbers, queries):
    n = len(numbers)
    a = [0] + numbers  # 1번부터 세려고 앞에 0을 하나 둠
    tree = [0] * (n + 1)

    def update(i, d):
        while i <= n:
            tree[i] += d
            i += i & -i

    def query(i):
        s = 0
        while i > 0:
            s += tree[i]
            i -= i & -i
        return s

    for i in range(1, n + 1):
        update(i, a[i])

    answer = []
    for kind, x, y in queries:
        if kind == 1:
            update(x, y - a[x])
            a[x] = y
        else:
            answer.append(query(y) - query(x - 1))
    return answer
`,
  },
  {
    id: "11-2",
    input: "-n; w:costs{n}(*)",
    returns: "int",
    params: [
      { name: "costs", desc: "요금표. 도시는 2개 이상 12개 이하, 요금은 0 이상 1,000,000 이하예요. 갈 때와 올 때의 요금이 다를 수 있어요." },
    ],
    story: [
      "세계 여행을 떠나요. 1번 도시에서 출발해 모든 도시를 딱 한 번씩 들르고 다시 1번으로 돌아와요.",
      "`costs[i][j]`는 i + 1번 도시에서 j + 1번 도시로 가는 요금이에요. 0이면 갈 수 없어요. 여행에 드는 최소 요금을 return 하도록 solution 함수를 완성해 주세요. 불가능하면 -1이에요.",
    ],
    examples: [
      "1 → 2 → 4 → 3 → 1이 10 + 10 + 9 + 6 = 35로 가장 싸요.",
    ],
    easy: "스탬프 투어예요. ‘어떤 도장을 모았고, 지금 어디에 있나’만 같으면 지나온 순서는 중요하지 않아요.",
    steps: [
      "순서를 전부 해 보면 11! = 약 4천만 가지예요. 같은 상황을 묶어서 줄여요.",
      "들른 도시를 이진수 하나로 적어요. 도시 i를 들렀으면 i번째 비트가 1이에요.",
      "`dp[mask][i]`를 ‘mask의 도시를 들렀고 지금 i에 있을 때의 최소 요금’으로 정해요.",
      "아직 안 들른 도시 j로 가며 `dp[mask | (1 << j)][j]`를 더 싼 값으로 고쳐요.",
      "모두 들른 상태에서 1번으로 돌아오는 요금을 더한 것 중 가장 작은 값이 답이에요.",
    ],
    mistakes: [
      "요금이 0인 곳은 공짜가 아니라 갈 수 없는 길이에요.",
    ],
    answer: `def solution(costs):
    n = len(costs)
    INF = float("inf")
    full = (1 << n) - 1  # 모든 도시를 들른 상태
    dp = [[INF] * n for _ in range(1 << n)]
    dp[1][0] = 0
    for mask in range(1, 1 << n):
        for i in range(n):
            now = dp[mask][i]
            if now == INF:
                continue
            for j in range(n):
                if mask >> j & 1 or costs[i][j] == 0:
                    continue
                nxt = mask | (1 << j)
                if now + costs[i][j] < dp[nxt][j]:
                    dp[nxt][j] = now + costs[i][j]

    answer = INF
    for i in range(1, n):
        if costs[i][0]:
            answer = min(answer, dp[full][i] + costs[i][0])
    return answer if answer < INF else -1
`,
  },
  {
    id: "11-3",
    input: "-n; a:numbers[n]",
    returns: "int",
    params: [
      { name: "numbers", desc: "정수 리스트. 길이는 1 이상 100,000 이하, 각 수의 절댓값은 10억 이하예요." },
    ],
    story: [
      "카드를 순서대로 보면서 몇 장을 골라, 앞 카드보다 점점 커지게 만들고 싶어요. 순서는 바꿀 수 없어요.",
      "`numbers`에서 순서를 지키며 골랐을 때, 앞의 수보다 계속 커지는 가장 긴 수열의 길이를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "2, 3, 7, 18을 고르면 4개예요.",
      "모두 같은 수라 커질 수 없어요. 하나만 고를 수 있어요.",
    ],
    easy: "줄의 마지막 카드는 작을수록 좋아요. 그래야 뒤에 더 많이 이어 붙일 수 있어요.",
    steps: [
      "`tails[k]`를 ‘길이가 k + 1인 줄의 마지막 수 중 가장 작은 것’으로 정해요. 이 리스트는 항상 작은 것부터 정렬돼 있어요.",
      "새 수 x가 모든 끝수보다 크면 뒤에 붙여요. 더 긴 줄이 생긴 거예요.",
      "아니면 x 이상인 첫 끝수를 x로 바꿔요. 길이는 같지만 끝이 더 작아져 유리해요.",
      "넣을 자리는 정렬된 리스트에서 `bisect_left`로 빨리 찾아요. 마지막 `tails`의 길이가 답이에요.",
    ],
    mistakes: [
      "`tails`에 든 수가 실제로 고른 수열은 아니에요. 길이만 맞아요.",
    ],
    answer: `from bisect import bisect_left

def solution(numbers):
    tails = []
    for x in numbers:
        k = bisect_left(tails, x)
        if k == len(tails):
            tails.append(x)
        else:
            tails[k] = x
    return len(tails)
`,
  },
];
