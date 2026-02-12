// Stream server example with honeypot
const http = require("http");
const { URL } = require("url");

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  // Simple JSON response
  res.setHeader("Content-Type", "application/json");
  res.writeHead(200);

  res.end(
    JSON.stringify({
      message: "Hello from example server",
      path: url.pathname,
      method: req.method,
      timestamp: new Date().toISOString()
    })
  );
});

server.listen(3003, () => {
  console.log("📍 Example server running on http://localhost:3003");
});
