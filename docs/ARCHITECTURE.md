# ARCHITECTURE

## System Overview

```
┌─────────────────────────────────────────────────────┐
│                   Client/Attacker                   │
└────────────────────┬────────────────────────────────┘
                     │ HTTP Request
                     ▼
        ┌────────────────────────────┐
        │   Honeypot Server (3000)   │
        │  ┌──────────────────────┐  │
        │  │ IP Extraction        │  │
        │  ├──────────────────────┤  │
        │  │ Whitelist Check      │  │
        │  ├──────────────────────┤  │
        │  │ Block Check          │  │
        │  ├──────────────────────┤  │
        │  │ 3s Delay Trap        │  │
        │  ├──────────────────────┤  │
        │  │ Multiple Request     │  │
        │  │ Detection            │  │
        │  ├──────────────────────┤  │
        │  │ Request Forwarding   │  │
        │  └──────────────────────┘  │
        └────┬──────────────────┬─────┘
             │                  │
          Blocked?           Forward
             │                  │
             ▼                  ▼
         (403/429)        Main Server (3002)
```

## Request Flow

### Legitimate User Flow
```
1. GET /api/data (from 192.168.1.100)
         ↓
2. Extract IP: 192.168.1.100
         ↓
3. Check whitelist: No
         ↓
4. Check blocked list: No
         ↓
5. Add 3-second delay
         ↓
6. Track request: [{timestamp: 1}]
         ↓
7. Check multiple requests in window:
   Count = 1, Threshold = 2
         ↓
8. NOT suspicious, allow request
         ↓
9. Forward to main server
         ↓
10. Return response (200 OK)
```

### Attack Flow
```
1. GET /api/data (from 203.0.113.50)
   GET /api/data (from 203.0.113.50)  <- During delay!
   GET /api/data (from 203.0.113.50)
         ↓
2. Extract IP: 203.0.113.50
         ↓
3-4. Check whitelist & blocked: No
         ↓
5. Add 3-second delay
         ↓
6. Track requests: [{ts: 1}, {ts: 2}, {ts: 3}]
         ↓
7. Check multiple requests:
   Count = 3, Threshold = 2 ✓
         ↓
8. BLOCK! Add to blocked_ips.json
         ↓
9. Return 429 Too Many Requests
         ↓
10. Log blocked IP to honeypot.log
         ↓
11. Subsequent requests from 203.0.113.50:
    Return 403 Forbidden (still blocked)
```

## Data Structures

### Request Tracker (Memory)
```javascript
Map {
  "192.168.1.100": [1707730245000, 1707730247000],
  "203.0.113.50": [1707730255000, 1707730258000, 1707730259000],
  ...
}
```

### Blocked IPs (JSON File)
```json
{
  "203.0.113.50": {
    "ip": "203.0.113.50",
    "blockedAt": "2026-02-12T10:30:48.789Z",
    "blockUntil": "2026-02-12T11:30:48.789Z",
    "reason": "Multiple requests within honeypot delay window",
    "requestCount": 3,
    "unblocked": false
  }
}
```

## Module Breakdown

### server.js (159 lines)
- Express setup
- Route definitions
- Admin endpoints
- Request forwarding logic
- Middleware setup

### honeypot.js (150 lines)
- IP tracking (requestTracker Map)
- Delay mechanism
- Multiple request detection
- IP extraction logic

### logger.js (145 lines)
- File-based logging
- Blocked IP database (JSON)
- Statistics computation
- Block expiration handling

### config.js (42 lines)
- Centralized configuration
- Security settings
- Logging configuration
- IP whitelist

## Key Algorithms

### Multiple Request Detection
```javascript
1. Get IP from request
2. Add current timestamp to IP's array
3. Filter array to only recent timestamps:
   - Timestamp > (now - timeWindowMs)
4. If filtered count >= requestThreshold:
   - BLOCK
   - Add to blocked_ips.json
5. Else:
   - ALLOW
   - Continue to next middleware
```

### IP Blocking
```javascript
1. Check if IP exists in blocked_ips.json
2. Get blockUntil timestamp
3. If block expired (now > blockUntil):
   - Mark as unblocked
   - Allow request
4. Else:
   - Return 403 Forbidden
   - Deny request
```

## Performance Characteristics

### Time Complexity
- IP extraction: O(1)
- Whitelist check: O(n) where n = whitelist size (typically < 10)
- Blocked list check: O(1) (hash lookup)
- Request tracking: O(m log m) where m = requests in window
- Overall per-request: O(m log m) + 3000ms delay

### Space Complexity
- requestTracker: O(k × m) where k = unique IPs, m = avg requests/window
- blocked_ips.json: O(b) where b = total blocked IPs
- Typical: ~100 bytes per tracked IP

### Scalability
- 1,000 concurrentIPs: ~100 KB
- 10,000 blocked IPs: ~3 MB
- Response time: ~3005ms (mostly intentional delay)
- Requests/second: Limited by delay, design not suitable for < 4s response times

## Configuration Impact

| Setting | Impact | Default |
|---------|--------|---------|
| delayMs | Higher = catches more attacks, slower responses | 3000 |
| requestThreshold | Lower = fewer false negatives, more false positives | 2 |
| timeWindowMs | Should match delayMs | 3000 |
| blockDurationMs | Higher = longer blocks, prevents quick retry attacks | 3600000 |

## Security Considerations

1. **IP Spoofing** - Uses X-Forwarded-For (trust your proxy)
2. **Admin Access** - Password in header/query (use HTTPS)
3. **Block Bypass** - Different IPs can bypass (expected)
4. **Denial of Service** - High load testing honeypot itself (by design)
5. **Log Injection** - Ensure log rotation and size limits

## Deployment Topology

Single instance (development):
```
Client → Honeypot (3000) → Main Server (3002)
```

Load balanced (production):
```
                    ┌─  Honeypot-1 (3000)
Client → LB (443) ─┼─  Honeypot-2 (3000)
                    └─  Honeypot-3 (3000)
                           ↓
                    Shared Redis/DB
                    (blocked IPs list)
                           ↓
                    Main Server Cluster
```

## Monitoring Points

- honeypot.log - Activity and blocks
- requests.log - All requests (verbose)
- blocked_ips.json - Current blocks
- Admin API (/api/admin/stats) - Real-time stats
- Memory usage - requestTracker size
- Response times - Including delay
