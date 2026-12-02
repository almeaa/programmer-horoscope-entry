import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { TextDecoder } from "node:util";
import { fileURLToPath } from "node:url";
import { entry } from "./line.ts";

const mainPath = join(dirname(fileURLToPath(import.meta.url)), "main.ts");
const runMain = (cwd?: string) => {
  const result = spawnSync(process.execPath, [mainPath], { cwd, encoding: "utf8" });
  assert.equal(result.error, undefined, result.error?.message);
  assert.equal(result.status, 0, result.stderr);
};
const sha256 = (bytes: Buffer) => createHash("sha256").update(bytes).digest("hex");

runMain();

const bytes = readFileSync("/output/entry.txt");
const firstHash = sha256(bytes);
const actual = new TextDecoder("utf-8", { fatal: true }).decode(bytes);

assert.ok(actual.length >= 1 && actual.length <= 159, "entry length must be between 1 and 159 characters");
const codePointLength = [...actual].length;
assert.ok(codePointLength >= 1 && codePointLength <= 159, "entry must contain between 1 and 159 Unicode code points");
assert.ok(!/[\r\n]/.test(actual), "entry must be a single line");
assert.ok(actual.trim().length > 0, "entry must not be only whitespace");
assert.ok(!actual.endsWith("\n") && !actual.endsWith("\r"), "entry must not have a trailing newline");
assert.equal(actual, entry, "written entry must match the entry constant");

runMain();
const secondHash = sha256(readFileSync("/output/entry.txt"));
assert.equal(secondHash, firstHash, "sha256 must be identical across runs");

runMain("/");
const rootCwdBytes = readFileSync("/output/entry.txt");
const rootCwdEntry = new TextDecoder("utf-8", { fatal: true }).decode(rootCwdBytes);
assert.equal(rootCwdEntry, entry, "running from / must still write the expected entry");

console.log(`sha256: ${firstHash}`);
console.log(`PASS (${codePointLength} characters)`);
