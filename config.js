// Configuration for Honeypot Security Middleware
const config = {
  // Honeypot settings
  honeypot: {
    delayMs: 3000,           // Delay for each request (honeypot trap)
    requestThreshold: 2,     // Block if 2+ requests in time window
    timeWindowMs: 3000,      // Time window to check requests
    blockDurationMs: 3600000 // 1 hour block duration
  },

  // Security settings
  security: {
    adminPassword: "honeypot123" // Change this in production!
  },

  // Server settings
  server: {
    port: 3000,
    mainServerUrl: "http://localhost:3002" // Backend server
  },

  // Logging settings
  logging: {
    logDir: "./logs",
    enableConsole: true,
    enableFile: true,
    retentionDays: 7
  },

  // Whitelist IPs that bypass honeypot
  whitelist: [
    // Add trusted IPs here
    // "192.168.1.1",
  ]
};

module.exports = config;
