# Configuration Guide

All configuration is in `config.js`. Edit this file to customize honeypot behavior.

## Honeypot Settings

```javascript
honeypot: {
  delayMs: 3000,           // Delay in milliseconds (default: 3s)
  requestThreshold: 2,     // Number of requests to trigger block
  timeWindowMs: 3000,      // Time window to track requests
  blockDurationMs: 3600000 // Block duration (default: 1 hour)
}
```

### How It Works:
1. First request arrives → Add delay
2. If another request from same IP arrives during delay → Request count increases
3. If request count >= threshold → Block the IP
4. IP remains blocked for blockDurationMs

## Server Settings

```javascript
server: {
  port: 3000,                                    // Honeypot port
  honeypotPort: 3001,                            // (optional)
  mainServerUrl: "http://localhost:3002"         // Backend server
}
```

## Security Settings

```javascript
security: {
  enableAdminDashboard: true,
  adminPath: "/admin",
  adminPassword: "honeypot123"   // ⚠️ CHANGE THIS!
}
```

## Logging Settings

```javascript
logging: {
  enableConsole: true,      // Log to console
  enableFile: true,         // Log to files
  logDir: "./logs",         // Log directory
  maxLogSize: 10 * 1024 * 1024,
  retentionDays: 30
}
```

## IP Whitelist

```javascript
whitelist: [
  "127.0.0.1",      // localhost
  "::1",            // localhost (IPv6)
  "localhost"
]
```

Add your trusted IPs here to bypass honeypot.

## Configuration Tuning

### For High-Security (Sensitive)
```javascript
honeypot: {
  delayMs: 1000,
  requestThreshold: 1,
  timeWindowMs: 1000,
  blockDurationMs: 7200000  // 2 hours
}
```

### For Relaxed (Lenient) Environments
```javascript
honeypot: {
  delayMs: 5000,
  requestThreshold: 5,
  timeWindowMs: 5000,
  blockDurationMs: 1800000  // 30 minutes
}
```

### For Testing
```javascript
honeypot: {
  delayMs: 100,        // Fast feedback
  requestThreshold: 2,
  timeWindowMs: 100,
  blockDurationMs: 10000  // 10 seconds
}
```

## Environment-Specific Settings

You can load config from environment variables:

```javascript
process.env.HONEYPOT_DELAY || 3000
process.env.ADMIN_PASSWORD || "honeypot123"
process.env.MAIN_SERVER_URL || "http://localhost:3002"
```

## Production Recommendations

1. **Change admin password** immediately
2. **Update mainServerUrl** to point to real backend
3. **Increase blockDurationMs** to longer periods
4. **Adjust thresholds** based on traffic patterns
5. **Add trusted IPs** to whitelist
6. **Enable HTTPS** at reverse proxy level
7. **Monitor logs** regularly

## Common Configuration Issues

| Problem | Solution |
|---------|----------|
| Too many false positives | Increase delayMs or requestThreshold |
| Bots not being caught | Decrease delayMs or requestThreshold |
| IPs unblocking too fast | Increase blockDurationMs |
| Admin password not working | Check config.js security section |
