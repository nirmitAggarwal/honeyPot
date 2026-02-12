# API Reference

## Overview

The honeypot provides two types of endpoints:
- **Public endpoints** - For normal traffic
- **Admin endpoints** - For management (requires authentication)

## Authentication

Admin endpoints require one of:

**Header:**
```bash
curl -H "X-Admin-Password: honeypot123" http://localhost:3000/api/admin/stats
```

**Query Parameter:**
```bash
curl http://localhost:3000/api/admin/stats?password=honeypot123
```

## Endpoints

### GET /health
Health check endpoint (no auth required)

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2026-02-12T10:30:00.000Z"
}
```

**Example:**
```bash
curl http://localhost:3000/health
```

---

### GET /api/admin/stats
Get system statistics and blocked IPs (auth required)

**Response:**
```json
{
  "honeypotStats": {
    "delayMs": 3000,
    "requestThreshold": 2,
    "timeWindowMs": 3000
  },
  "blockedIPs": {
    "192.168.1.100": {
      "ip": "192.168.1.100",
      "blockedAt": "2026-02-12T10:30:00.000Z",
      "blockUntil": "2026-02-12T11:30:00.000Z",
      "reason": "Multiple requests within honeypot delay window",
      "requestCount": 3,
      "unblocked": false
    }
  },
  "totalBlocked": 5,
  "activelyBlocked": 3,
  "trackedIPs": {
    "trackedIPs": 2,
    "ips": [
      {
        "ip": "203.0.113.50",
        "requestCount": 2,
        "lastRequest": "2026-02-12T10:35:30.000Z"
      }
    ]
  }
}
```

**Example:**
```bash
curl -H "X-Admin-Password: honeypot123" http://localhost:3000/api/admin/stats
```

---

### POST /api/admin/unblock/:ip
Manually unblock an IP address (auth required)

**Parameters:**
- `ip` (path) - IP address to unblock

**Response:**
```json
{
  "status": "success",
  "message": "IP 192.168.1.100 has been unblocked",
  "timestamp": "2026-02-12T10:30:00.000Z"
}
```

**Error Response:**
```json
{
  "status": "error",
  "message": "IP 192.168.1.100 was not found in blocked list"
}
```

**Example:**
```bash
curl -X POST -H "X-Admin-Password: honeypot123" \
  http://localhost:3000/api/admin/unblock/192.168.1.100
```

---

### POST /api/admin/clear-tracker
Clear the request tracker (auth required)

**Response:**
```json
{
  "status": "success",
  "message": "Tracker cleared",
  "timestamp": "2026-02-12T10:30:00.000Z"
}
```

**Example:**
```bash
curl -X POST -H "X-Admin-Password: honeypot123" \
  http://localhost:3000/api/admin/clear-tracker
```

---

### * (All Other Routes)
Forward to main server (auth not required)

The honeypot middleware intercepts all other requests:it

1. Applies honeypot delay
2. Checks for rapid requests
3. Forwards to configured main server or returns mock response

**Flow:**
```
GET /api/data
  → 3 second delay
  → Check if multiple requests from same IP
  → Forward to http://localhost:3002/api/data
  → Return response to client
```

## Response Status Codes

| Code | Meaning | Cause |
|------|---------|-------|
| 200 | OK | Legitimate request, forwarded successfully |
| 403 | Forbidden | IP is currently blocked |
| 429 | Too Many Requests | Multiple requests detected in delay window |
| 500 | Server Error | Internal error (check logs) |
| 401 | Unauthorized | Admin endpoint without valid password |

## Examples

### JavaScript/Node.js

```javascript
const axios = require("axios");

// Check stats
const stats = await axios.get("http://localhost:3000/api/admin/stats", {
  headers: { "X-Admin-Password": "honeypot123" }
});
console.log(stats.data);

// Unblock IP
await axios.post(
  "http://localhost:3000/api/admin/unblock/192.168.1.100",
  {},
  { headers: { "X-Admin-Password": "honeypot123" } }
);
```

### Python

```python
import requests

headers = {"X-Admin-Password": "honeypot123"}

# Get stats
response = requests.get("http://localhost:3000/api/admin/stats", headers=headers)
print(response.json())

# Unblock IP
requests.post(
    "http://localhost:3000/api/admin/unblock/192.168.1.100",
    headers=headers
)
```

### cURL

```bash
# Health check
curl http://localhost:3000/health

# Get stats
curl -H "X-Admin-Password: honeypot123" \
  http://localhost:3000/api/admin/stats

# Unblock IP
curl -X POST \
  -H "X-Admin-Password: honeypot123" \
  http://localhost:3000/api/admin/unblock/192.168.1.100

# Clear tracker
curl -X POST \
  -H "X-Admin-Password: honeypot123" \
  http://localhost:3000/api/admin/clear-tracker
```

## Rate Limiting

Admin endpoints have no built-in rate limiting. Consider adding:

```javascript
const rateLimit = require("express-rate-limit");

const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 100,                   // 100 requests per window
  message: "Too many admin requests"
});

app.use("/api/admin/", adminLimiter);
```

## Error Handling

All responses include consistent error format:

```json
{
  "status": "error",
  "message": "Description of error",
  "timestamp": "2026-02-12T10:30:00.000Z"
}
```

When main server is unavailable, a mock response is returned automatically.
