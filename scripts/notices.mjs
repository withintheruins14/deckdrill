// Writes public/third-party-notices.txt: every production dependency with its license text,
// as their licenses ask (MIT/Apache/ISC/BSD notices, the OFL fonts, LGPL lamejs).
// Run with `npm run notices` after changing dependencies.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const tree = JSON.parse(execFileSync("npm", ["ls", "--omit=dev", "--all", "--json", "--long"], { cwd: root, maxBuffer: 64 * 1024 * 1024 }).toString());

const found = new Map();
(function walk(deps) {
  for (const [name, d] of Object.entries(deps ?? {})) {
    // Optional platform packages (e.g. sharp's binaries for other systems) are listed but not installed.
    if (d.path && d.version && existsSync(path.join(d.path, "package.json")) && !found.has(`${name}@${d.version}`)) {
      found.set(`${name}@${d.version}`, { name, version: d.version, dir: d.path });
    }
    walk(d.dependencies);
  }
})(tree.dependencies);

const licenseText = (dir) => {
  const file = readdirSync(dir).find((f) => /^(licen[sc]e|copying|notice)(\.|$)/i.test(f));
  return file ? readFileSync(path.join(dir, file), "utf8").trim() : null;
};
const repoUrl = (pkg) => {
  const r = typeof pkg.repository === "string" ? pkg.repository : pkg.repository?.url;
  return r ? r.replace(/^git\+/, "").replace(/\.git$/, "").replace(/^git:\/\//, "https://").replace(/^github:/, "https://github.com/") : pkg.homepage ?? "";
};

const entries = [...found.values()].sort((a, b) => a.name.localeCompare(b.name)).map(({ name, version, dir }) => {
  const pkg = JSON.parse(readFileSync(path.join(dir, "package.json"), "utf8"));
  const license = typeof pkg.license === "string" ? pkg.license : pkg.license?.type ?? "see text";
  return { name, version, license, source: repoUrl(pkg), text: licenseText(dir) };
});

const out = [
  "deckdrill — third-party notices",
  "",
  "deckdrill (https://www.deckdrill.app) includes the open-source software listed below.",
  "Each package keeps its own copyright and license; the full texts follow the summary.",
  "",
  "@breezystack/lamejs (the in-browser MP3 encoder) is licensed under the GNU LGPL 3.0. It is used",
  "unmodified; its complete source is available at the address listed for it below, and you may",
  "replace it with your own build of the library.",
  "",
  "Summary",
  "-------",
  ...entries.map((e) => `${e.name} ${e.version} — ${e.license}${e.source ? ` — ${e.source}` : ""}`),
  "",
  "License texts",
  "-------------",
  ...entries.flatMap((e) => ["", "=".repeat(78), `${e.name} ${e.version} (${e.license})`, e.source, "=".repeat(78), "", e.text ?? `Licensed under ${e.license}. No license file is included in the published package.`]),
  "",
].join("\n");

writeFileSync(path.join(root, "public/third-party-notices.txt"), out);
console.log(`Wrote ${entries.length} packages to public/third-party-notices.txt`);
