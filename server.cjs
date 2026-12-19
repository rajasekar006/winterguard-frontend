const http = require("http");
const fs = require("fs");
const path = require("path");

const files = {
  "/": ["index.html", "text/html"],
  "/style.css": ["style.css", "text/css"],
  "/app.js": ["app.js", "application/javascript"]
};

http.createServer((req, res) => {
  if (req.url.startsWith("/api/")) {
    const proxy = http.request({
      hostname: "localhost",
      port: 5000,
      path: req.url,
      method: req.method,
      headers: { ...req.headers, host: "localhost:5000" }
    }, response => {
      res.writeHead(response.statusCode, response.headers);
      response.pipe(res);
    });

    proxy.on("error", () => {
      res.writeHead(502);
      res.end("Backend is not running");
    });

    req.pipe(proxy);
    return;
  }

  const file = files[req.url];

  if (!file) {
    res.writeHead(404);
    return res.end("Not found");
  }

  fs.readFile(path.join(__dirname, file[0]), (err, data) => {
    if (err) {
      res.writeHead(500);
      return res.end("File not found");
    }

    res.writeHead(200, { "Content-Type": file[1] });
    res.end(data);
  });
}).listen(5173, "127.0.0.1", () => {
  console.log("Frontend running at http://localhost:5173");
});