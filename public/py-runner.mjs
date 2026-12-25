/* Python runner module worker for the algorithm game.
 * Runs user code with Pyodide (CPython on WebAssembly), entirely in the browser.
 * Messages in:  { type: "run", id, code, input }
 *               { type: "trace", id, code, input }   (step by step, py-tracer.py)
 * Messages out: { type: "ready" } | { type: "load-error", message }
 *               { type: "result", id, stdout, error, timeMs }
 *               { type: "trace-start", id } | { type: "traced", id, trace: JSON string | null, error }
 * The main thread enforces time limits by terminating this worker.
 */
const PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";

const HARNESS = `
import sys, io, traceback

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
        frames = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == "solution.py"]
        err = "".join(traceback.format_list(frames)) + "".join(traceback.format_exception_only(type(e), e))
    finally:
        sys.stdin, sys.stdout = old_in, old_out
    return out.getvalue(), err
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

onmessage = async (ev) => {
  const msg = ev.data;
  if (msg && msg.type === "trace") {
    await booting;
    if (pyodide) await trace(msg);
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
