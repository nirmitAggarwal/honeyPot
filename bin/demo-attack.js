#!/usr/bin/env node

// ========================================
// HONEYPOT ATTACK DEMONSTRATION SCRIPT
// Simulates various attack patterns to showcase blocking
// ========================================

const http = require("http");
const config = require("../config");

const PORT = config.server.port;
const BASE_URL = `http://localhost:${PORT}`;

// Color codes for console output
const colors = {
  reset: "\x1b[0m",
  bright: "\x1b[1m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
  magenta: "\x1b[35m"
};

const log = {
  info: (msg) => console.log(`${colors.blue}ℹ${colors.reset} ${msg}`),
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  warning: (msg) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  attack: (msg) => console.log(`${colors.magenta}🚨${colors.reset} ${msg}`),
  blocked: (msg) => console.log(`${colors.red}🛑${colors.reset} ${msg}`),
  title: (msg) => console.log(`\n${colors.bright}${colors.cyan}═══ ${msg} ═══${colors.reset}\n`)
};

// Track statistics
const stats = {
  totalRequests: 0,
  successfulRequests: 0,
  blockedRequests: 0,
  rateLimitedRequests: 0,
  attackPatterns: []
};

function makeRequest(path, method = "GET", delayAfter = 0) {
  return new Promise((resolve) => {
    const options = {
      hostname: "localhost",
      port: PORT,
      path: path,
      method: method,
      headers: {
        "User-Agent": "Mozilla/5.0 (Attack-Bot)",
        "X-Forwarded-For": "127.0.0.1"
      }
    };

    const req = http.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => {
        data += chunk;
      });

      res.on("end", () => {
        stats.totalRequests++;
        
        if (res.statusCode === 200) {
          stats.successfulRequests++;
        } else if (res.statusCode === 429) {
          stats.rateLimitedRequests++;
        } else if (res.statusCode === 403) {
          stats.blockedRequests++;
        }

        setTimeout(() => resolve(res.statusCode), delayAfter);
      });
    });

    req.on("error", (error) => {
      console.error(`${colors.red}Request error: ${error}${colors.reset}`);
      resolve(null);
    });

    req.end();
  });
}

async function attack1_RapidRequests() {
  log.title("ATTACK #1: RAPID SUCCESSIVE REQUESTS");
  log.attack("Simulating bot making rapid requests from localhost...");
  log.info(`Threshold: ${config.honeypot.requestThreshold} requests`);
  log.info(`Time window: ${config.honeypot.timeWindowMs}ms`);
  log.info(`Delay trap: ${config.honeypot.delayMs}ms\n`);

  stats.attackPatterns.push("Rapid Requests");

  // Make all requests SIMULTANEOUSLY (no delays between them)
  const promises = [];
  for (let i = 1; i <= 5; i++) {
    promises.push(
      (async () => {
        const status = await makeRequest(`/api/data?req=${i}`);
        if (status === 200) {
          log.success(`Request ${i}: ALLOWED (${status})`);
        } else if (status === 429) {
          log.warning(`Request ${i}: RATE LIMITED (${status})`);
        } else if (status === 403) {
          log.blocked(`Request ${i}: BLOCKED (${status})`);
        }
      })()
    );
  }

  // Wait for all requests to complete simultaneously
  await Promise.all(promises);
}

async function attack2_MultipleEndpoints() {
  log.title("ATTACK #2: DISTRIBUTED ENDPOINT TARGETING");
  log.attack("Simulating attack on multiple endpoints from same IP...");
  
  stats.attackPatterns.push("Multiple Endpoints");

  const endpoints = [
    "/admin/users",
    "/api/config",
    "/database/export",
    "/api/sensitive",
    "/secure/data",
    "/api/keys"
  ];

  // Make all endpoint requests SIMULTANEOUSLY
  const promises = endpoints.map((endpoint, idx) =>
    (async () => {
      const status = await makeRequest(endpoint);
      if (status === 200) {
        log.success(`${endpoint}: ALLOWED (${status})`);
      } else if (status === 429) {
        log.warning(`${endpoint}: RATE LIMITED (${status})`);
      } else if (status === 403) {
        log.blocked(`${endpoint}: BLOCKED (${status})`);
      }
    })()
  );

  await Promise.all(promises);
}

