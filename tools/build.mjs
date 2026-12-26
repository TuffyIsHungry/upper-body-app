// Builds index.html (the page GitHub Pages serves) from the readable source in src/.
//   npm run build   -> writes index.html
//   npm run check   -> only checks that index.html is up to date with src/ (used by GitHub on every pull request)
// The two big parts, src/style.css and src/app.js, are minified and put inline, so the phone loads one small file.
import { readFileSync, writeFileSync } from "node:fs";
import { transformSync } from "esbuild";

const root = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");

function build() {
  let html = read("src/index.html");
  const css = transformSync(read("src/style.css"), { loader: "css", minify: true, target: "safari17" }).code.trim().replaceAll("../vs/", "vs/"); // the pictures sit next to index.html
  const js = transformSync(read("src/app.js"), { loader: "js", minify: true, target: "safari17" }).code.trim().replaceAll("../vs/", "vs/");
  if (/<\/(script|style)/i.test(js) || /<\/style/i.test(css)) throw new Error("a closing </script> or </style> would end the inline block early");
  const put = (tag, code) => {
    if (html.split(tag).length !== 2) throw new Error(`src/index.html must contain ${tag} exactly once`);
    html = html.replace(tag, () => code);
  };
  put('<link rel="stylesheet" href="style.css">', `<style>${css}</style>`);
  put('<script src="app.js"></script>', `<script>${js}</script>`);
  // the public page must never carry personal numbers (height, weight, age)
  if (/\b191 cm\b|\b84 kg\b/.test(html)) throw new Error("personal numbers found in the page");
  return html;
}

const html = build();
if (process.argv.includes("--check")) {
  if (read("index.html") !== html) {
    console.error("index.html is not built from src/. Run: npm run build, then commit index.html.");
    process.exit(1);
  }
  console.log("index.html is up to date with src/");
} else {
  writeFileSync(new URL("index.html", root), html);
  console.log(`index.html built: ${(html.length / 1024).toFixed(0)} KB`);
}
