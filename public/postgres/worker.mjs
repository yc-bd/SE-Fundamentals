/**
 * Runs PostgreSQL (PGlite) for the SQL pages. Same request shape as the
 * MariaDB worker: { id, method, args } → { id, value } or { id, error }.
 * Every value is returned as PostgreSQL's own text; src/games/sql/enginePg.ts
 * turns it into cells. Copied to public/postgres/ by vendor-pglite.mjs.
 */
import { PGlite } from "./index.js";

let db;
const text = (v) => v;
// bool, bytea, int8, int2, int4, oid, json, float4, float8, date/time types, interval, numeric, jsonb, common arrays
const parsers = Object.fromEntries([16, 17, 20, 21, 23, 26, 114, 700, 701, 1082, 1083, 1114, 1184, 1186, 1266, 1700, 3802, 1000, 1005, 1007, 1009, 1015, 1016, 1022, 1182, 1231].map((oid) => [oid, text]));

const methods = {
  async init() {
    db = await PGlite.create();
  },
  async run(sql) {
    const r = await db.query(sql, [], { rowMode: "array", parsers });
    return { rows: r.rows, fields: r.fields.map((f) => ({ name: f.name, type: f.dataTypeID })) };
  },
};

self.onmessage = async ({ data: { id, method, args } }) => {
  try {
    self.postMessage({ id, value: await methods[method](...args) });
  } catch (e) {
    self.postMessage({ id, error: { message: e?.message ?? String(e), code: e?.code, position: e?.position } });
  }
};