async function attack3_SustainedBarrage() {
  log.title("ATTACK #3: SUSTAINED BARRAGE");
  log.attack("Simulating continuous rapid requests (like DDoS)...");
  
  stats.attackPatterns.push("Sustained Barrage");

  // Make all barrage requests SIMULTANEOUSLY
  const promises = [];
  for (let i = 1; i <= 8; i++) {
    promises.push(
      (async () => {
        const status = await makeRequest(`/api/stream?id=${i}`);
        if (status === 200) {
          log.success(`Wave ${i}: ALLOWED`);
        } else if (status === 429) {
          log.warning(`Wave ${i}: RATE LIMITED`);
        } else if (status === 403) {
          log.blocked(`Wave ${i}: BLOCKED`);
        }
      })()
    );
  }

  await Promise.all(promises);
}

async function attack4_ReconnectAttempt() {
  log.title("ATTACK #4: RECONNECT AFTER BLOCK");
  log.attack("Simulating attacker trying to reconnect after being blocked...");
  
  stats.attackPatterns.push("Reconnect Attempt");

  log.info("Waiting 3 seconds before reconnect attempt...\n");
  await new Promise((r) => setTimeout(r, 3000));

  // Make all reconnect attempts SIMULTANEOUSLY
  const promises = [];
  for (let i = 1; i <= 3; i++) {
    promises.push(
      (async () => {
        const status = await makeRequest(`/api/retry?attempt=${i}`);
        if (status === 200) {
          log.success(`Reconnect attempt ${i}: ALLOWED`);
        } else if (status === 429) {
          log.warning(`Reconnect attempt ${i}: RATE LIMITED`);
        } else if (status === 403) {
          log.blocked(`Reconnect attempt ${i}: BLOCKED (Still blocked!)`);
        }
      })()
    );
  }

  await Promise.all(promises);
}

function printSummary() {
  log.title("ATTACK DEMONSTRATION SUMMARY");

  console.log(`${colors.bright}📊 Statistics:${colors.reset}`);
  console.log(`   Total Requests:        ${colors.cyan}${stats.totalRequests}${colors.reset}`);
  console.log(`   ✓ Allowed (200):       ${colors.green}${stats.successfulRequests}${colors.reset}`);
  console.log(`   ⚠ Rate Limited (429):  ${colors.yellow}${stats.rateLimitedRequests}${colors.reset}`);
  console.log(`   🛑 Blocked (403):      ${colors.red}${stats.blockedRequests}${colors.reset}`);

  console.log(`\n${colors.bright}🎯 Attack Patterns Demonstrated:${colors.reset}`);
  stats.attackPatterns.forEach((pattern, idx) => {
    console.log(`   ${idx + 1}. ${colors.magenta}${pattern}${colors.reset}`);
  });

  const blockRate = stats.totalRequests > 0 
    ? ((stats.blockedRequests / stats.totalRequests) * 100).toFixed(1)
    : 0;

  console.log(`\n${colors.bright}🛡️ Honeypot Effectiveness:${colors.reset}`);
  console.log(`   Block Rate: ${colors.red}${blockRate}%${colors.reset}`);
  console.log(`   Protected: ${stats.blockedRequests + stats.rateLimitedRequests} spam requests blocked`);

  console.log(`\n${colors.green}✓ Demonstration complete!${colors.reset}`);
  console.log(`${colors.info}📂 Check logs/honeypot.log and logs/requests.log for detailed logs${colors.reset}`);
  console.log(`${colors.info}📊 View logs/ at http://localhost:3000/logs.html once server is running${colors.reset}\n`);
}

async function main() {
  console.clear();
  console.log(`${colors.bright}${colors.cyan}`);
  console.log("╔═══════════════════════════════════════════════════════════╗");
  console.log("║       HONEYPOT SECURITY - ATTACK DEMONSTRATION             ║");
  console.log("║     Testing Rate-Limiting & Spam Detection Capabilities     ║");
  console.log("╚═══════════════════════════════════════════════════════════╝");
  console.log(`${colors.reset}\n`);

  log.info("Make sure honeypot server is running on port 3000!");
  log.info("Start it with: npm start\n");

  log.warning("Starting attack simulation in 2 seconds...");
  await new Promise((r) => setTimeout(r, 2000));

  try {
    await attack1_RapidRequests();
    await new Promise((r) => setTimeout(r, 1500));

    await attack2_MultipleEndpoints();
    await new Promise((r) => setTimeout(r, 1500));

    await attack3_SustainedBarrage();
    await new Promise((r) => setTimeout(r, 1500));

    await attack4_ReconnectAttempt();

    printSummary();
  } catch (error) {
    log.error(`Demonstration failed: ${error.message}`);
    console.error(error);
  }
}

main().catch(console.error);
