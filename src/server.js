// Main Honeypot Server
const express = require("express");
const path = require("path");
const axios = require("axios");
const config = require("./config");
const honeypot = require("./honeypot");
const logger = require("./logger");

const app = express();

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));

// Apply honeypot middleware
app.use(honeypot.middleware());

// ============ ROUTES ============

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// Main route - proxy to real server
app.all("*", async (req, res) => {
  try {
    const clientIP = honeypot.getClientIP(req);

    // Forward to main server
    const mainServerUrl = config.server.mainServerUrl;
    
    try {
      const response = await axios({
        method: req.method,
        url: `${mainServerUrl}${req.originalUrl}`,
        data: req.body,
        headers: {
          ...req.headers,
          "x-forwarded-for": clientIP,
          "x-original-ip": clientIP
        },
        timeout: 5000
      });

      res.status(response.status).json(response.data);
    } catch (error) {
      if (error.response) {
        res.status(error.response.status).json(error.response.data);
      } else {
        logger.log(`⚠️ Main server unavailable, returning mock response for ${req.method} ${req.path}`);
        res.json({
          message: "Request processed successfully",
          path: req.path,
          method: req.method,
          timestamp: new Date().toISOString(),
          note: "Main server is currently unavailable (mock response)"
        });
      }
    }
  } catch (error) {
    logger.log(`❌ Error: ${error.message}`);
    res.status(500).json({
      status: "error",
      message: "Internal server error",
      timestamp: new Date().toISOString()
    });
  }
});

// ============ ADMIN DASHBOARD ============

// Admin authentication middleware
const adminAuth = (req, res, next) => {
  const password = req.headers["x-admin-password"] || req.query.password;
  if (password === config.security.adminPassword) {
    next();
  } else {
    res.status(401).json({ error: "Unauthorized" });
  }
};

// Admin dashboard data endpoint
app.get("/api/admin/stats", adminAuth, (req, res) => {
  const stats = logger.getStats();
  const trackerStats = honeypot.getTrackerStats();

  res.json({
    honeypotStats: {
      delayMs: config.honeypot.delayMs,
      requestThreshold: config.honeypot.requestThreshold,
      timeWindowMs: config.honeypot.timeWindowMs
    },
    blockedIPs: stats.blockedIps,
    totalBlocked: stats.totalBlocked,
    activelyBlocked: stats.activelyBlocked,
    trackedIPs: trackerStats
  });
});

// Admin - Unblock IP
app.post("/api/admin/unblock/:ip", adminAuth, (req, res) => {
  const ip = req.params.ip;
  const success = logger.unblockIP(ip);

  if (success) {
    res.json({
      status: "success",
      message: `IP ${ip} has been unblocked`,
      timestamp: new Date().toISOString()
    });
  } else {
    res.status(404).json({
      status: "error",
      message: `IP ${ip} was not found in blocked list`
    });
  }
});

// Admin - Clear tracker
app.post("/api/admin/clear-tracker", adminAuth, (req, res) => {
  honeypot.resetTracker();
  res.json({
    status: "success",
    message: "Tracker cleared",
    timestamp: new Date().toISOString()
  });
});

// ============ LOGS API (For Dashboard) ============

// Get all logs data
app.get("/api/logs", (req, res) => {
  try {
    const logsData = logger.getDashboardData();
    res.json(logsData);
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message
    });
  }
});

// Clear all logs
app.post("/api/logs/clear", (req, res) => {
  try {
    logger.clearAllLogs();
    honeypot.resetTracker();
    res.json({
      status: "success",
      message: "All logs cleared"
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message
    });
  }
});

// ============ SERVER START ============

const PORT = config.server.port;

app.listen(PORT, () => {
  console.log("\n");
  console.log("╔══════════════════════════════════════╗");
  console.log("║   🍯 HONEYPOT SERVER STARTED 🍯    ║");
  console.log("╚══════════════════════════════════════╝");
  console.log("\n");
  logger.log(`🚀 Honeypot listening on port ${PORT}`);
  logger.log(`⚙️  Configuration loaded from config.js`);
  logger.log(`📋 Logs are being written to ${config.logging.logDir}/`);
  logger.log(`\n🔧 Configuration:`);
  logger.log(`   - Delay: ${config.honeypot.delayMs}ms`);
  logger.log(`   - Threshold: ${config.honeypot.requestThreshold} requests`);
  logger.log(`   - Time Window: ${config.honeypot.timeWindowMs}ms`);
  logger.log(`   - Block Duration: ${config.honeypot.blockDurationMs}ms`);
  logger.log(`\n📊 Admin Dashboard:`);
  logger.log(`   - Endpoint: GET /api/admin/stats`);
  logger.log(`   - Password Header: X-Admin-Password or ?password=`);
  logger.log(`   - Current Password: ${config.security.adminPassword}`);
  logger.log(`\n💡 Test the honeypot:`);
  logger.log(`   - Single request: curl http://localhost:${PORT}/test`);
  logger.log(`   - Multiple requests: for i in {1..3}; do curl http://localhost:${PORT}/test & done`);
  console.log("\n");
});

module.exports = app;
