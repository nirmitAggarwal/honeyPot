// Test Script - Attack Simulator
const http = require("http");
const config = require("../src/config");

const PORT = config.server.port;

function makeRequest(requestNumber) {
  return new Promise((resolve) => {
    const options = {
      hostname: "localhost",
      port: PORT,
      path: `/test?request=${requestNumber}`,
      method: "GET",
      headers: {
        "User-Agent": "Test-Client"
      }
    };

    const req = http.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => {
        data += chunk;
      });

      res.on("end", () => {
        console.log(
          `[Request ${requestNumber}] Status: ${res.statusCode}`
        );
        resolve(res.statusCode);
      });
    });

    req.on("error", (error) => {
      console.error(`Error: ${error}`);
      resolve(null);
    });

    req.end();
  });
}

async function simulateAttack() {
  console.log("\n🚨 Simulating honeypot attack...\n");
  console.log(
    `Making ${config.honeypot.requestThreshold + 1} rapid requests to trigger honeypot...\n`
  );

  // Make rapid requests
  const promises = [];
  for (let i = 1; i <= config.honeypot.requestThreshold + 1; i++) {
    promises.push(makeRequest(i));
    if (i < config.honeypot.requestThreshold + 1) {
      await new Promise((r) => setTimeout(r, 100));
    }
  }

  const results = await Promise.all(promises);

  console.log("\n📊 Results:");
  console.log(`Total requests: ${results.length}`);
  console.log(`Successful (200): ${results.filter((r) => r === 200).length}`);
  console.log(`Too Many Requests (429): ${results.filter((r) => r === 429).length}`);
  console.log(`Blocked (403): ${results.filter((r) => r === 403).length}`);

  console.log("\n✅ Test complete! Check logs/honeypot.log for details");
}

simulateAttack().catch(console.error);
