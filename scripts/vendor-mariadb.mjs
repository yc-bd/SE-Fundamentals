/**
 * Copies the MariaDB WebAssembly browser build into public/mariadb/, where the
 * site serves it (its pthread workers must be same-origin). Run after bumping
 * the @adrianfalleiro/mariadb-wasm devDependency: `node scripts/vendor-mariadb.mjs`.
 *
 * One change is made to the upstream worker: rows come back as arrays instead
 * of objects, so a query with two columns of the same name keeps both.
 * MariaDB is GPL-2.0; its license files are copied along and shown in NOTICE.txt.
 */
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const pkg = "node_modules/@adrianfalleiro/mariadb-wasm";
const from = `${pkg}/dist/browser`;
const to = "public/mariadb";
const { version } = JSON.parse(readFileSync(`${pkg}/package.json`, "utf8"));

rmSync(to, { recursive: true, force: true });
mkdirSync(to, { recursive: true });
let worker = readFileSync(`${from}/worker.mjs`, "utf8");
const swap = (a, b) => {
  if (worker.split(a).length !== 2) throw new Error(`upstream worker.mjs changed, cannot patch: ${a}`);
  worker = worker.replace(a, b);
};
swap("const row = {};", "const row = []; /* classic-game-gym: arrays keep duplicate column names */");
swap("row[fields[i].name] = decodeValue(", "row[i] = decodeValue(");
writeFileSync(`${to}/worker.mjs`, worker);
// Only what worker.mjs imports.
const chunks = [...worker.matchAll(/"\.\/(chunk-[A-Z0-9]+\.mjs)"/g)].map((m) => m[1]);
const seen = new Set();
const add = (name) => {
  if (seen.has(name)) return;
  seen.add(name);
  const text = readFileSync(`${from}/${name}`, "utf8");
  writeFileSync(`${to}/${name}`, text);
  for (const m of text.matchAll(/"\.\/(chunk-[A-Z0-9]+\.mjs)"/g)) add(m[1]);
};
chunks.forEach(add);
for (const f of ["mariadb.mjs", "mariadb.wasm", "build-manifest.json", "licenses"]) cpSync(`${from}/${f}`, `${to}/${f}`, { recursive: true });
writeFileSync(
  `${to}/NOTICE.txt`,
  `MariaDB Server compiled to WebAssembly (GPL-2.0-only).
Package: @adrianfalleiro/mariadb-wasm ${version} (https://github.com/adrianfalleiro/mariadb-wasm)
Source code and build scripts: https://registry.npmjs.org/@adrianfalleiro/mariadb-wasm/-/mariadb-wasm-${version}.tgz (source/)
MariaDB source revision: see build-manifest.json. Licenses: see licenses/.
Change made here: worker.mjs returns result rows as arrays instead of objects
(scripts/vendor-mariadb.mjs in this site's repository).
`,
);
console.log("vendored", version, [...seen]);
