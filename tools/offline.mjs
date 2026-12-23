import fs from "node:fs";
const read = (p) => fs.readFileSync("dist/" + p);
const mime = {
  js: "text/javascript",
  woff: "font/woff",
  woff2: "font/woff2",
  jpg: "image/jpeg",
  webp: "image/webp",
  png: "image/png",
  mp3: "audio/mpeg",
  json: "application/json",
};
const data = (p) =>
  "data:" + mime[p.split(".").pop()] + ";base64," + read(p).toString("base64");
let html = read("index.html").toString(),
  bundle = {};
for (let p of fs.readdirSync("dist", { recursive: true }))
  if (/\.(webp|jpg|mp3|json|png)$/.test(p)) bundle[p] = data(p);
html = html
  .replace(
    /<link rel="stylesheet" crossorigin href=".\/([^"]+)">/,
    (_, p) =>
      "<style>" +
      read(p)
        .toString()
        .replace(
          /url\((?:\.\/)?([^)]*?\.woff2?)\)/g,
          (_, f) => "url(" + data("assets/" + f) + ")",
        ) +
      "</style>",
  )
  .replace(
    /<script type="module" crossorigin src=".\/([^"]+)"><\/script>/,
    (_, p) =>
      "<script>window.bundle=" +
      JSON.stringify(bundle) +
      '</script><script type="module">' +
      read(p).toString() +
      "</script>",
  )
  .replaceAll("./icon.png", bundle["icon.png"]);
fs.writeFileSync("Preview.html", html);
