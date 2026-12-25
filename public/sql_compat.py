"""MySQL-style helper functions for SQLite: the SQL game's fallback engine.

The game normally runs on MariaDB (public/mariadb). SQLite is used only where
that engine cannot start (no cross-origin isolation, too little memory).

Coding tests such as Programmers' SQL problems are written for MySQL.
SQLite has no YEAR(), DATE_FORMAT(), DATEDIFF() or IF(), so we add them
here as user-defined functions. The same file runs in the browser (Pyodide,
public/sql-runner.mjs) and natively (scripts/verify-sql.check.ts).
"""
import datetime as _dt
import math as _math
import re as _re


def _parse(v):
    if v is None:
        return None
    if isinstance(v, (_dt.datetime, _dt.date)):
        return v
    s = str(v).strip()
    for fmt in ("%Y-%m-%d %H:%M:%S", "%Y-%m-%d %H:%M", "%Y-%m-%d"):
        try:
            return _dt.datetime.strptime(s[: len("2000-01-01 00:00:00")], fmt)
        except ValueError:
            pass
    return None


_FMT = {
    "%Y": lambda d: f"{d.year:04d}",
    "%y": lambda d: f"{d.year % 100:02d}",
    "%m": lambda d: f"{d.month:02d}",
    "%c": lambda d: str(d.month),
    "%d": lambda d: f"{d.day:02d}",
    "%e": lambda d: str(d.day),
    "%H": lambda d: f"{d.hour:02d}",
    "%h": lambda d: f"{(d.hour % 12) or 12:02d}",
    "%i": lambda d: f"{d.minute:02d}",
    "%s": lambda d: f"{d.second:02d}",
    "%S": lambda d: f"{d.second:02d}",
    "%p": lambda d: "AM" if d.hour < 12 else "PM",
    "%M": lambda d: d.strftime("%B"),
    "%b": lambda d: d.strftime("%b"),
    "%W": lambda d: d.strftime("%A"),
    "%a": lambda d: d.strftime("%a"),
    "%%": lambda d: "%",
}


def date_format(v, fmt):
    d = _parse(v)
    if d is None or fmt is None:
        return None
    return _re.sub(r"%.", lambda m: _FMT.get(m.group(0), lambda _d: m.group(0)[1:])(d), str(fmt))


def _part(name):
    def f(v):
        d = _parse(v)
        return None if d is None else getattr(d, name)

    return f


def datediff(a, b):
    x, y = _parse(a), _parse(b)
    if x is None or y is None:
        return None
    return (x.date() - y.date()).days


def if_(cond, a, b):
    return a if cond not in (None, 0, "", "0") and cond else b


def concat(*args):
    if any(a is None for a in args):
        return None
    return "".join(_num_str(a) for a in args)


def _num_str(a):
    if isinstance(a, float) and a.is_integer():
        return str(int(a))
    return str(a)


def truncate(x, d):
    if x is None or d is None:
        return None
    d = int(d)
    if d > 0:
        return _math.trunc(x * 10**d) / 10**d
    return _math.trunc(x / 10**-d) * 10**-d


def regexp(pattern, text):
    # SQLite calls regexp(pattern, text) for "text REGEXP pattern".
    if pattern is None or text is None:
        return None
    return 1 if _re.search(str(pattern), str(text), _re.I) else 0


def install(con):
    con.create_function("REGEXP", 2, regexp, deterministic=True)
    con.create_function("REGEXP_LIKE", 2, lambda s, p: regexp(p, s), deterministic=True)
    con.create_function("REGEXP_REPLACE", 3, lambda s, p, r: None if None in (s, p, r) else _re.sub(str(p), str(r), str(s), flags=_re.I), deterministic=True)
    con.create_function("YEAR", 1, _part("year"), deterministic=True)
    con.create_function("MONTH", 1, _part("month"), deterministic=True)
    con.create_function("DAY", 1, _part("day"), deterministic=True)
    con.create_function("DAYOFMONTH", 1, _part("day"), deterministic=True)
    con.create_function("HOUR", 1, _part("hour"), deterministic=True)
    con.create_function("MINUTE", 1, _part("minute"), deterministic=True)
    con.create_function("DATE_FORMAT", 2, date_format, deterministic=True)
    con.create_function("DATEDIFF", 2, datediff, deterministic=True)
    con.create_function("IF", 3, if_, deterministic=True)
    con.create_function("CONCAT", -1, concat, deterministic=True)
    con.create_function("TRUNCATE", 2, truncate, deterministic=True)
