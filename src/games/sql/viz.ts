/**
 * Step-by-step SQL animations, one per level, drawn with the algorithm
 * game's Visualizer (table views). Small hand-made tables keep each step
 * readable; the captions explain what the database does at that moment.
 */
import { Rec, type Animation, type TableView, type Tone } from "../algo/viz/types";

type Row = (string | number)[];

function table(label: string, cols: string[], rows: Row[], rowTones: Record<number, Tone> = {}, cellTones: Record<string, Tone> = {}): TableView {
  const tones: Record<string, Tone> = {};
  rows.forEach((row, r) => {
    const t = rowTones[r];
    if (t) row.forEach((_, c) => (tones[`${r},${c}`] = t));
  });
  Object.assign(tones, cellTones);
  return { kind: "table", label, cols, rows: rows.map((cells, r) => ({ head: String(r + 1), cells })), tones };
}

function whereAnim(): Animation {
  const cols = ["MEMBER_ID", "NAME", "CITY", "PHONE"];
  const rows: Row[] = [
    [1, "김하은", "서울", "010-1234-5678"],
    [2, "이도윤", "부산", "NULL"],
    [3, "박서연", "서울", "NULL"],
    [4, "최지호", "대구", "010-2222-3333"],
    [5, "정유나", "서울", "010-7777-1111"],
  ];
  const code = ["FROM MEMBERS", "WHERE CITY = '서울'", "SELECT MEMBER_ID, NAME", "ORDER BY MEMBER_ID"];
  const rec = new Rec();
  rec.add("먼저 FROM 으로 MEMBERS 표를 펼쳐요. 아직 아무 행도 고르지 않았어요.", 0, [table("MEMBERS", cols, rows)]);
  const tones: Record<number, Tone> = {};
  rows.forEach((row, r) => {
    const ok = row[2] === "서울";
    rec.add(`${r + 1}번째 행: CITY 가 '${row[2]}' → ${ok ? "조건에 맞으니 남겨요." : "조건에 안 맞으니 버려요."}`, 1, [table("MEMBERS", cols, rows, { ...tones, [r]: "cur" })], { 남은_행: Object.values(tones).filter((t) => t === "done").length + (ok ? 1 : 0) });
    tones[r] = ok ? "done" : "dim";
  });
  const kept = rows.filter((row) => row[2] === "서울");
  rec.add("WHERE 를 통과한 행은 3개예요. 이제 SELECT 가 필요한 열 두 개만 옮겨 적어요.", 2, [table("MEMBERS", cols, rows, tones, Object.fromEntries(rows.flatMap((_, r) => (tones[r] === "done" ? [[`${r},0`, "path" as Tone], [`${r},1`, "path" as Tone]] : []))))]);
  rec.add("결과표: 서울 회원의 ID 와 이름. NULL 연락처를 찾을 땐 PHONE = NULL 이 아니라 PHONE IS NULL 이에요.", 3, [table("결과", ["MEMBER_ID", "NAME"], kept.map((r) => [r[0], r[1]]), { 0: "done", 1: "done", 2: "done" })]);
  return {
    id: "sql-1",
    title: "WHERE: 조건에 맞는 행만 남기기",
    intro: ["SQL 은 적힌 순서가 아니라 FROM → WHERE → SELECT → ORDER BY 순서로 실행돼요.", "WHERE 는 한 행씩 조건을 검사해서 참인 행만 다음 단계로 보내요."],
    code,
    frames: rec.frames,
  };
}

