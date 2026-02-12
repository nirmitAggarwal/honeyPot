// Mock Main Server (for testing purposes)
const express = require("express");
const logger = require("../src/logger");

const app = express();
app.use(express.json());

logger.log("📍 Starting mock main server on port 3002...");

app.all("*", (req, res) => {
  const originalIP = req.headers["x-original-ip"] || "unknown";
  logger.log(`📨 Main server received: ${req.method} ${req.path} from ${originalIP}`);

  res.json({
    status: "success",
    message: "Request successfully processed by main server",
    path: req.path,
    method: req.method,
    clientIP: originalIP,
    receivedAt: new Date().toISOString(),
    data: req.body || {}
  });
});

app.listen(3002, () => {
  logger.log("✅ Mock main server running on http://localhost:3002");
});
