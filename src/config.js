// Configuration for Honeypot Server

module.exports = {
  // Honeypot Settings
  honeypot: {
    delayMs: 3000,           // Delay in milliseconds (3 seconds)
    requestThreshold: 2,     // Number of requests threshold before blocking
    timeWindowMs: 3000,      // Time window to check for multiple requests
    blockDurationMs: 3600000 // Block duration (1 hour)
  },

  // Server Settings
  server: {
    port: 3000,
    honeypotPort: 3001,
    mainServerUrl: "http://localhost:3002" // Your main server URL
  },

  // Logging Settings
  logging: {
    enableConsole: true,
    enableFile: true,
    logDir: "./logs",
    maxLogSize: 10 * 1024 * 1024, // 10MB
    retentionDays: 30
  },

  // Security Settings
  security: {
    enableAdminDashboard: true,
    adminPath: "/admin",
    adminPassword: "honeypot123" // CHANGE THIS!
  },

  // Whitelist IPs (never block these)
  whitelist: [
    "127.0.0.1",
    "::1",
    "localhost"
  ]
};
