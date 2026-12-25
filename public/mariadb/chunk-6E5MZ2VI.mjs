import {
  init_browser_buffer
} from "./chunk-Q2RTVKWJ.mjs";

// package/src/errors.ts
init_browser_buffer();
var MariaDbEmbeddedError = class extends Error {
  code;
  sqlState;
  sql;
  constructor(message, options = {}) {
    super(message);
    this.name = "MariaDbEmbeddedError";
    this.code = options.code ?? 0;
    this.sqlState = options.sqlState ?? "HY000";
    this.sql = options.sql;
  }
};
var MariaDbEmbeddedStateError = class extends MariaDbEmbeddedError {
  constructor(message) {
    super(message);
    this.name = "MariaDbEmbeddedStateError";
  }
};

export {
  MariaDbEmbeddedError,
  MariaDbEmbeddedStateError
};