function orderAnim(): Animation {
  const cols = ["BOOK_ID", "TITLE", "PRICE"];
  const rows: Row[] = [
    [1, "푸른 우주", 18000],
    [2, "작은 정원", 32000],
    [3, "모두의 SQL", 25000],
    [4, "느린 기차", 32000],
    [5, "숨은 로마", 12000],
  ];
  const sorted = [...rows].sort((a, b) => (b[2] as number) - (a[2] as number) || (a[0] as number) - (b[0] as number));
  const code = ["SELECT BOOK_ID, TITLE, PRICE FROM BOOKS", "ORDER BY PRICE DESC, BOOK_ID", "LIMIT 3"];
  const rec = new Rec();
  rec.add("BOOKS 표 그대로예요. 표에 저장된 순서는 아무 의미가 없어요.", 0, [table("BOOKS", cols, rows)]);
  rec.add("PRICE DESC: 비싼 책이 위로 가요. 2번과 4번 책은 둘 다 32000원으로 동점이에요.", 1, [table("가격 내림차순", cols, sorted, { 0: "cmp", 1: "cmp" })]);
  rec.add("동점일 땐 두 번째 기준 BOOK_ID 오름차순으로 순서를 정해요. 그래서 2번 → 4번이에요.", 1, [table("가격 내림차순, 같으면 ID", cols, sorted, { 0: "done", 1: "done" })]);
  rec.add("LIMIT 3: 정렬이 끝난 결과에서 위의 3줄만 남겨요.", 2, [table("LIMIT 3", cols, sorted, { 0: "path", 1: "path", 2: "path", 3: "dim", 4: "dim" })]);
  rec.add("결과: 가장 비싼 3권. 두 번째 기준이 없으면 동점 책 순서가 실행할 때마다 달라질 수 있어요.", 2, [table("결과", cols, sorted.slice(0, 3), { 0: "done", 1: "done", 2: "done" })]);
  return {
    id: "sql-2",
    title: "ORDER BY 와 LIMIT",
    intro: ["ORDER BY 는 줄을 세우고, LIMIT 은 줄 선 결과의 앞부분만 잘라요.", "값이 같은 행이 있을 수 있으니 문제가 말한 두 번째 기준을 꼭 붙여요."],
    code,
    frames: rec.frames,
  };
}

function groupAnim(): Animation {
  const cols = ["BOOK_ID", "CATEGORY", "PRICE"];
  const rows: Row[] = [
    [1, "IT", 30000],
    [2, "소설", 14000],
    [3, "IT", 22000],
    [4, "만화", 9000],
    [5, "소설", 16000],
    [6, "IT", 26000],
  ];
  const tone: Record<string, Tone> = { IT: "cur", 소설: "cmp", 만화: "path" };
  const code = ["SELECT CATEGORY, COUNT(*) AS CNT, AVG(PRICE) AS AVG_PRICE", "FROM BOOKS", "GROUP BY CATEGORY", "HAVING COUNT(*) >= 2"];
  const rec = new Rec();
  rec.add("BOOKS 표에서 출발해요. 분야(CATEGORY)가 섞여 있어요.", 1, [table("BOOKS", cols, rows)]);
  rec.add("GROUP BY CATEGORY: 같은 분야끼리 같은 색 바구니에 담아요.", 2, [table("BOOKS", cols, rows, Object.fromEntries(rows.map((r, i) => [i, tone[r[1] as string]])))]);
  const grouped = [...rows].sort((a, b) => ["IT", "소설", "만화"].indexOf(a[1] as string) - ["IT", "소설", "만화"].indexOf(b[1] as string));
  rec.add("바구니별로 모아 보면 IT 3권, 소설 2권, 만화 1권이에요.", 2, [table("바구니로 모으기", cols, grouped, Object.fromEntries(grouped.map((r, i) => [i, tone[r[1] as string]])))]);
  const summary: Row[] = [
    ["IT", 3, 26000],
    ["소설", 2, 15000],
    ["만화", 1, 9000],
  ];
  rec.add("바구니마다 한 줄로 요약해요: COUNT(*) 는 개수, AVG(PRICE) 는 평균. 행 6개가 3줄이 됐어요.", 0, [table("요약", ["CATEGORY", "CNT", "AVG_PRICE"], summary, { 0: "cur", 1: "cmp", 2: "path" })]);
  rec.add("HAVING COUNT(*) >= 2: 요약한 줄을 다시 걸러요. 만화(1권)는 빠져요. WHERE 로는 이걸 못 해요. WHERE 시점엔 아직 개수가 없거든요.", 3, [table("HAVING", ["CATEGORY", "CNT", "AVG_PRICE"], summary, { 0: "done", 1: "done", 2: "dim" })]);
  return {
    id: "sql-3",
    title: "GROUP BY 바구니와 HAVING",
    intro: ["GROUP BY 는 같은 값끼리 바구니에 담고, 바구니마다 한 줄 요약을 만들어요.", "WHERE 는 담기 전에 행을, HAVING 은 담은 뒤에 바구니를 걸러요."],
    code,
    frames: rec.frames,
  };
}

