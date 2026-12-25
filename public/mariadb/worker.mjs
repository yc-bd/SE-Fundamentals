import {
  MariaDbEmbeddedError,
  MariaDbEmbeddedStateError
} from "./chunk-6E5MZ2VI.mjs";
import {
  BINARY_CHARSET,
  FieldFlag,
  FieldType,
  MDB_OK
} from "./chunk-NH3IF5SM.mjs";
import {
  init_browser_buffer
} from "./chunk-Q2RTVKWJ.mjs";

// package/src/worker-entry.ts
init_browser_buffer();

// package/src/worker-host.ts
init_browser_buffer();

// package/src/server.ts
init_browser_buffer();

// package/src/connection.ts
init_browser_buffer();

// package/src/result-decoder.ts
init_browser_buffer();
var decoder = new TextDecoder("utf-8", { fatal: false });
function describeColumn(raw) {
  return {
    ...raw.json ? { json: true } : {},
    name: raw.name,
    type: raw.type,
    flags: raw.flags,
    decimals: raw.decimals,
    charsetnr: raw.charsetnr,
    binary: raw.charsetnr === BINARY_CHARSET,
    unsigned: (raw.flags & FieldFlag.UNSIGNED) !== 0,
    nullable: (raw.flags & FieldFlag.NOT_NULL) === 0
  };
}
var BLOB_TYPES = /* @__PURE__ */ new Set([
  FieldType.TINY_BLOB,
  FieldType.MEDIUM_BLOB,
  FieldType.LONG_BLOB,
  FieldType.BLOB
]);
var SMALL_INT_TYPES = /* @__PURE__ */ new Set([
  FieldType.TINY,
  FieldType.SHORT,
  FieldType.LONG,
  FieldType.INT24,
  FieldType.YEAR
]);
var TEMPORAL_TYPES = /* @__PURE__ */ new Set([
  FieldType.DATE,
  FieldType.NEWDATE,
  FieldType.DATETIME,
  FieldType.TIMESTAMP
]);
function decodeValue(bytes, field, options) {
  if (bytes === null) return null;
  if (field.type === FieldType.BIT) return bytes;
  if (field.binary && (BLOB_TYPES.has(field.type) || field.type === FieldType.STRING || field.type === FieldType.VAR_STRING || field.type === FieldType.VARCHAR || field.type === FieldType.GEOMETRY)) {
    return bytes;
  }
  const text = decoder.decode(bytes);
  switch (field.type) {
    case FieldType.TINY:
    case FieldType.SHORT:
    case FieldType.LONG:
    case FieldType.INT24:
    case FieldType.YEAR:
      return Number(text);
    case FieldType.LONGLONG:
      return options.bigIntMode === "bigint" ? BigInt(text) : text;
    case FieldType.FLOAT:
    case FieldType.DOUBLE:
      return Number(text);
    case FieldType.DECIMAL:
    case FieldType.NEWDECIMAL:
      return options.decimalMode === "number" ? Number(text) : text;
    case FieldType.DATE:
    case FieldType.NEWDATE:
    case FieldType.DATETIME:
    case FieldType.TIMESTAMP:
      return options.dateMode === "date" ? toDate(text) : text;
    case FieldType.TIME:
      return text;
    default:
      return text;
  }
}
function toDate(text) {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,6}))?)?$/.exec(
    text
  );
  if (!match) return text;
  const [, year, month, day, hour, minute, second, fraction] = match;
  if (year === "0000" || month === "00" || day === "00") return text;
  const ms = fraction ? Number(fraction.padEnd(3, "0").slice(0, 3)) : 0;
  return new Date(
    Date.UTC(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hour ?? 0),
      Number(minute ?? 0),
      Number(second ?? 0),
      ms
    )
  );
}
var encoder = new TextEncoder();
function encodeParameter(value) {
  if (value === null || value === void 0) return { kind: "null" };
  if (typeof value === "bigint") return { kind: "text", bytes: encoder.encode(value.toString()) };
  if (typeof value === "number") {
    if (!Number.isFinite(value))
      throw new TypeError(`cannot bind ${value}: MariaDB has no representation for it`);
    return { kind: "double", value };
  }
  if (typeof value === "boolean") return { kind: "double", value: value ? 1 : 0 };
  if (typeof value === "string") return { kind: "text", bytes: encoder.encode(value) };
  if (value instanceof Uint8Array) return { kind: "binary", bytes: value };
  if (value instanceof ArrayBuffer) return { kind: "binary", bytes: new Uint8Array(value) };
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) throw new TypeError("cannot bind an Invalid Date");
    const iso = value.toISOString();
    return {
      kind: "text",
      bytes: encoder.encode(`${iso.slice(0, 10)} ${iso.slice(11, 23)}`)
    };
  }
  throw new TypeError(`cannot bind a value of type ${Object.prototype.toString.call(value)}`);
}
function resolveConversion(options) {
  return {
    bigIntMode: options.bigIntMode ?? "bigint",
    decimalMode: options.decimalMode ?? "string",
    dateMode: options.dateMode ?? "string"
  };
}

