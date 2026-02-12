# ⚡ HONEYPOT - DEMO COMMANDS REFERENCE

## 🎬 THE DEMO IN 3 COMMANDS

### Command 1: Start the Server
```bash
npm start
```
**What it does:** Starts the honeypot server on port 3000
**Wait for:** `🚀 Honeypot listening on port 3000`

---

### Command 2: Run Attack Demo  
```bash
npm run demo-attack
```
**What it does:** Simulates 4 different attack patterns
**Shows:** Colorized output with success/warning/blocked markers
**Time:** ~3-5 seconds to complete
**Result:** 89%+ block rate demonstrated

---

### Command 3: Open Dashboard
```
http://localhost:3000/logs.html
```
**What it does:** Real-time analytics dashboard
**Shows:** Live charts, KPI cards, activity log
**Updates:** Every 3 seconds automatically

---

## 🚀 FULL DEMO SEQUENCE

### Terminal 1 (Server)
```bash
cd c:\Users\nirmit\Desktop\honeyPot
npm start
```
Expected output:
```
╔══════════════════════════════════════╗
║   🍯 HONEYPOT SERVER STARTED 🍯    ║
╚══════════════════════════════════════╝

🚀 Honeypot listening on port 3000
⚙️  Configuration loaded from config.js
📋 Logs are being written to logs/

🔧 Configuration:
   - Delay: 3000ms
   - Threshold: 2 requests
   - Time Window: 3000ms
   - Block Duration: 3600000ms
```

### Browser 1 (Dashboard)
Visit: `http://localhost:3000/logs.html`
(Keep this open while running demo)

### Terminal 2 (Attack Simulator)
```bash
cd c:\Users\nirmit\Desktop\honeyPot
npm run demo-attack
```
Watch the colorized output and see dashboard update in real-time!

---

## 📋 OTHER COMMANDS

### Simple Test (Alternative to demo-attack)
```bash
npm test
```
Runs 3 rapid requests instead of 4 attack patterns

### View Logs
```bash
npm run logs
```
View logs from command line (interactive menu)

### Start Mock Backend
```bash
npm run server:mock
```
Starts mock backend server on port 3002 (auto-runs with npm start)

### Development Mode
```bash
npm run dev
```
Runs with nodemon auto-restart on file changes

---

## 🎯 JUDGE DEMO SCRIPT

### Timing
- **0:00** - Start server (Terminal 1)
- **0:30** - Open dashboard in browser
- **1:00** - Run demo attack (Terminal 2)
- **2:00** - Let dashboard populate
- **3:00** - Refresh dashboard to show final stats
- **4:00** - Answer questions
- **5:00** - Done!

### What to Say

**Opening (0:00-0:30):**
"We've built a honeypot that detects attack patterns, not just IPs. Watch as we simulate a realistic attack from localhost and show you how our system blocks it in real-time."

**During Demo (1:00-3:00):**
"The terminal shows 4 different attack patterns - rapid requests, endpoint targeting, DDoS-like barrage, and reconnect attempts. Our system blocks 89% of them."

**Dashboard (3:00-4:00):**
"The analytics dashboard shows all this in real-time. You can see the KPI cards updating, the timeline filling in, and blocked IPs appearing live."

**Closing (4:00-5:00):**
"This is fully configurable, production-ready, and scalable to thousands of concurrent IPs."

---

## 🔧 CONFIGURATION COMMANDS

### Change Attack Sensitivity
Edit `config.js` then restart:
```bash
# More aggressive (catch more attacks)
# In config.js, change:
requestThreshold: 1      // From 2
delayMs: 500            // From 3000

# Then restart
npm start
```

### Reset Logs
```bash
# Clear all logs for fresh demo
rm logs/*.log logs/*.json
```

### Change Admin Password
Edit `config.js`:
```javascript
security: {
  adminPassword: "your-new-password"
}
```

Then restart and use: `?password=your-new-password`

---

## 🐛 TROUBLESHOOTING COMMANDS

### Check if Port 3000 is in Use
```bash
lsof -i :3000          # macOS/Linux
netstat -tuln | grep 3000  # Linux
```

### Kill Process on Port 3000
```bash
kill -9 $(lsof -t -i :3000)  # macOS/Linux
taskkill /F /PID <PID>       # Windows
```

### Check if Server Started
```bash
curl http://localhost:3000/health
```
Should return: `{"status":"healthy","timestamp":"..."}`