function caseAnim(): Animation {
  const cols = ["LOAN_ID", "LOAN_DATE", "RETURN_DATE", "DAYS", "STATUS"];
  const base: Row[] = [
    [11, "2024-03-02", "2024-03-09", "", ""],
    [12, "2024-03-05", "NULL", "", ""],
    [13, "2024-03-10", "2024-04-02", "", ""],
    [14, "2024-03-21", "2024-04-04", "", ""],
  ];
  const days = [7, "NULL", 23, 14];
  const status = ["정상", "대출 중", "연체", "정상"];
  const line = [3, 1, 2, 3];
  const why = ["7일은 14일 이하라서 ELSE '정상'", "RETURN_DATE 가 NULL 이라 첫 줄에서 바로 '대출 중'", "23일 > 14 라서 '연체'", "14일은 14보다 크지 않아서 '정상' (경계값 주의!)"];
  const code = ["CASE", "  WHEN RETURN_DATE IS NULL THEN '대출 중'", "  WHEN DATEDIFF(RETURN_DATE, LOAN_DATE) > 14 THEN '연체'", "  ELSE '정상'", "END AS STATUS"];
  const rec = new Rec();
  const rows = base.map((r) => [...r]);
  rec.add("STATUS 열은 원래 없어요. CASE 가 행마다 위에서부터 조건을 검사해 값을 만들어 줘요.", 0, [table("LOANS", cols, rows)]);
  rows.forEach((row, i) => {
    row[3] = days[i];
    row[4] = status[i];
    rec.add(`LOAN_ID ${row[0]}: ${why[i]}.`, line[i], [table("LOANS", cols, rows.map((r) => [...r]), { [i]: "cur" }, { [`${i},4`]: "path" })], { DAYS: days[i] });
  });
  rec.add("완성! 처음 맞은 조건 하나만 쓰기 때문에, NULL 검사를 맨 위에 둬야 '대출 중'이 '정상'으로 잘못 빠지지 않아요.", 4, [table("결과", cols, rows, {}, Object.fromEntries(rows.map((_, i) => [`${i},4`, "done" as Tone])))]);
  return {
    id: "sql-4",
    title: "CASE 로 새 열 만들기",
    intro: ["CASE WHEN … THEN … ELSE … END 는 '만약 ~라면' 표예요.", "DATEDIFF(끝, 시작) 는 두 날짜 사이 날 수예요."],
    code,
    frames: rec.frames,
  };
}

function joinAnim(): Animation {
  const aCols = ["AUTHOR_ID", "AUTHOR_NAME"];
  const authors: Row[] = [
    [1, "한지안"],
    [2, "Lee Owen"],
    [3, "Mori Yuki"],
  ];
  const bCols = ["BOOK_ID", "TITLE", "AUTHOR_ID"];
  const books: Row[] = [
    [10, "밤의 정원", 1],
    [11, "모두의 SQL", 2],
    [12, "푸른 바다", 1],
  ];
  const code = ["SELECT A.AUTHOR_NAME, B.TITLE", "FROM AUTHORS A", "LEFT JOIN BOOKS B ON A.AUTHOR_ID = B.AUTHOR_ID", "WHERE B.BOOK_ID IS NULL   -- 책이 없는 작가만"];
  const rec = new Rec();
  rec.add("작가 이름은 AUTHORS 에, 책 제목은 BOOKS 에 있어요. 두 표를 잇는 열은 AUTHOR_ID 예요.", 1, [table("AUTHORS", aCols, authors), table("BOOKS", bCols, books)]);
  const out: Row[] = [];
  const outTones: Record<number, Tone> = {};
  authors.forEach((a, i) => {
    const match = books.map((b, j) => (b[2] === a[0] ? j : -1)).filter((j) => j >= 0);
    match.forEach((j) => out.push([a[1], books[j][1]]));
    if (!match.length) {
      out.push([a[1], "NULL"]);
      outTones[out.length - 1] = "bad";
    }
    rec.add(
      match.length
        ? `${a[1]}(ID ${a[0]})의 짝: AUTHOR_ID 가 ${a[0]}인 책 ${match.length}권을 찾아 한 줄씩 이어 붙여요.`
        : `${a[1]}(ID ${a[0]})의 짝이 되는 책은 없어요. INNER JOIN 이면 사라지지만, LEFT JOIN 은 오른쪽을 NULL 로 채워 남겨요.`,
      2,
      [
        table("AUTHORS", aCols, authors, { [i]: "cur" }),
        table("BOOKS", bCols, books, Object.fromEntries(match.map((j) => [j, "cmp" as Tone]))),
        table("JOIN 결과", ["AUTHOR_NAME", "TITLE"], out.map((r) => [...r]), outTones),
      ],
    );
  });
  rec.add("WHERE B.BOOK_ID IS NULL 로 오른쪽이 NULL 인 행만 남기면 '책이 한 권도 없는 작가'가 돼요. (안티 조인)", 3, [table("결과", ["AUTHOR_NAME", "TITLE"], out, Object.fromEntries(out.map((r, k) => [k, r[1] === "NULL" ? ("path" as Tone) : ("dim" as Tone)])))]);
  return {
    id: "sql-5",
    title: "JOIN: 같은 키끼리 이어 붙이기",
    intro: ["JOIN 은 두 표에서 ON 조건이 맞는 행끼리 옆으로 붙여 한 줄로 만들어요.", "LEFT JOIN 은 왼쪽 표를 전부 지키고, 짝이 없으면 오른쪽 칸을 NULL 로 채워요."],
    code,
    frames: rec.frames,
  };
}

