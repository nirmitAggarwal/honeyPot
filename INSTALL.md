# INSTALL.md

## Installation & Quick Start

### Requirements
- Node.js v14+ 
- npm or yarn
- Git (optional)

### Installation

```bash
# Clone or download the project
cd honeyPot

# Install dependencies
npm install

# Create symlink for easier execution (optional)
npm link
```

### Quick Setup

**Terminal 1 - Mock backend server (for testing):**
```bash
npm run server:mock
```

**Terminal 2 - Honeypot server:**
```bash
npm start
```

**Terminal 3 - Test (optional):**
```bash
npm test
```

### Access Dashboard

Open browser: http://localhost:3000
- **Username:** (none required)
- **Password:** `honeypot123`

⚠️ **Note:** Change password in `config.js` before production!

## Available Scripts

```bash
npm start              # Start honeypot server
npm run dev            # Start with auto-reload (nodemon)
npm test               # Run attack simulation test
npm run server:mock    # Start mock backend server
npm run logs           # View system logs
```

## Project Structure

```
honeyPot/
├── src/
│   ├── server.js      # Main Express server
│   ├── honeypot.js    # Middleware logic
│   └── logger.js      # Logging system
├── bin/
│   ├── main-server.js # Mock backend
│   ├── test-honeypot.js
│   └── logs.js        # Log viewer
├── public/
│   └── index.html     # Admin dashboard
├── docs/
│   ├── API.md         # API documentation
│   ├── CONFIG.md      # Configuration guide
│   ├── ARCHITECTURE.md
│   └── DEPLOYMENT.md
├── examples/
│   └── simple-server.js
├── config.js          # Configuration file
├── package.json
└── README.md
```

## Configuration

Edit `config.js` to customize:

```javascript
// Change THESE before production:
security: {
  adminPassword: "honeypot123"  // ⚠️ Change this!
},
server: {
  mainServerUrl: "http://localhost:3002"  // Point to your backend
}
```

See `docs/CONFIG.md` for all options.

## Testing the Honeypot

### Simple Test
```bash
# Single request (should pass)
curl http://localhost:3000/health

# Simulate attack (rapid requests)
npm test
```

### View Logs
```bash
# Activity log
npm run logs honeypot

# Request log  
npm run logs requests

# Blocked IPs
npm run logs blocked
```

## Troubleshooting

### Port 3000 Already in Use
```javascript
// Edit config.js
server: {
  port: 8080  // Change to different port
}
```

### Admin Password Wrong
Check `config.js` security.adminPassword (default: `honeypot123`)

### Backend Not Responding
Ensure backend server is running on port 3002:
```bash
npm run server:mock  # In separate terminal
```

### Import/Require Errors  
Verify all files are in correct locations:
- ✓ `src/server.js`
- ✓ `src/honeypot.js`
- ✓ `src/logger.js`
- ✓ `bin/*.js`

If errors persist:
```bash
rm -rf node_modules
npm install
```

## Next Steps

1. **Read README.md** for overview
2. **Check docs/CONFIG.md** to customize settings
3. **Review docs/API.md** for API endpoints
4. **See docs/DEPLOYMENT.md** for production setup

## Getting Help

- Check logs in `logs/` directory
- Review code comments in `src/`
- Read documentation in `docs/` folder
- Check `examples/` for usage patterns

---

Ready to go! Start with `npm start` 🍯
