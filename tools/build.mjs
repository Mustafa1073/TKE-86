/* Turns the readable files in src/ into the small files the site loads (core.js, edu.js, asm.js, lab.js, styles.css)
   and writes the version in sw.js.
     npm run build   writes them
     npm run check   only tells whether they are up to date with src/ */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { minify } from "terser";
import { transform } from "esbuild";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const note = (from) => `/* Made from ${from} by "npm run build". Edit the source, not this file. */\n`;

const out = {};

/* The scripts share global names (M, step, ui, ...), so only names inside functions are shortened. */
for (const name of ["core", "edu", "asm", "lab"]) {
  const r = await minify(read(`src/${name}.js`), { compress: false, mangle: true, format: { comments: false } });
  out[`${name}.js`] = note(`src/${name}.js`) + r.code + "\n";
}

/* The CSS parts are joined in file-name order. The order matters: later rules override earlier ones. */
const parts = fs.readdirSync(path.join(root, "src/styles")).filter((f) => f.endsWith(".css")).sort();
const css = parts.map((f) => read(`src/styles/${f}`)).join("\n");
const r = await transform(css, { loader: "css", minifyWhitespace: true, charset: "utf8", legalComments: "none" });
for (const w of r.warnings) console.warn("CSS:", w.text, w.location ? `(line ${w.location.line} of the joined file)` : "");
out["styles.css"] = note("src/styles/") + r.code;

/* The version in sw.js is a fingerprint of the published files, so browsers notice every change and only real changes. */
const sum = crypto.createHash("sha256");
for (const f of ["index.html", "manifest.webmanifest"]) sum.update(read(f));
for (const f of Object.keys(out)) sum.update(out[f]);
const sw = read("sw.js");
/* the pictures and fonts that sw.js keeps for offline use count too: a new icon or font must reach installed apps */
for (const [, f] of sw.matchAll(/'((?:icons|splash|fonts)\/[^']+)'/g)) sum.update(fs.readFileSync(path.join(root, f)));
out["sw.js"] = sw.replace(/^const V='[^']*'/, `const V='m86-${sum.digest("hex").slice(0, 10)}'`);

let old = 0;
for (const [f, text] of Object.entries(out)) {
  const same = fs.existsSync(path.join(root, f)) && read(f) === text;
  if (process.argv.includes("--check")) {
    if (!same) {
      old++;
      console.error(`${f} is not up to date with src/. Run: npm run build`);
    }
  } else {
    fs.writeFileSync(path.join(root, f), text);
    console.log(f.padEnd(12), (text.length / 1024).toFixed(0) + " KB", same ? "(no change)" : "");
  }
}
if (old) process.exit(1);
