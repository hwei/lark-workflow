#!/usr/bin/env node
// Read ONLY the block(s) a Feishu doc link points to. Never falls back to the whole document.
//
//   node read-ref.mjs <doc-url-with-#anchor> [--as user|bot] [--max-chars N]
//
// stdout: the selected fragment (DocxXML). stderr: error message.
// Exit codes: 0 ok | 2 bad usage / link has no anchor | 3 anchor stale or not resolved to a fragment
//             4 fragment larger than --max-chars | 5 lark-cli failed
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(name);
  if (i < 0) return def;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const as = opt("--as", "user");
const maxChars = Number(opt("--max-chars", "20000"));
const url = args[0];

const fail = (code, msg) => {
  process.stderr.write(`read-ref: ${msg}\n`);
  process.exit(code);
};

if (!url) fail(2, "usage: read-ref.mjs <doc-url#anchor> [--as user|bot] [--max-chars N]");
const hash = url.indexOf("#");
const anchor = hash < 0 ? "" : url.slice(hash + 1);
if (!anchor) fail(2, "link has no #anchor; refusing to read the whole document");
if (!/^[\w-]+$/.test(anchor)) fail(2, "unexpected characters in anchor");
if (/[^\w:/.?=&%#~+-]/.test(url)) fail(2, "unexpected characters in url");

// #share-... : selection link, resolved server side.
// #<block_id> : plain block link; lark-cli would read the full doc, so request an explicit range instead.
const cliArgs = ["docs", "+fetch", "--as", as, "--detail", "with-ids"];
if (anchor.startsWith("share-")) {
  cliArgs.push("--doc", url);
} else {
  cliArgs.push("--doc", url.slice(0, hash), "--scope", "range", "--start-block-id", anchor, "--end-block-id", anchor);
}

// lark-cli is a .cmd/.ps1 shim on Windows, so it needs a shell. All interpolated values were validated above.
if (as !== "user" && as !== "bot") fail(2, "--as must be user or bot");
const r = spawnSync(["lark-cli", ...cliArgs].join(" "), { encoding: "utf8", shell: true, maxBuffer: 64 * 1024 * 1024 });
if (r.status !== 0) fail(5, `lark-cli exited ${r.status}: ${(r.stdout || r.stderr || "").slice(0, 500)}`);

let content;
try {
  content = JSON.parse(r.stdout).data.document.content;
} catch {
  fail(5, "could not parse lark-cli output");
}

// A real selection comes back wrapped in <fragment mode="range" ...>. A stale anchor makes the
// server return the whole document (no wrapper), which we must not pass on.
if (typeof content !== "string" || !content.startsWith("<fragment")) {
  fail(3, "anchor no longer resolves to a block (stale or deleted); nothing read");
}
if (content.length > maxChars) {
  fail(4, `selected fragment is ${content.length} chars (> ${maxChars}); nothing printed. Pass --max-chars to allow`);
}
process.stdout.write(content + "\n");
