import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve } from "node:path";

const root = resolve(process.argv[2] ?? "dist");
const port = Number(process.env.PORT ?? 4173);
const host = process.env.HOST ?? "127.0.0.1";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".webmanifest": "application/manifest+json",
  ".pdf": "application/pdf",
};

const isFile = (filePath) => existsSync(filePath) && statSync(filePath).isFile();

const cacheControl = (pathname, file) => {
  if (pathname.startsWith("/assets/")) return "public, max-age=31536000, immutable";
  if (file.endsWith(".html")) return "no-cache";
  return "public, max-age=3600";
};

const send = (request, response, file, status = 200) => {
  const acceptEncoding = request.headers["accept-encoding"] ?? "";
  const br = `${file}.br`;
  const gz = `${file}.gz`;
  const encoding =
    /\bbr\b/.test(acceptEncoding) && isFile(br)
      ? { header: "br", path: br }
      : /\bgzip\b/.test(acceptEncoding) && isFile(gz)
        ? { header: "gzip", path: gz }
        : null;

  response.writeHead(status, {
    "Content-Type": TYPES[extname(file)] ?? "application/octet-stream",
    "Cache-Control": cacheControl(new URL(request.url ?? "/", "http://localhost").pathname, file),
    Vary: "Accept-Encoding",
    ...(file.endsWith(".html") && {
      "No-Vary-Search": 'params=("role" "locked")',
    }),
    ...(encoding && { "Content-Encoding": encoding.header }),
  });

  if (request.method === "HEAD") {
    response.end();
    return;
  }

  createReadStream(encoding ? encoding.path : file).pipe(response);
};

const server = createServer((request, response) => {
  const url = new URL(request.url ?? "/", "http://localhost");
  const { pathname, search } = url;

  if (pathname === "/health") {
    response.writeHead(200, { "Content-Type": "application/json" });
    response.end('{"status":"UP"}');
    return;
  }

  if (pathname === "/") {
    const lang = /^en\b/i.test(request.headers["accept-language"] ?? "") ? "en" : "es";
    response.writeHead(302, { Location: `/${lang}${search}` });
    response.end();
    return;
  }

  if (pathname.length > 1 && pathname.endsWith("/")) {
    response.writeHead(301, { Location: `${pathname.replace(/\/+$/, "")}${search}` });
    response.end();
    return;
  }

  const indexMatch = /^(\/.*?)\/?index\.html$/.exec(pathname);
  if (indexMatch) {
    response.writeHead(301, { Location: `${indexMatch[1] || "/"}${search}` });
    response.end();
    return;
  }

  if (pathname === "/404.html") {
    send(request, response, join(root, "404.html"), 404);
    return;
  }

  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    response.writeHead(400);
    response.end();
    return;
  }

  const target = normalize(join(root, decoded));
  if (!target.startsWith(root)) {
    response.writeHead(400);
    response.end();
    return;
  }

  for (const candidate of [target, join(target, "index.html")]) {
    if (isFile(candidate)) {
      send(request, response, candidate);
      return;
    }
  }

  send(request, response, join(root, "404.html"), 404);
});

server.listen(port, host, () => {
  console.log(`Serving ${root} on http://${host}:${port}`);
});
