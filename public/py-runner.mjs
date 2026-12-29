/* Python runner module worker for the algorithm game.
 * Runs user code with Pyodide (CPython on WebAssembly), entirely in the browser.
 * Messages in:  { type: "run", id, code, input }
 *               { type: "call", id, code, args }     (solution(*args); args is a JSON list as text)
 *               { type: "trace", id, code, input }   (step by step, py-tracer.py)
 * Messages out: { type: "ready" } | { type: "load-error", message }
 *               { type: "result", id, stdout, error, timeMs }
 *               { type: "called", id, value: JSON text | null, problem, stdout, error, timeMs }
 *               { type: "trace-start", id } | { type: "traced", id, trace: JSON string | null, error }
 * The main thread enforces time limits by terminating this worker.
 */
const PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";

const HARNESS = `
import sys, io, json, time, traceback

def __cgg_error(e):
    frames = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == "solution.py"]
    return "".join(traceback.format_list(frames)) + "".join(traceback.format_exception_only(type(e), e))

def __cgg_run(code, data):
    out = io.StringIO()
    old_in, old_out = sys.stdin, sys.stdout
    sys.stdin = io.TextIOWrapper(io.BytesIO(data.encode()), encoding="utf-8")
    sys.stdout = out
    err = None
    try:
        exec(compile(code, "solution.py", "exec"), {"__name__": "__main__"})
    except SystemExit:
        pass
    except BaseException as e:
        err = __cgg_error(e)
    finally:
        sys.stdin, sys.stdout = old_in, old_out
    return out.getvalue(), err

def __cgg_call(code, args):
    # Returns (value as JSON text, problem, stdout, error, ms).
    # problem: "missing" (no solution function), "none" (returned nothing), "type" (not a plain value).
    out = io.StringIO()
    old_in, old_out = sys.stdin, sys.stdout
    args = json.loads(args)
    sys.stdin, sys.stdout = io.StringIO(""), out
    value = problem = err = None
    t0 = time.perf_counter()
    try:
        scope = {"__name__": "solution"}
        exec(compile(code, "solution.py", "exec"), scope)
        fn = scope.get("solution")
        if callable(fn):
            result = fn(*args)
        else:
            problem = "missing"
    except BaseException as e:
        err = __cgg_error(e)
    ms = (time.perf_counter() - t0) * 1000
    sys.stdin, sys.stdout = old_in, old_out
    if not err and not problem:
        if result is None:
            problem = "none"
        else:
            try:
                value = json.dumps(result, ensure_ascii=False)
            except (TypeError, ValueError, RecursionError):
                problem, value = "type", type(result).__name__
    return value, problem, out.getvalue(), err, ms
`;

let pyodide = null;

async function boot() {
  try {
    // Pyodide 314 only supports module workers.
    const { loadPyodide } = await import(PYODIDE_URL + "pyodide.mjs");
    pyodide = await loadPyodide({ indexURL: PYODIDE_URL });
    pyodide.runPython(HARNESS);
    postMessage({ type: "ready" });
  } catch (e) {
    postMessage({ type: "load-error", message: String((e && e.message) || e) });
  }
}

const booting = boot();

/** Loads the tracer the first time it is needed. */
let tracer = null;
async function loadTracer() {
  const res = await fetch("/py-tracer.py");
  if (!res.ok) throw new Error("한 줄씩 실행하는 도구를 불러오지 못했어요.");
  pyodide.runPython(await res.text());
}

async function trace(msg) {
  try {
    tracer ??= loadTracer();
    await tracer;
    postMessage({ type: "trace-start", id: msg.id });
    const run = pyodide.globals.get("__cgg_trace");
    const json = run(msg.code, msg.input);
    run.destroy();
    postMessage({ type: "traced", id: msg.id, trace: json, error: null });
  } catch (e) {
    tracer = null;
    postMessage({ type: "traced", id: msg.id, trace: null, error: String((e && e.message) || e) });
  }
}

function call(msg) {
  const run = pyodide.globals.get("__cgg_call");
  try {
    const res = run(msg.code, msg.args);
    const [value, problem, stdout, error, ms] = res.toJs();
    res.destroy();
    postMessage({ type: "called", id: msg.id, value: value ?? null, problem: problem ?? null, stdout, error: error ?? null, timeMs: ms });
  } catch (e) {
    postMessage({ type: "called", id: msg.id, value: null, problem: null, stdout: "", error: String((e && e.message) || e), timeMs: 0 });
  } finally {
    run.destroy();
  }
}

onmessage = async (ev) => {
  const msg = ev.data;
  if (msg && msg.type === "trace") {
    await booting;
    if (pyodide) await trace(msg);
    return;
  }
  if (msg && msg.type === "call") {
    await booting;
    if (pyodide) call(msg);
    return;
  }
  if (!msg || msg.type !== "run") return;
  await booting;
  if (!pyodide) return;
  const run = pyodide.globals.get("__cgg_run");
  const t0 = performance.now();
  let stdout = "";
  let error = null;
  try {
    const res = run(msg.code, msg.input);
    const pair = res.toJs();
    res.destroy();
    stdout = pair[0];
    error = pair[1] ?? null;
  } catch (e) {
    error = String((e && e.message) || e);
  } finally {
    run.destroy();
  }
  postMessage({ type: "result", id: msg.id, stdout, error, timeMs: Math.round(performance.now() - t0) });
};