function subqueryAnim(): Animation {
  const cols = ["BOOK_ID", "TITLE", "PRICE"];
  const rows: Row[] = [
    [1, "푸른 우주", 18000],
    [2, "작은 정원", 32000],
    [3, "모두의 SQL", 25000],
    [4, "느린 기차", 9000],
    [5, "숨은 로마", 21000],
  ];
  const avg = rows.reduce((s, r) => s + (r[2] as number), 0) / rows.length;
  const code = ["SELECT BOOK_ID, TITLE, PRICE FROM BOOKS", "WHERE PRICE > (", "  SELECT AVG(PRICE) FROM BOOKS", ")"];
  const rec = new Rec();
  rec.add("'평균보다 비싼 책'을 찾으려면 평균이 먼저 필요해요. WHERE PRICE > AVG(PRICE) 는 오류예요. WHERE 단계에선 집계를 못 하거든요.", 0, [table("BOOKS", cols, rows)]);
  rec.add(`괄호 안 쿼리가 먼저 실행돼요: 가격 5개를 모두 더해 5로 나누면 평균 ${avg}원.`, 2, [table("BOOKS", cols, rows, {}, Object.fromEntries(rows.map((_, i) => [`${i},2`, "cmp" as Tone])))], { 평균: avg });
  const tones: Record<number, Tone> = {};
  rows.forEach((r, i) => {
    const ok = (r[2] as number) > avg;
    rec.add(`${r[1]}: ${r[2]} > ${avg} → ${ok ? "남겨요" : "버려요"}.`, 1, [table("BOOKS", cols, rows, { ...tones, [i]: "cur" })], { 평균: avg });
    tones[i] = ok ? "done" : "dim";
  });
  rec.add("결과: 평균보다 비싼 2권. 서브쿼리는 '값 하나'처럼 비교식에 그대로 끼워 쓸 수 있어요.", 1, [table("결과", cols, rows.filter((r) => (r[2] as number) > avg), { 0: "done", 1: "done" })]);
  return {
    id: "sql-6",
    title: "서브쿼리: 먼저 구한 값으로 거르기",
    intro: ["괄호 안 쿼리(서브쿼리)가 먼저 계산되고, 바깥 쿼리는 그 결과를 재료로 써요.", "값 하나, 목록(IN), 표(FROM) 자리에 모두 넣을 수 있어요."],
    code,
    frames: rec.frames,
  };
}

