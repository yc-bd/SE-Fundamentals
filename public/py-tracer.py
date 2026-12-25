# Step-by-step tracer behind "한 줄씩 실행해 보기" (like Python Tutor).
# Loaded by public/py-runner.mjs into Pyodide, and by scripts/trace.check.ts
# into native Python. __cgg_trace(code, stdin) returns JSON:
#   { steps: Step[], stdout, truncated }
# A step is one line that has just finished (or a call/return), with a "fact"
# saying what it did and the variables and objects right after it. Facts hold
# only data; the Korean text is written by src/games/algo/trace.ts, which also
# documents the format.
import ast
import builtins
import collections
import io
import json
import sys
import types

_FILE = "solution.py"
_SCALAR = (int, float, complex, bool, str, bytes, type(None))
_BOX = (list, dict, set, frozenset, tuple, collections.deque)
_HIDDEN = (types.ModuleType, types.FunctionType, types.BuiltinFunctionType, types.MethodType, type)
_MAX_ITEMS = 24
_MAX_OBJECTS = 60
_MAX_FRAMES = 7

# Calls that can be evaluated a second time without changing the program.
_PURE_FUNCS = {
    "len", "min", "max", "sum", "abs", "range", "sorted", "int", "str", "float", "bool", "ord", "chr", "round",
    "divmod", "any", "all", "tuple", "set", "list", "dict", "zip", "enumerate", "map", "reversed", "bisect_left", "bisect_right",
}
_PURE_METHODS = {
    "get", "count", "index", "find", "items", "keys", "values", "split", "join", "strip", "lstrip", "rstrip", "replace", "upper",
    "lower", "isdigit", "isalpha", "isalnum", "startswith", "endswith", "copy",
}
# Calls that change something or read input: running the line gives each of them its own
# value, so values looked up beforehand must not be written into such an expression.
_IMPURE = {
    "pop", "popleft", "popitem", "heappop", "heappushpop", "heapreplace", "next", "input", "readline", "read", "readlines",
    "append", "appendleft", "add", "remove", "discard", "insert", "extend", "update", "setdefault", "sort", "reverse", "clear", "heappush", "heapify",
}
_PURE_NODES = (
    ast.Expression, ast.Name, ast.Constant, ast.Compare, ast.BoolOp, ast.BinOp, ast.UnaryOp, ast.Subscript, ast.Slice, ast.Call,
    ast.Attribute, ast.Tuple, ast.List, ast.Set, ast.Dict, ast.IfExp, ast.ListComp, ast.SetComp, ast.DictComp, ast.GeneratorExp,
    ast.comprehension, ast.Lambda, ast.arguments, ast.arg, ast.Starred, ast.JoinedStr, ast.FormattedValue, ast.keyword,
    ast.expr_context, ast.operator, ast.boolop, ast.unaryop, ast.cmpop,
)


class _Stop(BaseException):
    pass


class _NoValue(Exception):
    pass


class _Stdin(io.TextIOWrapper):
    """Standard input that remembers the lines the program has read."""

    def __init__(self, data):
        super().__init__(io.BytesIO(data.encode()), encoding="utf-8")
        self.lines = []

    def readline(self, *a):
        s = super().readline(*a)
        if s:
            self.lines.append(s.rstrip("\n"))
        return s

    def __next__(self):
        s = self.readline()
        if not s:
            raise StopIteration
        return s

    def read(self, *a):
        s = super().read(*a)
        self.lines.extend(s.splitlines())
        return s


def _u16(s):
    return len(s.encode("utf-16-le", "surrogatepass")) // 2


def _short(v, limit=60):
    """Compact repr: containers look like plain literals, long ones are cut."""
    try:
        if isinstance(v, collections.deque):
            v = list(v)
        elif isinstance(v, dict) and type(v) is not dict:
            v = dict(v)
        if isinstance(v, (list, tuple)) and len(v) > 40:
            v = list(v[:40])
        if hasattr(v, "__next__"):
            return type(v).__name__ + "(…)"
        if isinstance(v, types.FunctionType):
            return "함수" if v.__name__ == "<lambda>" else v.__name__
        s = repr(v)
    except Exception:
        s = type(v).__name__
    return s if len(s) <= limit else s[: limit - 1] + "…"


