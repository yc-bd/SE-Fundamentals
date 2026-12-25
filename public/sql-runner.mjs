/* SQL runner module worker for the SQL game.
 * Uses Pyodide's built-in sqlite3 (SQLite on WebAssembly) plus the MySQL-style
 * functions in /sql_compat.py. Each run gets a fresh in-memory database.
 * Messages in:  { type: "run", id, setup, query }
 * Messages out: { type: "ready" } | { type: "load-error", message }
 *               { type: "result", id, columns, rows, error, truncated, timeMs }
 * The main thread enforces time limits by terminating this worker.
 */
const PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";
const MAX_ROWS = 2000;

const HARNESS = `
import json, re, sqlite3
import sql_compat

_KO = [
    (r"no such table: (\\S+)", r"테이블 \\1 이(가) 없어요. 테이블 이름의 철자를 확인하세요."),
    (r"no such column: (\\S+)", r"열 \\1 이(가) 없어요. 철자나 테이블 별칭을 확인하세요."),
    (r"ambiguous column name: (\\S+)", r"열 \\1 이(가) 여러 테이블에 있어요. 별칭.열 (예: B.\\1) 로 써 주세요."),
    (r"near \\"(.+?)\\": syntax error", r"\\"\\1\\" 근처에 문법 오류가 있어요."),
    (r"incomplete input", "쿼리가 중간에 끝났어요. 괄호나 따옴표가 닫혔는지 확인하세요."),
    (r"You can only execute one statement at a time.*", "한 번에 하나의 쿼리만 실행할 수 있어요. 세미콜론(;) 뒤를 지워 주세요."),
    (r"misuse of aggregate.*", "집계 함수(COUNT, AVG …)는 WHERE 에 쓸 수 없어요. HAVING 이나 서브쿼리를 쓰세요."),
    (r"misuse of window function.*", "윈도 함수는 WHERE 에 바로 쓸 수 없어요. 서브쿼리로 감싸세요."),
    (r"wrong number of arguments to function (\\S+)\\(\\)", r"함수 \\1 의 인자 개수가 맞지 않아요."),
    (r"no such function: (\\S+)", r"함수 \\1 은(는) 지원하지 않아요."),
]

def _ko(msg):
    for pat, rep in _KO:
        m = re.search(pat, msg)
        if m:
            return m.expand(rep) + "  (" + msg + ")"
    return msg

def _strip(q):
    q = re.sub(r"--[^\\n]*", "", q)
    q = re.sub(r"/\\*.*?\\*/", "", q, flags=re.S)
    q = q.strip()
    while q.endswith(";"):
        q = q[:-1].rstrip()
    return q

def __sql_run(setup, query, limit):
    con = sqlite3.connect(":memory:")
    sql_compat.install(con)
    con.executescript(setup)
    q = _strip(query)
    if not q:
        return json.dumps({"columns": [], "rows": [], "error": "실행할 쿼리가 없어요.", "truncated": False})
    try:
        cur = con.execute(q)
        cols = [d[0] for d in cur.description] if cur.description else []
        rows = cur.fetchmany(limit + 1)
        trunc = len(rows) > limit
        return json.dumps({"columns": cols, "rows": rows[:limit], "error": None if cols else "SELECT 문만 결과가 나와요.", "truncated": trunc}, ensure_ascii=False, default=str)
    except Exception as e:
        return json.dumps({"columns": [], "rows": [], "error": _ko(str(e)), "truncated": False}, ensure_ascii=False)
    finally:
        con.close()
`;

let pyodide = null;

async function boot() {
  try {
    const { loadPyodide } = await import(PYODIDE_URL + "pyodide.mjs");
    pyodide = await loadPyodide({ indexURL: PYODIDE_URL });
    const compat = await (await fetch("/sql_compat.py")).text();
    pyodide.FS.writeFile("/home/pyodide/sql_compat.py", compat);
    pyodide.runPython("import sys; sys.path.insert(0, '/home/pyodide')");
    pyodide.runPython(HARNESS);
    postMessage({ type: "ready" });
  } catch (e) {
    postMessage({ type: "load-error", message: String((e && e.message) || e) });
  }
}

const booting = boot();

onmessage = async (ev) => {
  const msg = ev.data;
  if (!msg || msg.type !== "run") return;
  await booting;
  if (!pyodide) return;
  const run = pyodide.globals.get("__sql_run");
  const t0 = performance.now();
  let out;
  try {
    out = JSON.parse(run(msg.setup, msg.query, msg.limit ?? MAX_ROWS));
  } catch (e) {
    out = { columns: [], rows: [], error: String((e && e.message) || e), truncated: false };
  } finally {
    run.destroy();
  }
  postMessage({ type: "result", id: msg.id, ...out, timeMs: Math.round(performance.now() - t0) });
};