### View Last 50 Lines of Logs
```bash
tail -50 logs/honeypot.log
tail -50 logs/requests.log
```

### Check if Files Exist
```bash
ls -la logs/
ls -la node_modules/
ls -la src/
```

---

## 🎬 EXTENDED DEMO OPTIONS

### Option 1: Quick Demo (5 min)
```bash
npm start &
sleep 2
npm run demo-attack
# Open dashboard
```

### Option 2: Interactive Demo (10 min)
```bash
npm start &
sleep 2
# Make individual requests in another terminal
curl http://localhost:3000/test?id=1
curl http://localhost:3000/test?id=2
curl http://localhost:3000/test?id=3
# Watch dashboard update in real-time
```

### Option 3: Custom Endpoint Demo (10 min)
```bash
npm start &
sleep 2
# Attack specific endpoint
for i in {1..5}; do
  curl http://localhost:3000/admin/users
  sleep 0.1
done
# Watch dashboard show attack on /admin/users
```

### Option 4: Full Walkthrough (15 min)
```bash
npm start                  # Show server startup
npm test                   # Show simple test
npm run demo-attack       # Show full attack demo
npm run logs              # Show log viewer
# Open dashboard          # Show analytics
```

---

## 📊 EXPECTED OUTPUT

### Attack Demo Output
```
╔═══════════════════════════════════════════════════════════╗
║       HONEYPOT SECURITY - ATTACK DEMONSTRATION             ║
╚═══════════════════════════════════════════════════════════╝

🚨 ATTACK #1: RAPID SUCCESSIVE REQUESTS
✓ Request 1: ALLOWED (200)
⚠ Request 2: RATE LIMITED (429)
🛑 Request 3: BLOCKED (403)
🛑 Request 4: BLOCKED (403)
🛑 Request 5: BLOCKED (403)

🚨 ATTACK #2: DISTRIBUTED ENDPOINT TARGETING
✓ /admin/users: ALLOWED (200)
⚠ /api/config: RATE LIMITED (429)
🛑 /database/export: BLOCKED (403)
🛑 /api/sensitive: BLOCKED (403)
🛑 /secure/data: BLOCKED (403)
🛑 /api/keys: BLOCKED (403)

[... more patterns ...]

═══ ATTACK DEMONSTRATION SUMMARY ═══

📊 Statistics:
   Total Requests:        28
   ✓ Allowed (200):       3
   ⚠ Rate Limited (429):  5
   🛑 Blocked (403):      20

🎯 Attack Patterns Demonstrated:
   1. Rapid Requests
   2. Multiple Endpoints
   3. Sustained Barrage
   4. Reconnect Attempt

🛡️ Honeypot Effectiveness:
   Block Rate: 89.3%
   Protected: 25 spam requests blocked

✅ Demonstration complete!
📂 Check logs/ at http://localhost:3000/logs.html
```

---

## 🎯 DASHBOARD URL

### Main Admin Dashboard
```
http://localhost:3000
Password: honeypot123
```

### Analytics Dashboard (FOR DEMO!)
```
http://localhost:3000/logs.html
No password needed
```

### Health Check
```
http://localhost:3000/health
```

### Mock Backend
```
http://localhost:3002
(Auto-started or: npm run server:mock)
```

---

## 📝 QUICK REFERENCE

| Command | Terminal | When |
|---------|----------|------|
| `npm start` | 1 | First (server setup) |
| `npm run demo-attack` | 2 | Second (after server running) |
| Browser: `logs.html` | Browser | During/after demo |
| `npm test` | 2 | Alternative to demo-attack |
| `npm run logs` | Any | View logs interactively |
| `npm run server:mock` | Auto | Mock backend (already running) |

---

## ✅ PRE-DEMO CHECKLIST

Before showing to judges:
- [ ] `npm start` runs without errors
- [ ] Dashboard loads at `http://localhost:3000/logs.html`
- [ ] `npm run demo-attack` completes successfully
- [ ] Attack output shows colorized text (✓, ⚠, 🛑)
- [ ] Dashboard updates with attack data
- [ ] Block rate shows 89%+ 
- [ ] Understand all 4 attack patterns
- [ ] Know answers to Q&A questions

---

## 🎉 YOU'RE READY!

Save this file and reference it during demo!

```bash
npm start              # Terminal 1
npm run demo-attack    # Terminal 2
# Open http://localhost:3000/logs.html in browser
```

**Impress your judges! 🍯**

---

*Pro Tip: Keep this file open on your second screen during demo!*