// package/src/connection.ts
var Connection = class {
  #runtime;
  #handle;
  #conversion;
  #closed = false;
  #tail = Promise.resolve();
  #closePromise;
  #onClose;
  constructor(runtime, handle, conversion, onClose) {
    this.#runtime = runtime;
    this.#handle = handle;
    this.#conversion = conversion;
    this.#onClose = onClose;
  }
  #assertOpen() {
    if (this.#closed) throw new MariaDbEmbeddedStateError("this connection is closed");
  }
  async query(sql) {
    const result = await this.run(sql);
    return [result.rows, result.fields];
  }
  async execute(sql, parameters = []) {
    const result = await this.run(sql, parameters);
    return [result.rows, result.fields];
  }
  async run(sql, parameters) {
    this.#assertOpen();
    const operation = this.#tail.then(
      () => parameters === void 0 ? this.#runText(sql) : this.#runPrepared(sql, parameters)
    );
    this.#tail = operation.catch(() => {
    });
    return operation;
  }
  async #runText(sql) {
    const resultHandle = await this.#runtime.connectionQueryAsync(this.#handle, sql);
    const affectedRows = this.#runtime.affectedRows(this.#handle);
    const insertId = BigInt(this.#runtime.insertId(this.#handle));
    const warningCount = this.#runtime.warningCount(this.#handle);
    if (!resultHandle) return { rows: [], fields: [], affectedRows, insertId, warningCount };
    try {
      const { rows, fields } = this.#drain(resultHandle, sql);
      return { rows, fields, affectedRows, insertId, warningCount };
    } finally {
      this.#runtime.resultFree(resultHandle);
    }
  }
  async #runPrepared(sql, parameters) {
    const statement = await this.#runtime.statementPrepareAsync(this.#handle, sql);
    try {
      const expected = this.#runtime.statementParamCount(statement);
      if (expected !== parameters.length) {
        throw new MariaDbEmbeddedStateError(
          `statement expects ${expected} parameter${expected === 1 ? "" : "s"}, received ${parameters.length}`
        );
      }
      parameters.forEach((value, index) => {
        const encoded = encodeParameter(value);
        switch (encoded.kind) {
          case "null":
            this.#runtime.bindNull(statement, index);
            break;
          case "double":
            this.#runtime.bindDouble(statement, index, encoded.value);
            break;
          case "text":
            this.#runtime.bindBytes(statement, index, encoded.bytes, false);
            break;
          case "binary":
            this.#runtime.bindBytes(statement, index, encoded.bytes, true);
            break;
        }
      });
      const resultHandle = await this.#runtime.statementExecuteAsync(statement);
      const affectedRows = this.#runtime.statementAffectedRows(statement);
      const insertId = BigInt(this.#runtime.statementInsertId(statement));
      const warningCount = this.#runtime.warningCount(this.#handle);
      if (!resultHandle) return { rows: [], fields: [], affectedRows, insertId, warningCount };
      try {
        const { rows, fields } = this.#drain(resultHandle, sql);
        return { rows, fields, affectedRows, insertId, warningCount };
      } finally {
        this.#runtime.resultFree(resultHandle);
      }
    } finally {
      this.#runtime.statementClose(statement);
    }
  }
  /*
    Rows are materialised eagerly. Values live in wasm memory that the next
    mdb_result_next invalidates, so a lazy iterator would hand out references
    that expire — and JavaScript gives no way to notice. Streaming, if it is
    ever wanted, has to copy per row anyway.
  */
  #drain(resultHandle, sql) {
    const columnCount = this.#runtime.resultColumnCount(resultHandle);
    const fields = [];
    for (let i = 0; i < columnCount; i++)
      fields.push(describeColumn(this.#runtime.columnMeta(resultHandle, i)));
    const rows = [];
    for (; ; ) {
      const status = this.#runtime.resultNext(resultHandle);
      if (status === 0) break;
      if (status < 0) throw this.#runtime.connectionError(this.#handle, sql);
      const row = []; /* classic-game-gym: arrays keep duplicate column names */
      for (let i = 0; i < columnCount; i++) {
        const bytes = this.#runtime.columnValue(resultHandle, i);
        row[i] = decodeValue(bytes, fields[i], this.#conversion);
      }
      rows.push(row);
    }
    return { rows, fields };
  }
  async beginTransaction() {
    await this.run("START TRANSACTION");
  }
  async commit() {
    await this.run("COMMIT");
  }
  async rollback() {
    await this.run("ROLLBACK");
  }
  async close() {
    if (this.#closePromise) return this.#closePromise;
    this.#closed = true;
    this.#closePromise = this.#tail.then(() => {
      this.#runtime.connectionClose(this.#handle);
      this.#onClose(this);
    });
    return this.#closePromise;
  }
  get closed() {
    return this.#closed;
  }
};

