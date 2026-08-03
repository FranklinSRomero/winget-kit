import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "dist");
const port = Number(process.env.PORT || 9860);
const contentTypes = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon" };

createServer(async (request, response) => {
  const requested = normalize(request.url?.split("?")[0] || "/").replace(/^([.][.][/\\])+/, "");
  let file = join(root, requested === "/" ? "index.html" : requested);
  try {
    if (!(await stat(file)).isFile()) throw new Error("not a file");
  } catch {
    file = join(root, "index.html");
  }
  response.writeHead(200, { "Content-Type": contentTypes[extname(file)] || "application/octet-stream" });
  createReadStream(file).pipe(response);
}).listen(port, "0.0.0.0", () => console.log(`Winget Kit listening on ${port}`));