def _flat(v, depth=0):
    if isinstance(v, _SCALAR):
        return True
    return isinstance(v, tuple) and depth < 3 and len(v) <= 8 and all(_flat(x, depth + 1) for x in v)


class _Heap:
    """Numbers objects in the order they appear and keeps them alive, so an id is never reused."""

    def __init__(self):
        self.ids = {}
        self.keep = []

    def num(self, v):
        n = self.ids.get(id(v))
        if n is None:
            n = self.ids[id(v)] = len(self.keep) + 1
            self.keep.append(v)
        return n

    def snapshot(self, frames):
        objects = {}
        todo = []

        def val(v):
            if isinstance(v, _BOX) and not (isinstance(v, tuple) and _flat(v)):
                n = self.num(v)
                if n in objects:
                    return {"o": n}
                if len(objects) >= _MAX_OBJECTS:
                    return {"r": _short(v, 24)}
                objects[n] = None
                todo.append((n, v))
                return {"o": n}
            return {"r": _short(v, 40)}

        out = []
        for name, key, scope, ret in frames:
            f = {"name": name, "key": key, "vars": [[k, val(v)] for k, v in scope]}
            if ret is not None:
                f["ret"] = val(ret[0])
            out.append(f)
        while todo:
            n, v = todo.pop(0)
            size = len(v)
            obj = {"t": type(v).__name__, "size": size}
            if isinstance(v, dict):
                obj["pairs"] = [[val(k), val(x)] for k, x in list(v.items())[:_MAX_ITEMS]]
            else:
                items = list(v) if size <= _MAX_ITEMS else None
                if items is None:
                    if isinstance(v, (set, frozenset)):
                        items = [x for _, x in zip(range(_MAX_ITEMS), v)]
                    else:
                        items = [v[i] for i in range(_MAX_ITEMS - 3)] + [v[i] for i in range(size - 3, size)]
                        obj["gap"] = _MAX_ITEMS - 3
                obj["items"] = [val(x) for x in items]
            objects[n] = obj
        return out, objects


class _Source:
    """The program, with one line number per statement.

    Python reports progress by line, so in "a = 1; b = 2" or "if x: y = 2" the
    second statement would go unseen. Such statements get a made-up line number
    in `compiled`; `real` maps it back to the line on screen."""

    def __init__(self, code):
        self.tree = ast.parse(code, _FILE)
        self.compiled = ast.parse(code, _FILE)
        self.real = {}
        self._split(self.tree.body, self.compiled.body, 0, [len(code.split("\n")) + 1000])
        self.rows = [r.encode() for r in code.split("\n")]
        self.at = {}
        self.funcs = set()
        for node in ast.walk(self.tree):
            for child in ast.iter_child_nodes(node):
                child.parent = node
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                self.funcs.add(node.name)
        self._index(self.tree.body)

    def _split(self, body, twins, taken, fresh):
        """`taken`: last line used by the statement before (or by the header above)."""
        for s, twin in zip(body, twins):
            head = s.lineno
            if s.lineno <= taken:
                head = fresh[0]
                fresh[0] += 1
                self.real[head] = s.lineno
                for n in ast.walk(twin):
                    if hasattr(n, "lineno"):
                        n.lineno = n.end_lineno = head
            taken = s.end_lineno
            for key in ("body", "orelse", "finalbody"):
                if getattr(s, key, None):
                    self._split(getattr(s, key), getattr(twin, key), self._above(s, key), fresh)
            for h, h2 in zip(getattr(s, "handlers", []), getattr(twin, "handlers", [])):
                self._split(h.body, h2.body, h.lineno, fresh)
            s.at = head

    @staticmethod
    def _above(s, key):
        """Line of the header or of the last statement above the block `key` of `s`."""
        if key == "body":
            heads = [getattr(s, k, None) for k in ("test", "iter", "returns")] + list(getattr(getattr(s, "args", None), "args", []))
            return max([s.lineno, *(h.end_lineno for h in heads if h is not None)])
        return s.body[-1].end_lineno

    def shown(self, line):
        return self.real.get(line, line)

    def within(self, line, body):
        """Whether the statement at `line` is part of the block `body`."""
        node = self.at.get(line)
        while node is not None:
            if any(node is s for s in body):
                return True
            node = getattr(node, "parent", None)
        return False

    def _index(self, body):
        for s in body:
            if s.at != s.lineno:
                self.at[s.at] = s
            last = s.end_lineno
            inner = [getattr(s, k, None) or [] for k in ("body", "orelse", "finalbody")]
            for h in getattr(s, "handlers", []):
                inner.append(h.body)
            if inner[0]:
                last = max(s.lineno, inner[0][0].lineno - 1)
            if s.at == s.lineno:
                for n in range(s.lineno, last + 1):
                    self.at.setdefault(n, s)
            for b in inner:
                self._index(b)

    def text(self, node):
        a, b = node.lineno - 1, node.end_lineno - 1
        if a == b:
            return self.rows[a][node.col_offset : node.end_col_offset].decode()
        parts = [self.rows[a][node.col_offset :], *self.rows[a + 1 : b], self.rows[b][: node.end_col_offset]]
        return " ".join(p.decode().strip() for p in parts)

    def calls_user(self, node):
        return any(isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id in self.funcs for n in ast.walk(node))