function windowAnim(): Animation {
  const cols = ["BOOK_ID", "CATEGORY", "PRICE", "RNK"];
  const rows: Row[] = [
    [1, "IT", 30000, ""],
    [2, "소설", 14000, ""],
    [3, "IT", 26000, ""],
    [4, "소설", 16000, ""],
    [5, "IT", 30000, ""],
    [6, "소설", 14000, ""],
  ];
  const code = ["SELECT BOOK_ID, CATEGORY, PRICE,", "  RANK() OVER (", "    PARTITION BY CATEGORY", "    ORDER BY PRICE DESC", "  ) AS RNK", "FROM BOOKS"];
  const tone: Record<string, Tone> = { IT: "cur", 소설: "cmp" };
  const rec = new Rec();
  rec.add("모든 책 옆에 '같은 분야 안에서 몇 등인지'를 적고 싶어요. GROUP BY 와 달리 행 6개는 그대로 남아요.", 0, [table("BOOKS", cols, rows)]);
  rec.add("PARTITION BY CATEGORY: 분야별로 칸막이를 쳐요. 순위는 칸막이 안에서만 매겨요.", 2, [table("BOOKS", cols, rows, Object.fromEntries(rows.map((r, i) => [i, tone[r[1] as string]])))]);
  const sorted = [...rows].sort((a, b) => (a[1] === b[1] ? (b[2] as number) - (a[2] as number) || (a[0] as number) - (b[0] as number) : a[1] === "IT" ? -1 : 1)).map((r) => [...r]);
  rec.add("ORDER BY PRICE DESC: 칸막이마다 비싼 순으로 줄 세워요.", 3, [table("칸막이 안 정렬", cols, sorted, Object.fromEntries(sorted.map((r, i) => [i, tone[r[1] as string]])))]);
  const rank = [1, 1, 3, 1, 2, 2];
  const why = ["IT 1등 (30000원)", "같은 30000원이라 공동 1등", "앞에 2권이 있으니 3등 (2등은 건너뜀)", "소설 1등 (16000원)", "소설 2등 (14000원)", "같은 14000원이라 공동 2등"];
  sorted.forEach((r, i) => {
    r[3] = rank[i];
    rec.add(`${why[i]}.`, 1, [table("RANK 매기기", cols, sorted.map((x) => [...x]), { [i]: "cur" }, { [`${i},3`]: "path" })]);
  });
  rec.add("완성! RANK 는 1, 1, 3 처럼 건너뛰고, DENSE_RANK 는 1, 1, 2, ROW_NUMBER 는 동점이어도 1, 2, 3 이에요.", 4, [table("결과", cols, sorted, {}, Object.fromEntries(sorted.map((_, i) => [`${i},3`, "done" as Tone])))]);
  return {
    id: "sql-7",
    title: "윈도 함수: 행은 그대로, 옆에 순위",
    intro: ["윈도 함수는 행을 줄이지 않고, 각 행 옆에 '내 그룹 안에서의 값'을 붙여요.", "OVER ( ) 안에 PARTITION BY(나누기)와 ORDER BY(줄 세우기)를 적어요."],
    code,
    frames: rec.frames,
  };
}

function pivotAnim(): Animation {
  const cols = ["MEMBER_ID", "CITY", "GENDER"];
  const rows: Row[] = [
    [1, "서울", "F"],
    [2, "부산", "M"],
    [3, "서울", "M"],
    [4, "서울", "F"],
    [5, "부산", "F"],
  ];
  const code = [
    "SELECT CITY,",
    "  SUM(CASE WHEN GENDER = 'M' THEN 1 ELSE 0 END) AS MALE,",
    "  SUM(CASE WHEN GENDER = 'F' THEN 1 ELSE 0 END) AS FEMALE",
    "FROM MEMBERS",
    "GROUP BY CITY",
  ];
  const rec = new Rec();
  rec.add("도시별 남녀 회원 수를 '한 줄에' 보고 싶어요. GROUP BY CITY, GENDER 로 하면 도시 하나가 두 줄로 쪼개져요.", 3, [table("MEMBERS", cols, rows)]);
  const flagCols = ["MEMBER_ID", "CITY", "M이면 1", "F이면 1"];
  const flags: Row[] = rows.map((r) => [r[0], r[1], r[2] === "M" ? 1 : 0, r[2] === "F" ? 1 : 0]);
  flags.forEach((_, i) => {
    rec.add(`${i + 1}번째 행은 GENDER 가 ${rows[i][2]} → 'M이면 1' 열에 ${flags[i][2]}, 'F이면 1' 열에 ${flags[i][3]}을 적어요. CASE 가 행마다 0 또는 1을 만들어요.`, rows[i][2] === "M" ? 1 : 2, [
      table("CASE 결과", flagCols, flags.slice(0, i + 1), { [i]: "cur" }, { [`${i},${rows[i][2] === "M" ? 2 : 3}`]: "path" }),
    ]);
  });
  const tone: Record<string, Tone> = { 서울: "cur", 부산: "cmp" };
  const sorted = [...flags].sort((a, b) => String(b[1]).localeCompare(String(a[1])) || (a[0] as number) - (b[0] as number));
  rec.add("GROUP BY CITY: 같은 도시끼리 바구니에 모아요.", 4, [table("도시별 바구니", flagCols, sorted, Object.fromEntries(sorted.map((r, i) => [i, tone[r[1] as string]])))]);
  rec.add("SUM 으로 바구니 안의 1을 더하면 '조건에 맞는 행 수'예요. 서울: 남 1, 여 2 / 부산: 남 1, 여 1. 세로였던 성별이 가로 열이 됐어요(피벗).", 0, [
    table("결과", ["CITY", "MALE", "FEMALE"], [["서울", 1, 2], ["부산", 1, 1]], { 0: "done", 1: "done" }),
  ]);
  return {
    id: "sql-8",
    title: "SUM(CASE …): 세로를 가로로 펼치기",
    intro: ["CASE 로 행마다 조건에 맞으면 1, 아니면 0을 적고, 그룹마다 SUM 하면 조건별 개수가 돼요.", "값마다 열을 하나씩 만들면 세로 결과가 가로 표(피벗)로 바뀌어요."],
    code,
    frames: rec.frames,
  };
}

