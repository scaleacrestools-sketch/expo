// Minimal static server for the exported site (used by capture, record and tests).
const http = require("http"); const fs = require("fs"); const path = require("path");
const root = path.join(__dirname, "..", "out"); const port = Number(process.env.PORT || 4173);
const types = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".mp4": "video/mp4", ".webm": "video/webm", ".json": "application/json", ".txt": "text/plain", ".ico": "image/x-icon" };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  let file = path.join(root, p);
  if (!fs.existsSync(file) && fs.existsSync(file + ".html")) file += ".html";
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end("not found"); return; }
  const ext = path.extname(file);
  const stat = fs.statSync(file);
  res.writeHead(200, { "Content-Type": types[ext] || "application/octet-stream", "Content-Length": stat.size, "Cache-Control": "no-cache" });
  if (req.method === "HEAD") { res.end(); return; }
  fs.createReadStream(file).pipe(res);
}).listen(port, () => console.log("serving", root, "on", port));