def _bound(node):
    """Names a comprehension or lambda inside `node` makes up."""
    out = set()
    for n in ast.walk(node):
        if isinstance(n, ast.comprehension):
            out |= {x.id for x in ast.walk(n.target) if isinstance(x, ast.Name)}
        elif isinstance(n, ast.arg):
            out.add(n.arg)
    return out


def _peek(node, env):
    """Value of a side-effect-free expression, or _NoValue."""
    bound = _bound(node)
    for n in ast.walk(node):
        if not isinstance(n, _PURE_NODES):
            raise _NoValue
        if isinstance(n, ast.Name) and n.id not in bound:
            v = env.get(n.id, getattr(builtins, n.id, None))
            if hasattr(v, "__next__") or isinstance(v, types.FunctionType):
                raise _NoValue
        elif isinstance(n, ast.Call):
            f = n.func
            if isinstance(f, ast.Name):
                real = env.get(f.id, getattr(builtins, f.id, None))
                if f.id not in _PURE_FUNCS or isinstance(real, types.MethodType):
                    raise _NoValue
            elif not (isinstance(f, ast.Attribute) and f.attr in _PURE_METHODS):
                raise _NoValue
        elif isinstance(n, ast.Subscript) and any(isinstance(env.get(x.id), collections.defaultdict) for x in ast.walk(n.value) if isinstance(x, ast.Name)):
            # Reading a missing key would create it.
            if not isinstance(n.value, ast.Name) or _bound(n.slice) or _peek(n.slice, env) not in env[n.value.id]:
                raise _NoValue
    try:
        tree = ast.Expression(node)
        return eval(compile(tree, "<peek>", "eval"), dict(env))
    except Exception:
        raise _NoValue from None


def _impure(node):
    for n in ast.walk(node):
        if isinstance(n, ast.Call):
            name = n.func.id if isinstance(n.func, ast.Name) else getattr(n.func, "attr", None)
            if name in _IMPURE:
                return True
    return False


