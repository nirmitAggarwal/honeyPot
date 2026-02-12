// Honeypot Middleware
const config = require("./config");
const logger = require("./logger");

class Honeypot {
  constructor() {
    this.requestTracker = new Map(); // IP -> [timestamps]
  }

  // Middleware function
  middleware() {
    return (req, res, next) => {
      const clientIP = this.getClientIP(req);

      // Skip honeypot for whitelisted IPs
      if (config.whitelist.includes(clientIP)) {
        return next();
      }

      // Check if IP is blocked
      if (logger.isIPBlocked(clientIP)) {
        logger.logRequest(clientIP, req.path, req.method, 403, {
          reason: "IP is blocked"
        });
        return res.status(403).json({
          status: "blocked",
          message: "Your IP has been blocked due to suspicious activity",
          timestamp: new Date().toISOString()
        });
      }

      // Track request IMMEDIATELY when it arrives
      this.trackRequest(clientIP);
      
      // Count requests within the time window
      const timestamps = this.requestTracker.get(clientIP) || [];
      const now = Date.now();
      const recentRequests = timestamps.filter(
        t => now - t <= config.honeypot.timeWindowMs
      );

      console.log(`[HONEYPOT] ${clientIP}: ${timestamps.length} total, ${recentRequests.length} recent (threshold: ${config.honeypot.requestThreshold})`);

      // Check if this is a multiple concurrent request
      if (recentRequests.length >= config.honeypot.requestThreshold) {
        console.log(`[HONEYPOT] BLOCKING ${clientIP}!`);
        logger.logBlockedIP(
          clientIP,
          "Multiple requests within honeypot delay window",
          recentRequests.length
        );

        logger.logRequest(clientIP, req.path, req.method, 429, {
          reason: "Too many requests (suspicious behavior detected)",
          detectedDuration: config.honeypot.timeWindowMs + "ms"
        });

        // Block the request immediately
        return res.status(429).json({
          status: "blocked",
          message: "Excessive requests detected. Your IP has been blocked.",
          timestamp: new Date().toISOString()
        });
      }

      // Single request - add delay trap to catch concurrent requests
      const startTime = Date.now();
      
      setTimeout(() => {
        // Clean up old timestamps after processing
        this.clearOldRequests(clientIP);

        logger.logAllowedRequest(clientIP, req.path, req.method);
        logger.logRequest(clientIP, req.path, req.method, 200, {
          honeypotDelay: Date.now() - startTime + "ms"
        });

        // Forward to main handler
        next();
      }, config.honeypot.delayMs);
    };
  }

  // Track IP requests
  trackRequest(ip) {
    if (!this.requestTracker.has(ip)) {
      this.requestTracker.set(ip, []);
    }
    const timestamps = this.requestTracker.get(ip);
    timestamps.push(Date.now());
  }

  // Check for multiple requests from same IP
  checkMultipleRequests(ip) {
    this.trackRequest(ip);
    const timestamps = this.requestTracker.get(ip);
    const now = Date.now();

    // Count requests within the time window
    const recentRequests = timestamps.filter(
      t => now - t <= config.honeypot.timeWindowMs
    );

    return recentRequests.length >= config.honeypot.requestThreshold;
  }

  // Get request count for IP
  getRequestCount(ip) {
    const timestamps = this.requestTracker.get(ip) || [];
    const now = Date.now();
    return timestamps.filter(
      t => now - t <= config.honeypot.timeWindowMs
    ).length;
  }

  // Clear old request timestamps
  clearOldRequests(ip) {
    const timestamps = this.requestTracker.get(ip) || [];
    const now = Date.now();
    const recentTimestamps = timestamps.filter(
      t => now - t <= config.honeypot.timeWindowMs * 2
    );
    if (recentTimestamps.length === 0) {
      this.requestTracker.delete(ip);
    } else {
      this.requestTracker.set(ip, recentTimestamps);
    }
  }

  // Extract real client IP
  getClientIP(req) {
    return (
      req.headers["x-forwarded-for"]?.split(",")[0].trim() ||
      req.headers["x-real-ip"] ||
      req.connection.remoteAddress ||
      req.socket.remoteAddress ||
      req.ip
    );
  }

  // Get tracker stats
  getTrackerStats() {
    return {
      trackedIPs: this.requestTracker.size,
      ips: Array.from(this.requestTracker.entries()).map(([ip, timestamps]) => ({
        ip,
        requestCount: timestamps.length,
        lastRequest: new Date(Math.max(...timestamps))
      }))
    };
  }

  // Reset tracker
  resetTracker() {
    this.requestTracker.clear();
  }
}

module.exports = new Honeypot();
