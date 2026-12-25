/**
 * Copies PGlite (PostgreSQL compiled to WebAssembly) into public/postgres/,
 * where the site serves it. Run after bumping the @electric-sql/pglite
 * devDependency: `node scripts/vendor-pglite.mjs`, then bump ENGINE_PG in
 * public/sw.js. Only what index.js needs is copied, without source maps and
 * extensions; worker.mjs is ours (scripts/pglite-worker.mjs).
 */
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const pkg = "node_modules/@electric-sql/pglite";
const to = "public/postgres";
const { version } = JSON.parse(readFileSync(`${pkg}/package.json`, "utf8"));

rmSync(to, { recursive: true, force: true });
mkdirSync(to, { recursive: true });
const seen = new Set();
const add = (name) => {
  if (seen.has(name)) return;
  seen.add(name);
  const text = readFileSync(`${pkg}/dist/${name}`, "utf8").replace(/\n?\/\/# sourceMappingURL=.*\s*$/, "\n");
  writeFileSync(`${to}/${name}`, text);
  for (const m of text.matchAll(/["']\.\/([\w-]+\.js)["']/g)) add(m[1]);
};
add("index.js");
for (const f of ["pglite.wasm", "pglite.data", "initdb.wasm"]) copyFileSync(`${pkg}/dist/${f}`, `${to}/${f}`);
copyFileSync(`${pkg}/LICENSE`, `${to}/LICENSE.txt`);
copyFileSync("scripts/pglite-worker.mjs", `${to}/worker.mjs`);
writeFileSync(
  `${to}/NOTICE.txt`,
  `PGlite: PostgreSQL compiled to WebAssembly.
Package: @electric-sql/pglite ${version} (https://github.com/electric-sql/pglite), see LICENSE.txt.
PostgreSQL itself is under the PostgreSQL License (https://www.postgresql.org/about/licence/).
Changes made here: source map comments removed, unused files left out,
worker.mjs added (scripts/vendor-pglite.mjs in this site's repository).
`,
);
console.log("vendored", version, [...seen]);
