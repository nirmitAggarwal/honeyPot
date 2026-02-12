// Logger Module
const fs = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const config = require("./config");

// Create logs directory if it doesn't exist
if (!fs.existsSync(config.logging.logDir)) {
  fs.mkdirSync(config.logging.logDir, { recursive: true });
}

class Logger {
  constructor() {
    this.logsFile = path.join(config.logging.logDir, "honeypot.log");
    this.blockedIpsFile = path.join(config.logging.logDir, "blocked_ips.json");
    this.requestsFile = path.join(config.logging.logDir, "requests.log");
    this.initializeFiles();
  }

  initializeFiles() {
    // Initialize blocked IPs file
    if (!fs.existsSync(this.blockedIpsFile)) {
      fs.writeFileSync(this.blockedIpsFile, JSON.stringify({}, null, 2));
    }
  }

  log(message) {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${message}`;

    if (config.logging.enableConsole) {
      console.log(logMessage);
    }

    if (config.logging.enableFile) {
      fs.appendFileSync(this.logsFile, logMessage + "\n");
    }
  }

  logRequest(ip, pathStr, method, status, details = {}) {
    const timestamp = new Date().toISOString();
    const requestLog = {
      timestamp,
      id: uuidv4(),
      ip,
      path: pathStr,
      method,
      status,
      details
    };

    const logEntry = `[${timestamp}] ${method} ${pathStr} - IP: ${ip} - Status: ${status}\n`;
    
    if (config.logging.enableFile) {
      fs.appendFileSync(this.requestsFile, logEntry);
    }

    return requestLog;
  }

  logBlockedIP(ip, reason, requestCount = 0) {
    const timestamp = new Date().toISOString();
    const blockUntil = new Date(Date.now() + config.honeypot.blockDurationMs);

    const blockInfo = {
      ip,
      blockedAt: timestamp,
      blockUntil: blockUntil.toISOString(),
      reason,
      requestCount,
      unblocked: false
    };

    // Read existing blocked IPs
    let blockedIps = {};
    if (fs.existsSync(this.blockedIpsFile)) {
      const data = fs.readFileSync(this.blockedIpsFile, "utf8");
      try {
        blockedIps = JSON.parse(data);
      } catch (e) {
        blockedIps = {};
      }
    }

    blockedIps[ip] = blockInfo;
    fs.writeFileSync(this.blockedIpsFile, JSON.stringify(blockedIps, null, 2));

    this.log(`🚫 BLOCKED IP: ${ip} - Reason: ${reason} (${requestCount} requests in ${config.honeypot.timeWindowMs}ms)`);
  }

  logAllowedRequest(ip, pathStr, method) {
    this.log(`✅ ALLOWED: ${method} ${pathStr} from ${ip}`);
  }

  getBlockedIps() {
    try {
      const data = fs.readFileSync(this.blockedIpsFile, "utf8");
      return JSON.parse(data);
    } catch {
      return {};
    }
  }

  unblockIP(ip) {
    let blockedIps = this.getBlockedIps();
    if (blockedIps[ip]) {
      blockedIps[ip].unblocked = true;
      fs.writeFileSync(this.blockedIpsFile, JSON.stringify(blockedIps, null, 2));
      this.log(`🔓 UNBLOCKED: ${ip}`);
      return true;
    }
    return false;
  }

  isIPBlocked(ip) {
    const blockedIps = this.getBlockedIps();
    if (!blockedIps[ip]) return false;

    const blockData = blockedIps[ip];
    if (blockData.unblocked) return false;

    const blockUntil = new Date(blockData.blockUntil);
    if (new Date() > blockUntil) {
      this.unblockIP(ip);
      return false;
    }

    return true;
  }

  getStats() {
    const blockedIps = this.getBlockedIps();
    const totalBlocked = Object.keys(blockedIps).length;
    const activelyBlocked = Object.values(blockedIps).filter(b => !b.unblocked).length;

    return {
      totalBlocked,
      activelyBlocked,
      blockedIps
    };
  }

  getDashboardData() {
    const fs = require("fs");
    const path = require("path");

    // Parse requests log
    let logs = [];
    let allowedCount = 0;
    let blockedCount = 0;
    let rateLimitedCount = 0;
    const requestsByTime = {};
    const requestsByIP = {};
    const methodCounts = {};

    try {
      if (fs.existsSync(this.requestsFile)) {
        const content = fs.readFileSync(this.requestsFile, "utf8");
        const lines = content.split("\n").filter((l) => l.trim());

        logs = lines.map((line) => {
          const match = line.match(
            /\[([\dT:.-]+)\]\s+(\w+)\s+(.+?)\s+-\s+IP:\s+(.+?)\s+-\s+Status:\s+(\d+)/
          );
          if (match) {
            const [, timestamp, method, path, ip, status] = match;
            const statusNum = parseInt(status);

            if (statusNum === 200) allowedCount++;
            else if (statusNum === 429) rateLimitedCount++;
            else if (statusNum === 403) blockedCount++;

            // Track by time (5-min intervals)
            const time = new Date(timestamp);
            const timeKey = new Date(
              time.getTime() - (time.getTime() % 300000)
            ).toISOString();
            requestsByTime[timeKey] = (requestsByTime[timeKey] || 0) + 1;

            // Track by IP
            requestsByIP[ip] = (requestsByIP[ip] || 0) + 1;

            // Track by method
            methodCounts[method] = (methodCounts[method] || 0) + 1;

            return {
              timestamp,
              method,
              path,
              ip,
              status: statusNum,
              type:
                statusNum === 403 ? "blocked" : statusNum === 429 ? "warning" : "success",
              details:
                statusNum !== 200
                  ? `Request triggered honeypot (${statusNum})`
                  : undefined
            };
          }
          return null;
        }).filter(Boolean);
      }
    } catch (error) {
      console.error("Error reading requests log:", error);
    }

    // Build timeline data
    const timeline = {
      times: Object.keys(requestsByTime)
        .sort()
        .slice(-20)
        .map((t) => new Date(t).toLocaleTimeString()),
      counts: Object.keys(requestsByTime)
        .sort()
        .slice(-20)
        .map((t) => requestsByTime[t])
    };

    // Build top IPs
    const topIPs = {
      ips: Object.entries(requestsByIP)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([ip]) => ip),
      counts: Object.entries(requestsByIP)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([, count]) => count)
    };

    // Get blocked IPs
    const blockedIps = this.getBlockedIps();

    return {
      stats: {
        totalRequests: allowedCount + blockedCount + rateLimitedCount,
        allowedCount,
        blockedCount,
        rateLimitedCount,
        uniqueIPs: Object.keys(requestsByIP).length
      },
      logs: logs.reverse().slice(0, 100), // Last 100 logs
      timeline,
      topIPs,
      attackMethods: methodCounts,
      blockedIPs: blockedIps
    };
  }

  clearAllLogs() {
    try {
      if (fs.existsSync(this.requestsFile)) {
        fs.writeFileSync(this.requestsFile, "");
      }
      if (fs.existsSync(this.logsFile)) {
        fs.writeFileSync(this.logsFile, "");
      }
    } catch (error) {
      throw new Error(`Failed to clear logs: ${error.message}`);
    }
  }
}

module.exports = new Logger();