// package/src/runtime.ts
init_browser_buffer();
var isNode = typeof process !== "undefined" && false;
var fs = isNode ? (await import("node:fs")).default : void 0;
var path = isNode ? (await import("node:path")).default : void 0;
var fileURLToPath = isNode ? (await import("node:url")).fileURLToPath : void 0;
var here = isNode ? path.dirname(fileURLToPath(import.meta.url)) : "";
var defaultDistDir = isNode ? path.resolve(here, "..", "..", "dist") : "";
var encoder2 = new TextEncoder();
var WasmRuntime = class _WasmRuntime {
  #module;
  #distDir;
  #stderr = [];
  #debug;
  constructor(module, distDir, debug) {
    this.#module = module;
    this.#distDir = distDir;
    this.#debug = debug;
  }
  static async load(options = {}) {
    const distDir = isNode && options.modulePath ? path.dirname(path.resolve(options.modulePath)) : defaultDistDir;
    const modulePath = options.modulePath ?? (isNode ? path.join(distDir, "mariadb.mjs") : new URL("./mariadb.mjs", import.meta.url).href);
    const factory = (await import(modulePath)).default;
    const stderr = [];
    const debug = options.debug === true;
    const module = await factory({
      printErr: (line) => {
        stderr.push(line);
        if (debug) console.error(`[mariadb] ${line}`);
      },
      print: (line) => {
        stderr.push(line);
        if (debug) console.log(`[mariadb] ${line}`);
      }
    });
    const runtime = new _WasmRuntime(module, distDir, debug);
    runtime.#stderr = stderr;
    try {
      runtime.#mountStaticData();
      return runtime;
    } catch (error) {
      runtime.terminateThreads();
      throw error;
    }
  }
  /* errmsg.sys and the charset XML are staged next to the module by
     scripts/05-link-wasm-module.sh, and mounted read-only rather than copied
     so they cost nothing per instance. */
  #mountStaticData() {
    if (!isNode) return;
    const { FS, NODEFS } = this.#module;
    FS.mkdirTree("/mariadb/share");
    FS.mkdirTree("/mariadb/charsets");
    FS.mount(NODEFS, { root: path.join(this.#distDir, "share") }, "/mariadb/share");
    FS.mount(NODEFS, { root: path.join(this.#distDir, "charsets") }, "/mariadb/charsets");
  }
  get capturedStderr() {
    return this.#stderr;
  }
  clearStderr() {
    this.#stderr.length = 0;
  }
  /* Heap views are read through getters, never cached: ALLOW_MEMORY_GROWTH
     replaces the underlying SharedArrayBuffer and Emscripten rebinds these,
     leaving any saved reference detached. */
  get #u8() {
    return this.#module.HEAPU8;
  }
  get #u32() {
    return this.#module.HEAPU32;
  }
  mkdirTree(dir) {
    this.#module.FS.mkdirTree(dir);
  }
  /*
      Copies a datadir template from the host into this instance's filesystem.
  
      Copied, not mounted: the datadir is written to constantly, and every
      instance needs its own. NODEFS would share one directory between them and
      persist changes past the process.
  
      Returns false when there is no template, so a checkout that has not run
      scripts/06-build-datadir-template.sh still works - it just starts from an
      empty datadir with no mysql.* system tables, which is what the project did
      before the template existed.
    */
  copyTemplate(templateDir, datadir, skip = []) {
    if (!isNode) {
      const { FS: FS2 } = this.#module;
      const copy = (source, target) => {
        FS2.mkdirTree(target);
        for (const name of FS2.readdir(source)) {
          if (name === "." || name === ".." || skip.includes(name)) continue;
          const src = `${source}/${name}`, dst = `${target}/${name}`;
          if (FS2.isDir(FS2.stat(src).mode)) copy(src, dst);
          else FS2.writeFile(dst, FS2.readFile(src));
        }
      };
      copy("/mariadb/template", datadir);
      return true;
    }
    if (!fs.existsSync(templateDir)) return false;
    const { FS } = this.#module;
    FS.mkdirTree(datadir);
    const walk = (hostDir, vfsDir) => {
      for (const entry of fs.readdirSync(hostDir, { withFileTypes: true })) {
        if (skip.includes(entry.name)) continue;
        const hostPath = path.join(hostDir, entry.name);
        const vfsPath = `${vfsDir}/${entry.name}`;
        if (entry.isDirectory()) {
          FS.mkdirTree(vfsPath);
          walk(hostPath, vfsPath);
        } else if (entry.isFile()) {
          FS.writeFile(vfsPath, fs.readFileSync(hostPath));
        }
      }
    };
    walk(templateDir, datadir);
    return true;
  }
  templateDirectory() {
    return isNode ? path.join(this.#distDir, "datadir-template") : "/mariadb/template";
  }
  deferredDDL() {
    const filename = `${this.templateDirectory()}/innodb-system-tables.sql`;
    if (!isNode) return new TextDecoder().decode(this.#module.FS.readFile(filename));
    return fs.existsSync(filename) ? fs.readFileSync(filename, "utf8") : "";
  }
  mountNodeFs(hostDirectory, mountpoint) {
    if (!isNode) throw new Error("node storage is unavailable in a browser");
    this.#module.FS.mkdirTree(mountpoint);
    this.#module.FS.mount(this.#module.NODEFS, { root: hostDirectory }, mountpoint);
  }
  terminateThreads() {
    this.#module.PThread?.terminateAllThreads?.();
  }
  /* --- memory helpers ---------------------------------------------------- */
  #allocBytes(bytes) {
    const ptr = this.#module._malloc(Math.max(bytes.length, 1));
    this.#u8.set(bytes, ptr);
    return ptr;
  }
  #free(ptr) {
    this.#module._free(ptr);
  }
  #call(name, argTypes, args) {
    return Number(this.#module.ccall(name, "number", argTypes, args));
  }
  #readError(fn, handle) {
    const ptr = this.#module._malloc(12);
    try {
      const args = handle === void 0 ? [ptr] : [handle, ptr];
      if (this.#call(
        fn,
        args.map(() => "number"),
        args
      ) !== MDB_OK)
        return { code: 0, sqlState: "HY000", message: "no error detail available" };
      const base = ptr >> 2;
      return {
        code: this.#u32[base],
        sqlState: this.#module.UTF8ToString(this.#u32[base + 1]),
        message: this.#module.UTF8ToString(this.#u32[base + 2])
      };
    } finally {
      this.#free(ptr);
    }
  }
  /* --- runtime ----------------------------------------------------------- */
  /*
    Always the async path under wasm. Emscripten proxies filesystem syscalls
    to the main thread, and InnoDB does file I/O from background threads while
    starting up, so blocking the main thread inside mysql_server_init
    deadlocks it against the threads it is waiting for. Polling from the event
    loop keeps the main thread free to service those calls.
  */
  async initAsync(serverArgs, timeoutMs = 6e4) {
    const pointers = serverArgs.map((arg) => this.#allocBytes(encoder2.encode(arg + "\0")));
    const arrayPtr = this.#module._malloc(Math.max(pointers.length * 4, 4));
    pointers.forEach((p, i) => {
      this.#u32[(arrayPtr >> 2) + i] = p;
    });
    try {
      const started = this.#call(
        "mdb_runtime_init_async",
        ["number", "number"],
        [serverArgs.length, arrayPtr]
      );
      if (started !== MDB_OK) throw this.#globalError("mdb_runtime_init_async failed");
      const deadline = Date.now() + timeoutMs;
      for (; ; ) {
        const poll = this.#call("mdb_runtime_init_poll", [], []);
        if (poll === 1) return;
        if (poll < 0) throw this.#globalError("MariaDB initialisation failed");
        if (Date.now() > deadline)
          throw new MariaDbEmbeddedError(
            `MariaDB initialisation did not complete within ${timeoutMs}ms.
` + this.diagnostics()
          );
        await new Promise((resolve) => setTimeout(resolve, 1));
      }
    } finally {
      for (const p of pointers) this.#free(p);
      this.#free(arrayPtr);
    }
  }
  async shutdown() {
    const status = this.#call("mdb_runtime_shutdown_async", [], []);
    if (status !== MDB_OK) throw this.#globalError("could not start shutdown");
    const deadline = Date.now() + 6e4;
    for (; ; ) {
      const poll = this.#call("mdb_runtime_shutdown_poll", [], []);
      if (poll === 1) return;
      if (poll < 0) throw this.#globalError("MariaDB shutdown failed");
      if (Date.now() > deadline) throw new Error("MariaDB shutdown timed out");
      await yieldToRuntime();
    }
  }
  /*
      Whether the last shutdown drained every MariaDB-registered thread.
  
      my_thread_global_end reports a timeout on stderr and nowhere else — it has
      no return value and mysql_server_end swallows it — so scanning the
      captured output is the only way to observe it.
    */
  shutdownIsClean() {
    return !this.#stderr.some((line) => line.includes("threads didn't exit"));
  }
  isReady() {
    return this.#call("mdb_runtime_is_ready", [], []) === 1;
  }
  liveConnections() {
    return this.#call("mdb_live_connections", [], []);
  }
  liveResults() {
    return this.#call("mdb_live_results", [], []);
  }
  liveStatements() {
    return this.#call("mdb_live_statements", [], []);
  }
  #globalError(fallback) {
    const error = this.#readError("mdb_last_global_error");
    return new MariaDbEmbeddedError(`${error.message || fallback}
${this.diagnostics()}`, {
      code: error.code,
      sqlState: error.sqlState
    });
  }
  diagnostics() {
    const tail = this.#stderr.slice(-40);
    return tail.length ? `MariaDB output:
  ${tail.join("\n  ")}` : "MariaDB produced no output.";
  }
  /* --- connections ------------------------------------------------------- */
  connectionOpen() {
    const handle = this.#call("mdb_connection_open", ["number"], [0]);
    if (!handle) throw this.#globalError("could not open an embedded connection");
    return handle;
  }
  connectionClose(handle) {
    return this.#call("mdb_connection_close", ["number"], [handle]);
  }
  /* Returns a result handle, or 0 for statements that produce no rows. */
  connectionQuery(handle, sql) {
    const bytes = encoder2.encode(sql);
    const sqlPtr = this.#allocBytes(bytes);
    const outPtr = this.#module._malloc(4);
    this.#u32[outPtr >> 2] = 0;
    try {
      const status = this.#call(
        "mdb_connection_query",
        ["number", "number", "number", "number"],
        [handle, sqlPtr, bytes.length, outPtr]
      );
      if (status !== MDB_OK) throw this.connectionError(handle, sql);
      return this.#u32[outPtr >> 2];
    } finally {
      this.#free(sqlPtr);
      this.#free(outPtr);
    }
  }
  /*
      Runs a query on the connection's reusable thread and polls from the event loop.
  
      This is the default rather than the synchronous path for two reasons.
  
      Concurrency: a blocking call owns the JavaScript thread, so two
      connections contending for a row lock could never resolve - the holder
      can't reach its COMMIT while the waiter is blocking. Deadlocks could not
      form either, so InnoDB's detector never got a chance to run.
  
      Safety: it keeps the main thread free, and under wasm that is the thread
      servicing MariaDB's proxied filesystem syscalls. That is the same hazard
      that made startup a coin flip.
  
      Cost is ~77us per query against ~20us synchronous, measured over 1000
      round trips. Worth it to make a whole class of hangs impossible.
  
      setImmediate, not setTimeout: Node clamps even setTimeout(0) to roughly a
      millisecond, which measured 1156ms for the same 1000 queries.
    */
  async connectionQueryAsync(handle, sql) {
    const bytes = encoder2.encode(sql);
    const sqlPtr = this.#allocBytes(bytes);
    try {
      const submitted = this.#call(
        "mdb_connection_query_async",
        ["number", "number", "number"],
        [handle, sqlPtr, bytes.length]
      );
      if (submitted !== MDB_OK) throw this.connectionError(handle, sql);
    } finally {
      this.#free(sqlPtr);
    }
    const outPtr = this.#module._malloc(4);
    try {
      for (; ; ) {
        const poll = this.#call(
          "mdb_connection_query_poll",
          ["number", "number"],
          [handle, outPtr]
        );
        if (poll === 1) return this.#u32[outPtr >> 2];
        if (poll < 0) throw this.connectionError(handle, sql);
        await yieldToRuntime();
      }
    } finally {
      this.#free(outPtr);
    }
  }
  connectionError(handle, sql) {
    const error = this.#readError("mdb_connection_last_error", handle);
    return new MariaDbEmbeddedError(error.message || "MariaDB reported an error", {
      code: error.code,
      sqlState: error.sqlState,
      sql
    });
  }
  affectedRows(handle) {
    return Number(this.#call("mdb_connection_affected_rows", ["number"], [handle]));
  }
  insertId(handle) {
    return BigInt(this.#module.ccall("mdb_connection_insert_id", "bigint", ["number"], [handle]));
  }
  warningCount(handle) {
    return this.#call("mdb_connection_warning_count", ["number"], [handle]);
  }
  /* --- results ----------------------------------------------------------- */
  resultColumnCount(handle) {
    return this.#call("mdb_result_column_count", ["number"], [handle]);
  }
  resultNext(handle) {
    return this.#call("mdb_result_next", ["number"], [handle]);
  }
  resultFree(handle) {
    this.#module.ccall("mdb_result_free", null, ["number"], [handle]);
  }
  columnMeta(handle, index) {
    const namePtr = this.#call("mdb_result_column_name", ["number", "number"], [handle, index]);
    return {
      name: namePtr ? this.#module.UTF8ToString(namePtr) : `col_${index}`,
      type: this.#call("mdb_result_column_type", ["number", "number"], [handle, index]),
      json: Boolean(this.#call("mdb_result_column_is_json", ["number", "number"], [handle, index])),
      flags: this.#call("mdb_result_column_flags", ["number", "number"], [handle, index]),
      decimals: this.#call("mdb_result_column_decimals", ["number", "number"], [handle, index]),
      charsetnr: this.#call("mdb_result_column_charsetnr", ["number", "number"], [handle, index])
    };
  }
  /* Returns null for SQL NULL, which is distinct from a zero-length value. */
  columnValue(handle, index) {
    if (this.#call("mdb_result_value_is_null", ["number", "number"], [handle, index])) return null;
    const ptr = this.#call("mdb_result_value_data", ["number", "number"], [handle, index]);
    const length = this.#call("mdb_result_value_length", ["number", "number"], [handle, index]);
    if (!ptr) return null;
    return this.#u8.slice(ptr, ptr + length);
  }
  /* --- statements -------------------------------------------------------- */
  /*
      Prepared statements go through the same thread-and-poll path as plain
      queries, and for the same two reasons.
  
      Preparing and executing both reach the server: prepare parses the SQL and
      opens the tables it names, execute does the actual work. Both are real
      filesystem I/O, and under wasm those syscalls are proxied to the main
      thread — so running them on the main thread blocks the very thread that
      has to service them. That is the shape of the startup deadlock, and until
      this it was still reachable through execute().
  
      It also makes concurrency work through parameters, not just through SQL
      text: two connections can now contend for a row lock via execute(), which
      is what most callers actually write.
    */
  async statementPrepareAsync(connection, sql) {
    const bytes = encoder2.encode(sql);
    const sqlPtr = this.#allocBytes(bytes);
    try {
      const submitted = this.#call(
        "mdb_statement_prepare_async",
        ["number", "number", "number"],
        [connection, sqlPtr, bytes.length]
      );
      if (submitted !== MDB_OK) throw this.connectionError(connection, sql);
    } finally {
      this.#free(sqlPtr);
    }
    const outPtr = this.#module._malloc(4);
    try {
      for (; ; ) {
        const poll = this.#call(
          "mdb_statement_prepare_poll",
          ["number", "number"],
          [connection, outPtr]
        );
        if (poll === 1) return this.#u32[outPtr >> 2];
        if (poll < 0) throw this.connectionError(connection, sql);
        await yieldToRuntime();
      }
    } finally {
      this.#free(outPtr);
    }
  }
  statementParamCount(handle) {
    return this.#call("mdb_statement_param_count", ["number"], [handle]);
  }
  bindNull(handle, index) {
    this.#call("mdb_statement_bind_null", ["number", "number"], [handle, index]);
  }
  /*
      Deliberately no bindInt64/bindUint64 here.
  
      Emscripten legalizes an i64 parameter into two i32s, and ccall's "number"
      marshalling knows nothing about that — a BigInt would arrive truncated,
      which is the precise failure the lossless defaults exist to prevent. The
      C ABI keeps those entry points for native callers, where they are safe.
  
      Integers are bound as text instead and parsed by the server in the
      column's own type. That is what the text protocol does anyway, so it is
      exact for BIGINT and DECIMAL alike, and it keeps prepared and plain
      statements agreeing.
    */
  bindDouble(handle, index, value) {
    this.#call("mdb_statement_bind_double", ["number", "number", "number"], [handle, index, value]);
  }
  bindBytes(handle, index, bytes, binary) {
    const ptr = this.#allocBytes(bytes);
    try {
      this.#call(
        binary ? "mdb_statement_bind_blob" : "mdb_statement_bind_string",
        ["number", "number", "number", "number"],
        [handle, index, ptr, bytes.length]
      );
    } finally {
      this.#free(ptr);
    }
  }
  /* The bind_* calls above stay synchronous: they only copy into the
     statement's own buffers and never reach the server. Binding must be
     finished before this is called, since the worker thread reads those
     buffers. */
  async statementExecuteAsync(handle) {
    const submitted = this.#call("mdb_statement_execute_async", ["number"], [handle]);
    if (submitted !== MDB_OK) throw this.statementError(handle);
    const outPtr = this.#module._malloc(4);
    this.#u32[outPtr >> 2] = 0;
    try {
      for (; ; ) {
        const poll = this.#call(
          "mdb_statement_execute_poll",
          ["number", "number"],
          [handle, outPtr]
        );
        if (poll === 1) return this.#u32[outPtr >> 2];
        if (poll < 0) throw this.statementError(handle);
        await yieldToRuntime();
      }
    } finally {
      this.#free(outPtr);
    }
  }
  statementError(handle, sql) {
    const error = this.#readError("mdb_statement_last_error", handle);
    return new MariaDbEmbeddedError(error.message || "MariaDB reported an error", {
      code: error.code,
      sqlState: error.sqlState,
      sql
    });
  }
  statementAffectedRows(handle) {
    return Number(this.#call("mdb_statement_affected_rows", ["number"], [handle]));
  }
  statementInsertId(handle) {
    return BigInt(this.#module.ccall("mdb_statement_insert_id", "bigint", ["number"], [handle]));
  }
  statementClose(handle) {
    return this.#call("mdb_statement_close", ["number"], [handle]);
  }
};
var wakeups = [];
var channel;
function yieldToRuntime() {
  if (isNode) return new Promise((resolve) => setImmediate(resolve));
  if (!channel) {
    channel = new MessageChannel();
    channel.port1.onmessage = () => wakeups.shift()?.();
  }
  return new Promise((resolve) => {
    wakeups.push(resolve);
    channel.port2.postMessage(null);
  });
}

// package/src/server.ts
var instanceCounter = 0;
var DEFERRED_DDL_FILE = "innodb-system-tables.sql";
function defaultServerOptions(datadir) {
  return [
    "--no-defaults",
    "--skip-grant-tables",
    "--skip-networking",
    "--performance-schema=OFF",
    "--max-connections=20",
    "--innodb-buffer-pool-size=16M",
    /* Small ephemeral transactions need less redo buffering and purge concurrency. */
    "--innodb-log-buffer-size=1M",
    "--innodb-purge-threads=1",
    /*
          MariaDB sizes these two for a dedicated database host: 128 MB each by
          default, which together account for ~290 MB of the wasm heap before a
          single query runs. Measured: they take the heap after initialisation
          from 479 MB down to 192 MB, and RSS from 851 MB to 580 MB.
    
          Both are pure caches — MyISAM key blocks and Aria pages — so this is a
          performance setting, not a semantic one. Aria is kept at 8 MB rather
          than 1 MB because it also backs internal temporary tables, which a
          GROUP BY or DISTINCT will use.
        */
    "--key-buffer-size=1M",
    "--aria-pagecache-buffer-size=8M",
    /* Not a durability guarantee: with MEMFS there is nothing to be durable
       to, and fsync per commit only costs proxied syscalls. */
    "--innodb-flush-log-at-trx-commit=0",
    "--innodb-doublewrite=0",
    /* These three must match what scripts/06-build-datadir-template.sh used,
       or InnoDB rejects the template with a tablespace size mismatch. The
       template ships no tablespaces - InnoDB rebuilds them on first start -
       but the geometry still has to agree. */
    "--innodb-log-file-size=4M",
    "--innodb-data-file-path=ibdata1:1M:autoextend",
    "--innodb-undo-tablespaces=0",
    // MEMFS reserves real RAM for file capacity; grow small fixtures incrementally.
    "--innodb-autoextend-increment=1",
    "--innodb-temp-data-file-path=ibtmp1:1M:autoextend",
    `--datadir=${datadir}`,
    "--lc-messages-dir=/mariadb/share",
    "--character-sets-dir=/mariadb/charsets"
  ];
}
var Server = class {
  #runtime;
  #templateApplied = false;
  #state = "UNINITIALIZED";
  #connections = /* @__PURE__ */ new Set();
  #closePromise;
  #conversion;
  #options;
  #datadir;
  constructor(runtime, options, datadir, templateApplied) {
    this.#templateApplied = templateApplied;
    this.#runtime = runtime;
    this.#options = options;
    this.#datadir = datadir;
    this.#conversion = resolveConversion(options);
  }
  get state() {
    return this.#state;
  }
  async start() {
    if (this.#state !== "UNINITIALIZED")
      throw new MariaDbEmbeddedStateError(`cannot start a server in state ${this.#state}`);
    this.#state = "INITIALIZING";
    try {
      const args = [...defaultServerOptions(this.#datadir), ...this.#options.serverOptions ?? []];
      await this.#runtime.initAsync(args);
      this.#state = "READY";
      await this.#createDeferredSystemTables();
    } catch (error) {
      this.#state = "FAILED";
      throw error;
    }
  }
  /*
      Recreates the mysql.* tables that live in InnoDB's shared tablespace.
  
      The template deliberately ships no tablespaces, because they are tens of
      megabytes of mostly-empty file for four small tables and would be copied
      into every instance. InnoDB rebuilds the tablespace from nothing on first
      start; these four tables then have to be put back into it. The DDL is
      whatever the server itself reported at template build time, so it cannot
      drift from the MariaDB revision the template was made with.
    */
  async #createDeferredSystemTables() {
    if (!this.#templateApplied) return;
    const ddl = this.#runtime.deferredDDL();
    if (!ddl) return;
    const connection = await this.connect({ database: "mysql" });
    try {
      for (const statement of ddl.split(";\n").map((s) => s.trim()).filter(Boolean)) {
        await connection.query(statement);
      }
    } finally {
      await connection.close();
    }
  }
  async connect(options = {}) {
    if (this.#state !== "READY")
      throw new MariaDbEmbeddedStateError(`cannot connect to a server in state ${this.#state}`);
    const handle = this.#runtime.connectionOpen();
    const connection = new Connection(
      this.#runtime,
      handle,
      this.#conversion,
      (closed) => this.#connections.delete(closed)
    );
    this.#connections.add(connection);
    try {
      if (options.database) await connection.run(`USE \`${options.database.replace(/`/g, "``")}\``);
      return connection;
    } catch (error) {
      await connection.close();
      throw error;
    }
  }
  /*
      Reset drops every schema the tests created rather than restarting the
      runtime. MariaDB's server init is process-global and mysql_server_end
      followed by another mysql_server_init is not a supported sequence, so a
      genuine restart means a new wasm instance — which is what close() plus
      createServer() gives you.
  
      Correctness first, as the brief asks: this is the obvious implementation,
      not a clever one.
    */
  async reset() {
    if (this.#state !== "READY")
      throw new MariaDbEmbeddedStateError(`cannot reset a server in state ${this.#state}`);
    for (const connection2 of [...this.#connections]) await connection2.close();
    const connection = await this.connect();
    try {
      const [rows] = await connection.query("SELECT SCHEMA_NAME FROM information_schema.SCHEMATA");
      for (const row of rows) {
        const name = String(row.SCHEMA_NAME);
        if (RESERVED_SCHEMAS.has(name.toLowerCase())) continue;
        await connection.query(`DROP DATABASE \`${name.replace(/`/g, "``")}\``);
      }
    } finally {
      await connection.close();
    }
  }
  close() {
    return this.#closePromise ??= this.#shutdown();
  }
  async #shutdown() {
    this.#state = "SHUTTING_DOWN";
    for (const connection of [...this.#connections]) {
      try {
        await connection.close();
      } catch {
      }
    }
    try {
      await this.#runtime.shutdown();
    } finally {
      this.#runtime.terminateThreads();
      this.#state = "CLOSED";
    }
  }
  /* Exposed for the leak assertions in the test suite. */
  get liveHandles() {
    return {
      connections: this.#runtime.liveConnections(),
      results: this.#runtime.liveResults(),
      statements: this.#runtime.liveStatements()
    };
  }
  /*
    False if MariaDB gave up waiting for its own threads during close(),
    which means one of them never called my_thread_end. Exposed rather than
    merely logged because the symptom otherwise is just a slow shutdown, and a
    flat five seconds per server is easy to mistake for "wasm is slow".
  */
  get shutdownWasClean() {
    return this.#runtime.shutdownIsClean();
  }
  get diagnostics() {
    return this.#runtime.diagnostics();
  }
};
var RESERVED_SCHEMAS = /* @__PURE__ */ new Set(["mysql", "information_schema", "performance_schema", "sys"]);
async function createServer(options = {}) {
  const runtime = await WasmRuntime.load({
    modulePath: options.modulePath,
    debug: options.debug
  });
  try {
    const storage = options.storage ?? { type: "memory" };
    const datadir = `/runtime/instance-${instanceCounter++}`;
    let templateApplied = false;
    if (storage.type === "node") {
      runtime.mountNodeFs(storage.directory, datadir);
    } else {
      runtime.mkdirTree(datadir);
      templateApplied = runtime.copyTemplate(
        runtime.templateDirectory(),
        datadir,
        /* Not a MariaDB file - it is replayed after startup instead. */
        [DEFERRED_DDL_FILE]
      );
    }
    const server = new Server(runtime, options, datadir, templateApplied);
    await server.start();
    return server;
  } catch (error) {
    runtime.terminateThreads();
    throw error;
  }
}

// package/src/worker-host.ts
function serveDatabaseWorker(root) {
  let server;
  let initializing = false;
  let closing = false;
  let nextDatabase = 1;
  const sessions = /* @__PURE__ */ new Set();
  function attach(endpoint, database) {
    const connections = /* @__PURE__ */ new Map();
    const running = /* @__PURE__ */ new Set();
    let nextConnection = 1;
    let closed = false;
    const session = { endpoint, running };
    sessions.add(session);
    async function release(predecessors) {
      const engine = server;
      if (!engine) return;
      closed = true;
      if (endpoint === root) {
        closing = true;
        await Promise.all(
          [...sessions].flatMap((s) => s === session ? predecessors : [...s.running])
        );
        await engine.close();
        for (const other of sessions) {
          if (other !== session) {
            other.endpoint.postMessage({ event: "closed" }, []);
            other.endpoint.close?.();
          }
        }
        sessions.clear();
      } else {
        await Promise.all(predecessors);
        await Promise.all([...connections.values()].map((c) => c.close()));
        const admin = await engine.connect();
        try {
          await admin.query(`DROP DATABASE IF EXISTS ${database}`);
        } finally {
          await admin.close();
        }
        sessions.delete(session);
      }
      connections.clear();
    }
    endpoint.addEventListener?.("close", () => {
      if (!closed && !closing) {
        const cleanup = release([...running]).catch(() => {
        });
        running.add(cleanup);
        void cleanup.finally(() => running.delete(cleanup));
      }
    });
    endpoint.onmessage = ({ data: { id, method, args } }) => {
      const predecessors = [...running];
      const operation = (async () => {
        try {
          if (closed || closing) throw new Error("database client is closed");
          let value;
          if (method === "init" && endpoint === root) {
            if (server || initializing) throw new Error("worker already initialized");
            initializing = true;
            server = await createServer(args[0]);
          } else {
            if (!server) throw new Error("worker is not initialized");
            if (method === "attach" && endpoint === root) {
              const port = args[0];
              const name = `mdb_worker_${nextDatabase++}`;
              const admin = await server.connect();
              try {
                await admin.query(`CREATE DATABASE ${name}`);
                attach(port, name);
                port.start();
              } catch (error) {
                port.close();
                throw error;
              } finally {
                await admin.close();
              }
            } else if (method === "connect") {
              const connection = await server.connect({
                ...args[0],
                database: args[0]?.database ?? database
              });
              value = nextConnection++;
              connections.set(value, connection);
            } else if (method === "close") {
              await release(predecessors);
            } else {
              const connection = connections.get(args[0]);
              if (!connection) throw new Error("unknown or closed connection");
              if (method === "run") value = await connection.run(args[1], args[2]);
              else if (method === "disconnect") {
                await connection.close();
                connections.delete(args[0]);
              } else throw new Error(`unknown worker method: ${method}`);
            }
          }
          endpoint.postMessage({ id, value }, []);
          if (method === "close" && endpoint !== root) endpoint.close?.();
        } catch (error) {
          const e = error;
          endpoint.postMessage(
            { id, error: { message: e.message, code: e.code, sqlState: e.sqlState, sql: e.sql } },
            []
          );
        }
      })();
      running.add(operation);
      void operation.finally(() => running.delete(operation));
    };
    return session;
  }
  attach(root);
}

// package/src/worker-entry.ts
serveDatabaseWorker(globalThis);
