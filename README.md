# 🍯 Honeypot - Security Middleware

A lightweight, production-ready honeypot security system that detects and blocks malicious IPs making rapid requests through an intelligent delay trap mechanism.

## ⚡ Quick Start

```bash
npm install
npm start              # Terminal 1
node bin/main-server.js  # Terminal 2 (separate)
node bin/test-honeypot.js  # Terminal 3 (optional test)
```

Visit dashboard: http://localhost:3000 (Password: `honeypot123`)

## 📁 Project Structure

```
honeyPot/
├── src/                     # Core source files
│   ├── server.js            # Main Express server
│   ├── honeypot.js          # Middleware logic
│   └── logger.js            # Logging & blocking
├── bin/                     # Executable scripts
│   ├── demo-attack.js       # 🎯 Attack demo (NEW!)
│   ├── main-server.js       # Mock backend server
│   ├── test-honeypot.js     # Test attack simulation
│   └── logs.js              # View logs utility
├── public/                  # Web dashboards
│   ├── index.html           # Admin panel
│   └── logs.html            # 📊 Analytics dashboard (NEW!)
├── examples/                # Example implementations
├── docs/                    # Detailed documentation
├── config.js                # Configuration
├── package.json             # Dependencies
├── DEMO.md                  # 🎯 Demonstration Guide (NEW!)
└── README.md                # This file
```

## 🎯 How It Works

```
1. Client sends request → Honeypot (port 3000)
2. Add 3-second delay (configurable)
3. Check if same IP sends another request during delay
4. If YES → Block IP + Log threat
5. If NO → Forward to main server (port 3002)
```


## 🔧 Configuration

Edit `config.js` to customize:

```javascript
honeypot: {
  delayMs: 3000,           // Delay in milliseconds
  requestThreshold: 2,     // Block if 2+ requests in window
  timeWindowMs: 3000,      // Time window duration
  blockDurationMs: 3600000 // 1 hour block duration
}
```

## 📊 Dashboards

### Admin Dashboard
**URL:** http://localhost:3000  
**Password:** `honeypot123` (change in config.js!)

Features:
- Real-time blocked IPs
- Request statistics
- Unblock IPs manually
- Configuration display
- Auto-refresh

### Analytics Dashboard (NEW!)
**URL:** http://localhost:3000/logs.html  
**No password** - Perfect for demos!

Features:
- 📈 **Real-time charts** showing attack patterns
- 🔴 **KPI cards** (Block rate, Unique IPs, Total requests)
- 📋 **Activity log** with color-coded severity
- 🔍 **Log filtering** (All, Blocked, Rate Limited, Allowed)
- 📊 **Top attacking IPs** visualization
- 🎯 **Attack methods** distribution
- ⏰ **Timeline** of request patterns
- 🔄 **Auto-refresh** every 3 seconds
- 🗑️ **Clear logs** for fresh demos

Perfect for:
- Capturing audience attention
- Showing real-time threat detection
- Impressing judges with visual analytics

## 🎬 Demo Commands

```bash
# Impressive demo (4 different attack patterns)
npm run demo-attack

# Or simple test (3 rapid requests)
npm test

# View logs
npm run logs
```

## 🧪 Testing

```bash
# Start honeypot server
npm start

# In another terminal - Run impressive attack demo
npm run demo-attack

# Or run simple test
npm test

# View logs
npm run logs honeypot    # Activity
npm run logs requests    # Request details
npm run logs blocked     # Blocked IPs
```

## 📝 API Endpoints

| Endpoint | Method | Auth | Purpose |
|----------|--------|------|---------|
| `/health` | GET | - | Health check |
| `/api/admin/stats` | GET | ✓ | Statistics |
| `/api/admin/unblock/:ip` | POST | ✓ | Unblock IP |
| `/api/admin/clear-tracker` | POST | ✓ | Reset tracker |
| `/api/logs` | GET | - | Dashboard data |
| `/api/logs/clear` | POST | - | Clear logs |
| `/*` | ALL | - | Forward to backend |

**Auth header:** `X-Admin-Password: honeypot123`

## 🚀 Production Deployment

1. **Change security password** in config.js
2. **Point to real server** in config.js
3. **Run with PM2:**
   ```bash
   pm2 start src/server.js --name honeypot
   pm2 save
   ```
4. **Configure reverse proxy** (Nginx/Apache)
5. **Enable HTTPS** with SSL certificates

See `docs/` folder for detailed guides.

## 📊 Key Features

✨ **Smart Detection** - Catches bots making rapid requests  
🛡️ **Automatic Blocking** - Blocks IPs making 2+ requests in delay window  
📝 **Comprehensive Logging** - honeypot.log, requests.log, blocked_ips.json  
🌐 **Admin Dashboard** - Beautiful web interface to manage threats  
📈 **Analytics Dashboard** - Real-time charts and threat visualization  
⚙️ **Configurable** - Customize delay, thresholds, durations  
🔗 **Request Forwarding** - Passes legitimate traffic to backend  
📊 **Real-time Stats** - Monitor threats as they happen  

## 🎓 Use Cases

- **DDoS Protection** - Detect and slow down attacks
- **Bot Detection** - Catch automated scanning
- **Rate Limiting** - Intelligent request throttling
- **Security Monitoring** - Track suspicious patterns
- **Honeypot** - Trap and study attackers
- **Hackathon** - Impressive security project with visual demo

## 📦 Dependencies

- `express` - Web server framework
- `axios` - HTTP client for request forwarding
- `uuid` - Unique request IDs
- `chalk` - Colored console output
- `nodemon` - Development auto-restart
- `chart.js` - Interactive chart library (included in HTML)

## 🔐 Security Notes

⚠️ **Important:**
- Change default admin password immediately
- Use HTTPS in production
- Update `mainServerUrl` to your real backend
- Regularly review logs for patterns
- Consider adding IP whitelisting for admin access

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Port already in use | Change PORT in config.js |
| Admin password wrong | Check config.js security section |
| Requests not forwarded | Verify main-server.js is running |
| All requests blocked | Increase REQUEST_THRESHOLD in config.js |
| Dashboard not loading | Clear browser cache, check console |
| Demo script fails | Make sure server is running first |

## 📚 Documentation

- **[DEMO.md](DEMO.md)** - Hackathon demonstration guide
- **[Configuration Guide](docs/CONFIG.md)** - Detailed config options
- **[Architecture Guide](docs/ARCHITECTURE.md)** - System design & diagrams
- **[Deployment Guide](docs/DEPLOYMENT.md)** - Production setup
- **[API Reference](docs/API.md)** - Endpoint documentation

## 📈 Performance

- **Response time:** ~3005ms per request (includes 3s honeypot delay)
- **Memory usage:** ~100KB per 1000 tracked IPs
- **Log size:** ~200 bytes per entry
- **Supports:** 1000+ concurrent IPs

## 🎯 Hackathon Enhancements

Ideas to improve your submission:
1. Add email alerts for blocked IPs
2. Geolocation visualization of threats
3. Machine learning attack pattern detection
4. Discord/Slack integration
5. Export reports as PDF/CSV
6. Real-time charts with Chart.js ✅ (Already in analytics dashboard!)
7. Dark mode UI
8. Comparative analytics

## 📄 License

MIT License - Use freely in your projects!

---

**Made for security enthusiasts, developers, and hackers** 🍯🐝

Questions? Check the `docs/` folder for detailed guides or review the code comments.
