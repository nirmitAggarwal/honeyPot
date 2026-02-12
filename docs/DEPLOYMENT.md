# Deployment Guide

## Quick Start

```bash
npm install
npm start
```

Visit: http://localhost:3000

## Production Deployment

### Prerequisites

- Node.js v14+
- npm or yarn
- HTTPS certificate (recommended)
- Backend server running

### Step 1: Prepare Configuration

Edit `config.js`:

```javascript
security: {
  adminPassword: "CHANGE_THIS_STRONG_PASSWORD"  // ⚠️ MUST CHANGE
},
server: {
  mainServerUrl: "https://your-production-api.com"  // Your actual backend
}
```

### Step 2: Install Dependencies

```bash
npm install --production
```

### Step 3: Run with Process Manager (PM2)

Install PM2:
```bash
npm install -g pm2
```

Start honeypot:
```bash
pm2 start src/server.js --name honeypot
pm2 save
pm2 startup
```

Monitor:
```bash
pm2 monit
pm2 logs honeypot
```

### Step 4: Set up Reverse Proxy

#### Nginx Configuration

```nginx
upstream honeypot {
    server localhost:3000;
    keepalive 64;
}

server {
    listen 443 ssl http2;
    server_name api.example.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    # Security headers
    add_header Strict-Transport-Security "max-age=31536000" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    
    location / {
        proxy_pass http://honeypot;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Timeouts for honeypot delay
        proxy_connect_timeout 5s;
        proxy_send_timeout 10s;
        proxy_read_timeout 10s;
    }
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name api.example.com;
    return 301 https://$server_name$request_uri;
}
```

#### Apache Configuration

```apache
<VirtualHost *:443>
    ServerName api.example.com
    
    SSLEngine on
    SSLCertificateFile /path/to/cert.pem
    SSLCertificateKeyFile /path/to/key.pem
    
    ProxyPreserveHost On
    ProxyPass / http://localhost:3000/ timeout=10
    ProxyPassReverse / http://localhost:3000/
    
    RequestHeader set X-Forwarded-Proto https
    RequestHeader set X-Forwarded-Host %{HTTP_HOST}
</VirtualHost>
```

### Step 5: Enable SSL/TLS

```bash
# Using Let's Encrypt with Certbot
sudo certbot certonly --webroot -w /var/www/html -d api.example.com
sudo certbot renew --dry-run  # Test auto-renewal
```

## Docker Deployment

### Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["node", "src/server.js"]
```

### Docker Compose

```yaml
version: '3.8'

services:
  honeypot:
    build: .
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: production
      ADMIN_PASSWORD: ${ADMIN_PASSWORD}
      MAIN_SERVER_URL: ${MAIN_SERVER_URL}
    volumes:
      - ./logs:/app/logs
    restart: always
```

### Running

```bash
docker build -t honeypot .
docker run -p 3000:3000 -e ADMIN_PASSWORD=secure honeypot
```

## Kubernetes Deployment

### Deployment YAML

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: honeypot
spec:
  replicas: 3
  selector:
    matchLabels:
      app: honeypot
  template:
    metadata:
      labels:
        app: honeypot
    spec:
      containers:
      - name: honeypot
        image: honeypot:latest
        ports:
        - containerPort: 3000
        env:
        - name: ADMIN_PASSWORD
          valueFrom:
            secretKeyRef:
              name: honeypot-secret
              key: admin-password
        - name: MAIN_SERVER_URL
          value: "http://backend:8080"
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 10
          periodSeconds: 10
        resources:
          requests:
            memory: "128Mi"
            cpu: "100m"
          limits:
            memory: "256Mi"
            cpu: "500m"
```

## Monitoring & Logging

### ELK Stack Integration

```javascript
// Add to src/server.js
const elasticsearch = require('winston-elasticsearch');

logger.add(new elasticsearch.ElasticsearchTransport({
  level: 'info',
  clientOpts: { node: 'http://elasticsearch:9200' },
  index: 'honeypot'
}));
```

### Prometheus Metrics

```javascript
const prometheus = require('prom-client');

const blockedIPs = new prometheus.Gauge({
  name: 'honeypot_blocked_ips',
  help: 'Number of currently blocked IPs'
});

app.get('/metrics', (req, res) => {
  res.set('Content-Type', prometheus.register.contentType);
  res.end(prometheus.register.metrics());
});
```

## Environment Variables

```bash
# Copy .env.example and customize
cp .env.example .env

# Or set via environment
export NODE_ENV=production
export HONEYPOT_DELAY=3000
export ADMIN_PASSWORD=secure-password
export MAIN_SERVER_URL=https://api.example.com
```

## Security Checklist

- [ ] Change admin password in config.js
- [ ] Update mainServerUrl to real backend
- [ ] Enable HTTPS at reverse proxy
- [ ] Set up firewall rules
- [ ] Enable rate limiting on admin endpoints
- [ ] Regular log rotation
- [ ] Monitor disk space for logs
- [ ] Backup blocked_ips.json regularly
- [ ] Use strong SSL/TLS configuration
- [ ] Keep Node.js dependencies updated

## Troubleshooting

### Port Already in Use

```bash
# Find process using port 3000
lsof -i :3000
# Kill process
kill -9 <pid>

# Or change port in config.js
```

### Main Server Connection Error

Check:
```bash
curl -v http://localhost:3002
netstat -tln | grep 3002
```

### High Memory Usage

```javascript
// Reduce log retention or implement cleanup
// Monitor with: pm2 monit
```

### Slow Responses

- Expected: ~3000ms + network delay
- Verify config.js delayMs setting
- Check backend server responsiveness

## Backup & Recovery

### Backup Blocked IPs

```bash
#!/bin/bash
DATE=$(date +%Y-%m-%d)
cp logs/blocked_ips.json logs/backup/blocked_ips_$DATE.json
aws s3 sync logs/backup/ s3://my-backup-bucket/honeypot/
```

### Recovery

```bash
aws s3 cp s3://my-backup-bucket/honeypot/blocked_ips_2026-02-12.json .
cp blocked_ips_2026-02-12.json logs/blocked_ips.json
# Restart honeypot
pm2 restart honeypot
```

## Performance Tuning

### For High Traffic

1. Increase threshold values
2. Reduce timeWindowMs
3. Use Redis for shared blocked IPs
4. Implement request queuing
5. Add load balancing

### Scaling

Single instance: ~100 req/sec  
Load balanced (3 instances): ~300 req/sec  
With Redis cache: ~500+ req/sec

## Cost Optimization

- Use cheaper cloud provider (AWS/GCP/Azure)
- Auto-scale based on metrics
- Archive old logs to S3/Glacier
- Use spot/preemptible instances for non-prod
