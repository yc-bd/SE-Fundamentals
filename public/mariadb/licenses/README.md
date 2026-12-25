# Licence notices

`mariadb.wasm` is statically linked from MariaDB Server and several libraries
bundled with it. Their licence texts are in this directory.

| Component | Licence | File |
|---|---|---|
| MariaDB Server (the embedded server, InnoDB, Aria, MyISAM) | GPLv2 | `MariaDB-COPYING-GPLv2.txt` |
| MariaDB Connector/C | LGPL 2.1 | `MariaDB-Connector-C-LGPL-2.1.txt` |
| wolfSSL | GPLv2 in this configuration | `wolfSSL-COPYING-GPLv2.txt` |
| zlib | zlib licence | `zlib-LICENSE.txt` |
| PCRE2 | BSD | see `MariaDB-THIRDPARTY.txt` |
| Third-party code inside MariaDB | various | `MariaDB-THIRDPARTY.txt` |

The wrapper in `native/`, the package in `package/`, and the build scripts are
original work in this repository.

Because the artifact contains GPLv2 code, distributing it carries source
obligations. MariaDB is fetched from upstream at a pinned tag and every
modification is a reviewable patch in `scripts/02b-patch-mariadb.sh`, so the
corresponding source is reconstructible from this repository — but how the
obligation is discharged for a statically linked WebAssembly artifact has not
been reviewed. See `docs/licensing.md`. Do not publish without doing that.
