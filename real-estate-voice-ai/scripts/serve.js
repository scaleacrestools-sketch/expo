// Minimal static server for the exported site (used by capture, record and tests).
const http = require("http"); const fs = require("fs"); const path = require("path"); const zlib = require("zlib");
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
  // gzip text assets like Netlify does, so local Lighthouse runs reflect production transfer sizes
  const gz = /\.(html|js|css|svg|json|txt)$/.test(ext) && /gzip/.test(req.headers["accept-encoding"] || "");
  const headers = { "Content-Type": types[ext] || "application/octet-stream", "Cache-Control": "no-cache" };
  if (gz) headers["Content-Encoding"] = "gzip"; else headers["Content-Length"] = stat.size;
  res.writeHead(200, headers);
  if (req.method === "HEAD") { res.end(); return; }
  const stream = fs.createReadStream(file);
  if (gz) stream.pipe(zlib.createGzip({ level: 6 })).pipe(res); else stream.pipe(res);
}).listen(port, () => console.log("serving", root, "on", port));
