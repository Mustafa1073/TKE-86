/* Turns the readable files in src/ into the small files the site loads (core.js, edu.js, asm.js, lab.js, styles.css).
     npm run build   writes them
     npm run check   only tells whether they are up to date with src/ */
import fs from "node:fs";
import path from "node:path";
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