def _sub(src, node, env, used=None):
    """Source of `node` with small values written in place of names: "lo + hi" -> "1 + 8".
    `used` collects which name gave which value: ["lo", "1"], ["hi", "8"]."""
    if node.lineno != node.end_lineno or src.calls_user(node) or _impure(node):
        return None
    base = node.col_offset
    raw = src.rows[node.lineno - 1][base : node.end_col_offset]
    edits = []

    def visit(n, parent, is_top):
        if isinstance(n, (ast.Lambda, ast.ListComp, ast.SetComp, ast.DictComp, ast.GeneratorExp, ast.JoinedStr, ast.Constant)):
            return
        if isinstance(n, (ast.Name, ast.Subscript, ast.Call)) and not (is_top and not isinstance(n, ast.Name)):
            try:
                v = _peek(n, env)
                small = _short(v, 32)
                if (isinstance(v, _SCALAR) or isinstance(v, _BOX)) and not small.endswith("…"):
                    if isinstance(v, (int, float)) and small.startswith("-") and isinstance(parent, (ast.BinOp, ast.UnaryOp)):
                        small = f"({small})"
                    edits.append((n.col_offset - base, n.end_col_offset - base, small))
                    if used is not None and not isinstance(n, ast.Call) and [src.text(n), _short(v, 32)] not in used:
                        used.append([src.text(n), _short(v, 32)])
                    return
            except _NoValue:
                pass
        if isinstance(n, ast.Call):
            for a in n.args:
                visit(a, n, False)
        elif isinstance(n, ast.Subscript):
            visit(n.slice, n, False)
        elif not isinstance(n, ast.Attribute):
            for c in ast.iter_child_nodes(n):
                if isinstance(c, ast.expr):
                    visit(c, n, False)

    visit(node, None, True)
    for a, b, s in sorted(edits, reverse=True):
        raw = raw[:a] + s.encode() + raw[b:]
    text = raw.decode()
    return None if text == src.text(node) else text


def _load(node, src):
    return ast.parse(src.text(node), mode="eval").body


def _env(frame):
    return {**frame.f_globals, **frame.f_locals}


def _value(node, env, limit=60):
    try:
        return _short(_peek(node, env), limit)
    except _NoValue:
        return None


