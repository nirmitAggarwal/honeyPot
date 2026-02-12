// View Logs Script
const fs = require("fs");
const path = require("path");
const config = require("../src/config");

const logsDir = config.logging.logDir;

function viewLogs(logFile = "honeypot.log") {
  const filePath = path.join(logsDir, logFile);

  if (!fs.existsSync(filePath)) {
    console.log(`❌ Log file not found: ${filePath}`);
    return;
  }

  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split("\n").filter((l) => l.trim());

  console.log(`\n📋 ${logFile} (${lines.length} entries)\n`);
  console.log("─".repeat(80));

  // Show last 50 lines
  lines.slice(-50).forEach((line) => {
    console.log(line);
  });

  console.log("─".repeat(80));
  console.log(`\nShowing last 50 of ${lines.length} entries\n`);
}

function showBlockedIPs() {
  const filePath = path.join(logsDir, "blocked_ips.json");

  if (!fs.existsSync(filePath)) {
    console.log("No blocked IPs yet");
    return;
  }

  const data = JSON.parse(fs.readFileSync(filePath, "utf8"));

  console.log("\n🚫 BLOCKED IPs\n");
  console.log("─".repeat(80));

  Object.entries(data).forEach(([ip, info]) => {
    console.log(`IP: ${ip}`);
    console.log(`  Blocked At: ${info.blockedAt}`);
    console.log(`  Block Until: ${info.blockUntil}`);
    console.log(`  Reason: ${info.reason}`);
    console.log(`  Request Count: ${info.requestCount}`);
    console.log(`  Status: ${info.unblocked ? "UNBLOCKED" : "ACTIVE"}`);
    console.log("");
  });

  console.log("─".repeat(80));
}

const command = process.argv[2] || "honeypot";

switch (command) {
  case "honeypot":
  case "h":
    viewLogs("honeypot.log");
    break;
  case "requests":
  case "r":
    viewLogs("requests.log");
    break;
  case "blocked":
  case "b":
    showBlockedIPs();
    break;
  default:
    console.log("\n📖 Usage: node bin/logs.js [command]\n");
    console.log("Commands:");
    console.log("  honeypot | h      View honeypot logs (default)");
    console.log("  requests | r      View request logs");
    console.log("  blocked  | b      View blocked IPs\n");
}
