import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join, relative } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const allowed = new Set([
  ".gitignore", ".node-version", "README.md", "SECURITY.md", "package.json",
  "src/settlement.ts", "examples/synthetic.ts", "examples/demo.ts",
  "tests/settlement.test.ts", "scripts/check-publication.ts", "scripts/render-preview.ts",
  "docs/ARCHITECTURE.md", "docs/PUBLICATION.md", "docs/preview.svg"
]);
const checks = [
  { name: "private key", expression: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: "GitHub token", expression: /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{30,})\b/ },
  { name: "cloud access key", expression: /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/ },
  { name: "connection string", expression: /(?:postgres(?:ql)?|mongodb(?:\+srv)?|mysql):\/\//i },
  { name: "email address", expression: /[\w.+-]+@[\w-]+\.[a-z]{2,}/i },
  { name: "external address", expression: /https?:\/\/(?!github\.com\/Delis99(?:[\/\s)."#]|$)|www\.w3\.org\/2000\/svg)[^\s"<>]+/i }
];

let checked = 0;
async function inspect(directory: string): Promise<void> {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name === ".git") continue;
    const path = join(directory, entry.name);
    const name = relative(root, path).split("\\").join("/");
    if (entry.isSymbolicLink()) throw new Error(`Symlink rejected: ${name}`);
    if (entry.isDirectory()) { await inspect(path); continue; }
    if (!allowed.has(name)) throw new Error(`File is outside the publication allowlist: ${name}`);
    const bytes = await readFile(path);
    if (bytes.includes(0)) throw new Error(`Binary content rejected: ${name}`);
    const content = bytes.toString("utf8");
    for (const check of checks) {
      if (check.expression.test(content)) throw new Error(`Possible ${check.name} in ${name}; review privately`);
    }
    checked++;
  }
}

await inspect(root);
if (checked !== allowed.size) throw new Error("Expected publication files are missing");
console.log(`Publication guard passed for ${checked} allowlisted files. Manual review is still required.`);