function multiJoinAnim(): Animation {
  const loanCols = ["LOAN_ID", "BOOK_ID"];
  const loans: Row[] = [
    [1, 11],
    [2, 12],
    [3, 11],
  ];
  const bookCols = ["BOOK_ID", "AUTHOR_ID"];
  const books: Row[] = [
    [11, 7],
    [12, 8],
  ];
  const authorCols = ["AUTHOR_ID", "COUNTRY"];
  const authors: Row[] = [
    [7, "한국"],
    [8, "일본"],
  ];
  const code = ["SELECT L.LOAN_ID, A.COUNTRY", "FROM LOANS L", "JOIN BOOKS B   ON L.BOOK_ID = B.BOOK_ID", "JOIN AUTHORS A ON B.AUTHOR_ID = A.AUTHOR_ID"];
  const rec = new Rec();
  rec.add("대출마다 '작가 국적'을 알고 싶어요. LOANS 에는 국적이 없고, AUTHORS 에는 대출이 없어요. 둘을 잇는 다리가 BOOKS 예요.", 1, [table("LOANS", loanCols, loans), table("BOOKS", bookCols, books), table("AUTHORS", authorCols, authors)]);
  const step1: Row[] = loans.map((l) => [l[0], l[1], books.find((b) => b[0] === l[1])![1]]);
  loans.forEach((l, i) => {
    const bi = books.findIndex((b) => b[0] === l[1]);
    rec.add(`첫 번째 JOIN: 대출 ${l[0]}의 BOOK_ID ${l[1]} → BOOKS 에서 같은 번호를 찾아 그 책의 AUTHOR_ID(${books[bi][1]})까지 옆에 붙여요.`, 2, [
      table("LOANS", loanCols, loans, { [i]: "cur" }),
      table("BOOKS", bookCols, books, { [bi]: "cmp" }),
      table("LOANS + BOOKS", ["LOAN_ID", "BOOK_ID", "AUTHOR_ID"], step1.slice(0, i + 1), { [i]: "done" }),
    ]);
  });
  const step2: Row[] = step1.map((r) => [r[0], authors.find((a) => a[0] === r[2])![1]]);
  step1.forEach((r, i) => {
    const ai = authors.findIndex((a) => a[0] === r[2]);
    rec.add(`두 번째 JOIN: 방금 붙인 AUTHOR_ID(${r[2]})를 열쇠로 AUTHORS 에서 국적 '${authors[ai][1]}'을 가져와요.`, 3, [
      table("LOANS + BOOKS", ["LOAN_ID", "BOOK_ID", "AUTHOR_ID"], step1, { [i]: "cur" }),
      table("AUTHORS", authorCols, authors, { [ai]: "cmp" }),
    ]);
  });
  rec.add("완성! JOIN 을 이어 붙일 때는 '앞 단계 결과에 다음 표를 붙인다'고 생각하면 돼요. 이제 GROUP BY A.COUNTRY 로 국적별 대출 수를 셀 수 있어요.", 0, [table("결과", ["LOAN_ID", "COUNTRY"], step2, { 0: "done", 1: "done", 2: "done" })]);
  return {
    id: "sql-9",
    title: "JOIN 이어 붙이기: 열쇠를 따라 건너가기",
    intro: ["표 세 개를 잇는 것도 두 개씩 차례로 붙이는 것과 같아요.", "각 단계마다 ON 에 '어느 열이 같아야 짝인지'를 적어요."],
    code,
    frames: rec.frames,
  };
}