class _Tracer:
    def __init__(self, code, data, max_steps):
        self.src = _Source(code)
        self.max = max_steps
        self.out = io.StringIO()
        self.stdin = _Stdin(data)
        self.steps = []
        self.heap = _Heap()
        self.stack = []  # one record per active frame
        self.serial = 0
        self.truncated = False
        self.crash = None

    # ---- snapshots
    def snap(self, line, fact, ret=None):
        shown = self.stack if len(self.stack) <= _MAX_FRAMES else [self.stack[0], *self.stack[-(_MAX_FRAMES - 1) :]]
        frames = []
        for rec in shown:
            scope = [(k, v) for k, v in rec["frame"].f_locals.items() if not k.startswith(("__", ".")) and not isinstance(v, _HIDDEN)]
            frames.append((rec["name"], rec["key"], scope, ret if rec is self.stack[-1] else None))
        frames, objects = self.heap.snapshot(frames)
        step = {"line": self.src.shown(line), "fact": fact, "frames": frames, "heap": objects, "out": _u16(self.out.getvalue()), "read": len(self.stdin.lines)}
        if len(shown) < len(self.stack):
            step["hidden"] = len(self.stack) - len(shown)
        return step

    def add(self, line, fact, ret=None):
        if len(self.steps) >= self.max:
            self.truncated = True
            raise _Stop
        self.steps.append(self.snap(line, fact, ret))

    # ---- what a line is about to do
    def begin(self, rec, line):
        stmt = self.src.at.get(line)
        env = _env(rec["frame"])
        info = {"stmt": stmt, "line": line, "out": len(self.out.getvalue()), "read": len(self.stdin.lines), "env": env}
        rec["pending"] = info
        if stmt is None:
            return
        src = self.src
        used = []
        fact = info["fact"] = {"op": "other", "src": src.text(stmt) if stmt.lineno == stmt.end_lineno else ""}
        if isinstance(stmt, (ast.Assign, ast.AnnAssign)) and stmt.value is not None:
            targets = stmt.targets if isinstance(stmt, ast.Assign) else [stmt.target]
            info["targets"] = [t for x in targets for t in (x.elts if isinstance(x, (ast.Tuple, ast.List)) else [x])]
            info["old"] = [_value(_load(t, src), env) if isinstance(t, ast.Subscript) else None for t in info["targets"]]
            info["was"] = [self.contents(t, env) for t in info["targets"]]
            fact.update(op="assign", src=src.text(stmt.value), sub=_sub(src, stmt.value, env, used))
            if len(targets) == 1 and len(info["targets"]) > 1:
                fact["pack"] = True  # x, y = …
                names = {n.id for n in ast.walk(stmt.value) if isinstance(n, ast.Name)}
                fact["reads"] = [t.id for t in info["targets"] if isinstance(t, ast.Name) and t.id in names and t.id in env]
            self.sharing(stmt.value, env, fact, info)
            if isinstance(stmt.value, ast.Call):
                self.call(stmt.value, env, fact, info)
        elif isinstance(stmt, ast.AugAssign):
            t = _load(stmt.target, src)
            fact.update(op="aug", target=src.text(stmt.target), tsub=self.slot(stmt.target, env), old=_value(t, env), src=src.text(stmt.value), sub=_sub(src, stmt.value, env, used))
            fact["sym"] = src.text(stmt)[len(src.text(stmt.target)) :].strip().split("=")[0]
            fact["rhs"] = _value(stmt.value, env)
        elif isinstance(stmt, ast.For):
            fact.update(op="for", target=src.text(stmt.target), iter=src.text(stmt.iter))
            last = rec.get("last")
            inside = last is not None and src.within(last, [stmt])
            loops = rec["loops"]
            if not inside or stmt.at not in loops:
                loops[stmt.at] = {"n": 0, "size": self.size(stmt.iter, env)}
        elif isinstance(stmt, (ast.If, ast.While)):
            fact.update(op="while" if isinstance(stmt, ast.While) else "if", src=src.text(stmt.test), sub=_sub(src, stmt.test, env, used))
            try:
                fact["truth"] = bool(_peek(stmt.test, env))
            except _NoValue:
                pass
            if isinstance(stmt.test, ast.BoolOp) and not src.calls_user(stmt.test):
                fact["join"] = "and" if isinstance(stmt.test.op, ast.And) else "or"
                fact["parts"] = self.parts(stmt.test, env)
            elif isinstance(stmt.test, ast.Compare) and len(stmt.test.ops) > 1 and "truth" in fact and stmt.test.lineno == stmt.test.end_lineno:
                links = self.links(stmt.test, env)
                if links:
                    fact.update(join="and", parts=links)
        elif isinstance(stmt, ast.Return):
            fact.update(op="return", src=src.text(stmt.value) if stmt.value else "", sub=_sub(src, stmt.value, env, used) if stmt.value else None)
        elif isinstance(stmt, ast.Expr) and isinstance(stmt.value, ast.Call):
            c = stmt.value
            if isinstance(c.func, ast.Name) and c.func.id == "print":
                fact.update(op="print", args=[{"src": src.text(a), "val": _value(a, env)} for a in c.args if not isinstance(a, ast.Constant)])
            elif src.calls_user(c):
                fact.update(op="ucall", src=src.text(c))
            else:
                self.call(c, env, fact, info)
                if "fn" in fact:
                    fact["op"] = "call"
        elif isinstance(stmt, ast.FunctionDef):
            fact.update(op="def", name=stmt.name)
        elif isinstance(stmt, (ast.Import, ast.ImportFrom)):
            fact.update(op="import", names=[a.name for a in stmt.names], module=getattr(stmt, "module", None))
        elif isinstance(stmt, (ast.Global, ast.Nonlocal)):
            fact.update(op="global", names=stmt.names)
        elif isinstance(stmt, (ast.Break, ast.Continue, ast.Pass)):
            fact.update(op=type(stmt).__name__.lower())
        if used and fact.get("sub"):
            fact["used"] = used

    def links(self, test, env):
        """first > x > second is first > x and x > second."""
        out = []
        ends = [test.left, *test.comparators]
        row = self.src.rows[test.lineno - 1]
        for a, b in zip(ends, ends[1:]):
            text = row[a.col_offset : b.end_col_offset].decode()
            try:
                node = ast.parse(text, mode="eval").body
            except SyntaxError:  # (a) < b < c
                return None
            sub = " ".join(x for x in (_sub(self.src, a, env) or self.src.text(a), row[a.end_col_offset : b.col_offset].decode().strip(), _sub(self.src, b, env) or self.src.text(b)))
            out.append({"src": text, "sub": sub, "truth": bool(_peek(node, env))})
            if not out[-1]["truth"]:
                break
        return out

    def contents(self, target, env):
        """What a list or dict holds before a cell with a hard-to-know index changes: ans[st.pop()] = i."""
        if not isinstance(target, ast.Subscript) or isinstance(target.slice, ast.Slice) or self.slot(target, env) is not None:
            return None
        try:
            box = _peek(_load(target.value, self.src), env)
        except _NoValue:
            return None
        return (box, box.copy()) if isinstance(box, (list, dict)) and len(box) <= 2000 else None

    def changed_cell(self, target, was):
        """(name of the cell, value) of the one cell that differs from `was`."""
        box, old = was
        if isinstance(box, dict):
            keys = [k for k in box if k not in old or box[k] is not old[k]]
        else:
            keys = [i for i in range(len(box)) if len(old) == len(box) and box[i] is not old[i]]
        if len(keys) != 1 or not _flat(keys[0]):
            return None, None
        return f"{self.src.text(target.value)}[{_short(keys[0], 24)}]", _short(box[keys[0]])

    def parts(self, test, env):
        out = []
        for v in test.values:
            part = {"src": self.src.text(v), "sub": _sub(self.src, v, env)}
            out.append(part)
            try:
                part["truth"] = bool(_peek(v, env))
            except _NoValue:
                break
            if part["truth"] != isinstance(test.op, ast.And):
                break  # Python stops here too
        return out

    def size(self, node, env):
        try:
            v = env.get(node.id) if isinstance(node, ast.Name) else None
            return len(v) if isinstance(v, _BOX) else None
        except Exception:
            return None

    def slot(self, target, env):
        """dp[i] -> dp[3], when the index is known."""
        if not isinstance(target, ast.Subscript) or isinstance(target.slice, ast.Slice):
            return None
        base = self.slot(target.value, env) or self.src.text(target.value)
        i = _value(target.slice, env, 24)
        return None if i is None else f"{base}[{i}]"

    def sharing(self, value, env, fact, info):
        """Is the value the same object as an existing one, or a copy of it?"""
        text = self.src.text
        if isinstance(value, (ast.Name, ast.Subscript)) and not (isinstance(value, ast.Subscript) and isinstance(value.slice, ast.Slice)):
            try:
                v = _peek(value, env)
            except _NoValue:
                return
            if isinstance(v, _BOX) and not isinstance(v, (tuple, frozenset)):
                info["same"] = (v, text(value))
            return
        origin = None
        deep = False
        if isinstance(value, ast.Subscript) and isinstance(value.slice, ast.Slice) and not (value.slice.lower or value.slice.upper or value.slice.step):
            origin = value.value
        elif isinstance(value, ast.Call) and isinstance(value.func, ast.Attribute) and value.func.attr == "copy" and not value.args:
            origin = value.func.value
        elif isinstance(value, ast.Call) and isinstance(value.func, ast.Name) and value.func.id == "list" and len(value.args) == 1:
            origin = value.args[0]
        elif isinstance(value, ast.ListComp) and len(value.generators) == 1 and not value.generators[0].ifs:
            g = value.generators[0]
            e = value.elt
            if isinstance(g.target, ast.Name) and isinstance(e, ast.Subscript) and isinstance(e.slice, ast.Slice) and not (e.slice.lower or e.slice.upper or e.slice.step) and isinstance(e.value, ast.Name) and e.value.id == g.target.id:
                origin, deep = g.iter, True
        if isinstance(origin, (ast.Name, ast.Subscript)):
            try:
                v = _peek(origin, env)
            except _NoValue:
                return
            if isinstance(v, list):
                nested = any(isinstance(x, _BOX) and not _flat(x) for x in v)
                fact["copy"] = {"of": text(origin), "kind": "deep" if deep else "shallow" if nested else "flat"}

    def call(self, c, env, fact, info):
        """Method calls and heapq functions: who is changed, with what."""
        f, args = c.func, list(c.args)
        if isinstance(f, ast.Attribute) and isinstance(f.value, ast.Name) and isinstance(env.get(f.value.id), types.ModuleType):
            name, target = f.attr, args.pop(0) if args and f.attr.startswith("heap") else None
        elif isinstance(f, ast.Name) and f.id.startswith("heap"):
            name, target = f.id, args.pop(0) if args else None
        elif isinstance(f, ast.Attribute):
            name, target = f.attr, f.value
        else:
            return
        if target is None or not isinstance(target, (ast.Name, ast.Subscript)):
            return
        node = _load(target, self.src)
        try:
            before = env[node.id] if isinstance(node, ast.Name) else _peek(node, env)
        except (_NoValue, KeyError):
            before = None  # e.g. a defaultdict key that does not exist yet
        if before is not None and (not isinstance(before, _BOX) or isinstance(before, (tuple, frozenset))):
            return
        info["recv"] = node
        fact.update(fn=name, recv=self.src.text(target), rsub=self.slot(target, env), old=None if before is None else _short(before), kind=type(before).__name__)
        fact["args"] = [{"src": self.src.text(a), "val": _value(a, env)} for a in args]

    # ---- what it did
    def finish(self, rec, next_line, ret=None):
        info = rec.pop("pending", None)
        if info is None or info["stmt"] is None:
            return False
        stmt, fact = info["stmt"], info["fact"]
        env = _env(rec["frame"])
        op = fact["op"]
        if op == "assign":
            fact["targets"] = []
            for k, (t, old, was) in enumerate(zip(info["targets"], info["old"], info["was"])):
                node = _load(t.value if isinstance(t, ast.Starred) else t, self.src)
                # In "a[i], i = …" the cell was chosen before i changed.
                then = dict(env)
                for later in info["targets"][k:]:
                    if isinstance(later, ast.Name) and isinstance(t, ast.Subscript) and later.id in info["env"]:
                        then[later.id] = info["env"][later.id]
                sub, val = self.slot(t, then), _value(node, then)
                if isinstance(t, ast.Subscript):
                    moved = {x.id for x in info["targets"][:k] if isinstance(x, ast.Name)} & {n.id for n in ast.walk(t.slice) if isinstance(n, ast.Name)}
                    if moved:
                        old = None
                if was is not None:
                    sub, val = self.changed_cell(t, was)
                item = {"src": self.src.text(t), "sub": sub, "val": val, "old": old}
                if val is None and isinstance(node, ast.Name):
                    v = env.get(node.id)
                    item["lazy"] = "iter" if hasattr(v, "__next__") else "func" if callable(v) else None
                fact["targets"].append(item)
            if "same" in info and len(info["targets"]) == 1:
                fact["alias"] = info["same"][1]
                fact["kind"] = type(info["same"][0]).__name__
        elif op == "aug":
            node = _load(stmt.target, self.src)
            fact["val"] = _value(node, env)
            if fact["rhs"] is None and fact["sym"] in "+-":
                # total += q.pop(): work out what was added.
                try:
                    diff = _peek(node, env) - ast.literal_eval(fact["old"])
                    if isinstance(diff, int):
                        fact["rhs"] = str(diff if fact["sym"] == "+" else -diff)
                except Exception:
                    pass
            try:
                fact["box"] = isinstance(_peek(node, env), (list, set, dict, collections.deque))
            except _NoValue:
                pass
        elif op == "for":
            loop = rec["loops"].setdefault(stmt.at, {"n": 0, "size": None})
            goes_in = next_line is not None and self.src.within(next_line, stmt.body)
            fact["done"] = not goes_in
            fact["n"] = loop["n"] = loop["n"] + (1 if goes_in else 0)
            if goes_in:
                fact["val"] = _value(_load(stmt.target, self.src), env)
            now = self.size(stmt.iter, env)
            if loop["size"] is not None and now != loop["size"] and fact["n"] + fact["done"] > 1:
                fact["resized"] = [loop["size"], now]
        elif op in ("if", "while"):
            fact["truth"] = next_line is not None and self.src.within(next_line, stmt.body)
            fact["els"] = next_line is not None and self.src.within(next_line, stmt.orelse)
        if "recv" in info:
            fact["now"] = _value(info["recv"], env) if op == "call" or op == "assign" else None
        if op == "print":
            fact["text"] = self.out.getvalue()[info["out"] :][:200]
        got = self.stdin.lines[info["read"] :]
        if got:
            fact["got"] = [g[:40] for g in got[:3]]
            fact["gotn"] = len(got)
        rec["last"] = info["line"]
        self.add(info["line"], fact, ret)
        return True

    # ---- sys.settrace callbacks
    def on_call(self, frame, event, arg):
        code = frame.f_code
        if code.co_filename != _FILE or (code.co_name.startswith("<") and code.co_name != "<module>") or not code.co_flags & 2 and code.co_name != "<module>":
            return None
        self.serial += 1
        rec = {"frame": frame, "name": code.co_name, "key": self.serial, "loops": {}}
        self.stack.append(rec)
        if code.co_name != "<module>":
            names = code.co_varnames[: code.co_argcount]
            args = [{"src": n, "val": _short(frame.f_locals.get(n)), "box": isinstance(frame.f_locals.get(n), (list, dict, set, collections.deque))} for n in names]
            depth = sum(r["name"] == code.co_name for r in self.stack)
            self.add(code.co_firstlineno, {"op": "enter", "fn": code.co_name, "args": args, "depth": depth})
        return self.on_event

    def on_event(self, frame, event, arg):
        rec = self.stack[-1]
        if rec["frame"] is not frame:
            return self.on_event
        if event == "line":
            line = frame.f_lineno
            stmt = self.src.at.get(line)
            p = rec.get("pending")
            # A comprehension or an expression over several lines reports its line many times.
            if p and p["stmt"] is stmt and stmt is not None and self.repeats(stmt):
                return self.on_event
            rec.pop("exc", None)
            self.finish(rec, line)
            self.begin(rec, line)
        elif event == "exception":
            if not rec.get("exc"):
                rec["exc"] = True
                if self.crash is None or self.crash[0] is not arg[1]:
                    p = rec.get("pending")
                    self.crash = (arg[1], self.snap(p["line"] if p else frame.f_lineno, {"op": "error"}))
        elif event == "return":
            if not rec.get("exc"):
                p = rec.get("pending")
                is_return = p is not None and isinstance(p["stmt"], ast.Return)
                if is_return and rec["name"] != "<module>":
                    p["fact"]["val"] = _short(arg)
                    p["fact"]["fn"] = rec["name"]
                line = p["line"] if p else frame.f_lineno
                self.finish(rec, None, (arg,) if is_return else None)
                if not is_return and rec["name"] != "<module>":
                    self.add(line, {"op": "leave", "fn": rec["name"]}, (None,))
            self.stack.pop()
        return self.on_event

    def repeats(self, stmt):
        head = [stmt.test] if isinstance(stmt, (ast.If, ast.While)) else [stmt.iter] if isinstance(stmt, ast.For) else [stmt]
        if isinstance(stmt, (ast.If, ast.While, ast.For)):
            return any(isinstance(n, ast.comprehension) for h in head for n in ast.walk(h))
        return stmt.lineno != stmt.end_lineno or any(isinstance(n, ast.comprehension) for n in ast.walk(stmt))

    def run(self, code):
        old = sys.stdin, sys.stdout, sys.getrecursionlimit()
        sys.stdin, sys.stdout = self.stdin, self.out
        try:
            compiled = compile(self.src.compiled, _FILE, "exec")
            sys.settrace(self.on_call)
            try:
                exec(compiled, {"__name__": "__main__"})
            finally:
                sys.settrace(None)
        except (_Stop, SystemExit):
            pass
        except BaseException as e:
            if self.crash and self.crash[0] is e:
                step = self.crash[1]
                step["fact"] = {"op": "error", "type": type(e).__name__, "msg": str(e)[:200]}
                self.steps.append(step)
            else:
                raise
        finally:
            sys.stdin, sys.stdout = old[0], old[1]
            sys.setrecursionlimit(old[2])


def __cgg_trace(code, data, max_steps=1000):
    try:
        t = _Tracer(code, data, max_steps)
    except SyntaxError as e:
        fact = {"op": "error", "type": type(e).__name__, "msg": str(e.msg)}
        return json.dumps({"steps": [{"line": e.lineno or 1, "fact": fact, "frames": [], "heap": {}, "out": 0, "read": 0}], "stdout": "", "truncated": False})
    t.run(code)
    return json.dumps({"steps": t.steps, "stdout": t.out.getvalue(), "truncated": t.truncated}, ensure_ascii=False)