function recursiveAnim(): Animation {
  const code = [
    "WITH RECURSIVE MONTHS AS (",
    "  SELECT 1 AS MONTH",
    "  UNION ALL",
    "  SELECT MONTH + 1 FROM MONTHS WHERE MONTH < 6",
    ")",
    "SELECT MO.MONTH, COUNT(L.LOAN_ID) AS N",
    "FROM MONTHS MO LEFT JOIN LOANS L ON MONTH(L.LOAN_DATE) = MO.MONTH",
    "GROUP BY MO.MONTH",
  ];
  const loans: Row[] = [
    [1, "2024-01-09"],
    [2, "2024-03-02"],
    [3, "2024-03-20"],
    [4, "2024-06-11"],
  ];
  const rec = new Rec();
  rec.add("1~6월 대출 수를 구하는데, 2·4·5월에는 대출이 없어요. GROUP BY 만 하면 그 달은 줄 자체가 안 생겨요.", 5, [table("LOANS", ["LOAN_ID", "LOAN_DATE"], loans)]);
  const months: Row[] = [];
  for (let m = 1; m <= 6; m++) {
    months.push([m]);
    rec.add(
      m === 1 ? "재귀의 시작 행: SELECT 1 AS MONTH. 번호표에 1이 생겼어요." : `직전 행(${m - 1})이 MONTH < 6 이니 MONTH + 1 = ${m}인 행을 새로 만들어요.`,
      m === 1 ? 1 : 3,
      [table("MONTHS", ["MONTH"], months.map((x) => [...x]), { [m - 1]: "cur" })],
    );
  }
  rec.add("6은 MONTH < 6 이 거짓이라 더 만들지 않고 멈춰요. 1~6 번호표 완성.", 3, [table("MONTHS", ["MONTH"], months, Object.fromEntries(months.map((_, i) => [i, "done" as Tone])))]);
  const counts = [1, 0, 2, 0, 0, 1];
  const res: Row[] = months.map((m, i) => [m[0], counts[i]]);
  rec.add("번호표를 왼쪽에 두고 LEFT JOIN: 짝이 있는 달은 대출이 붙고, 짝이 없는 달(2, 4, 5)도 줄은 남아요.", 6, [
    table("MONTHS LEFT JOIN LOANS", ["MONTH", "짝 대출 수"], res, Object.fromEntries(counts.map((c, i) => [i, (c ? "done" : "dim") as Tone]))),
  ]);
  rec.add("COUNT(L.LOAN_ID) 는 NULL 을 세지 않아 빈 달이 0이 돼요. COUNT(*) 였다면 빈 달도 1로 셌을 거예요.", 7, [table("결과", ["MONTH", "N"], res, { 0: "done", 1: "done", 2: "done", 3: "done", 4: "done", 5: "done" })]);
  return {
    id: "sql-10",
    title: "WITH RECURSIVE: 빈 달까지 0으로 채우기",
    intro: ["재귀 WITH 는 시작 행에서 출발해 '직전 행 + 1'을 조건이 거짓이 될 때까지 반복해요.", "만든 번호표를 왼쪽에 두고 LEFT JOIN 하면 데이터에 없는 값도 0으로 나와요."],
    code,
    frames: rec.frames,
  };
}

const FACTORY: Record<number, () => Animation> = {
  1: whereAnim,
  2: orderAnim,
  3: groupAnim,
  4: caseAnim,
  5: joinAnim,
  6: subqueryAnim,
  7: windowAnim,
  8: pivotAnim,
  9: multiJoinAnim,
  10: recursiveAnim,
};
const cache = new Map<number, Animation>();

export function getSqlViz(level: number): Animation | undefined {
  const f = FACTORY[level];
  if (!f) return undefined;
  let a = cache.get(level);
  if (!a) {
    a = f();
    cache.set(level, a);
  }
  return a;
}
