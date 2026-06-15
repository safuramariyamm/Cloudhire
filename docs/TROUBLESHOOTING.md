# CloudHire — Troubleshooting & Recovery Guide

---

## Common Issues

### 1. Backend fails to start — "MongoDB connection failed"

**Symptoms:** Container exits immediately, logs show `Database connection failed`

**Fix:**
```bash
# Check MongoDB is running
docker compose ps mongodb

# Check MongoDB logs
docker compose logs mongodb

# Verify connection string in .env
grep MONGODB_URI backend/.env

# Test connection manually
docker compose exec mongodb mongosh -u admin -p <password>

# If MongoDB is healthy but backend can't connect, check network
docker compose exec backend ping mongodb
```

---

### 2. "Invalid token" or "Token expired" errors

**Symptoms:** API returns 401 on authenticated routes

**Fix:**
```bash
# Clear localStorage in browser (clears stored token)
# DevTools → Application → Local Storage → Delete all

# If bulk logout needed (e.g., secret key changed):
# Rotate JWT secret in .env — this invalidates ALL tokens
# Users will need to log in again
```

---

### 3. File upload fails — "Cannot POST /candidate/resume"

**Symptoms:** 404 or multer errors on file upload

**Fix:**
```bash
# Ensure uploads directory exists with correct permissions
docker compose exec backend ls -la /app/uploads
docker compose exec backend mkdir -p /app/uploads

# Check file size limit in .env
grep MAX_FILE_SIZE backend/.env
# Default: 5242880 (5MB)

# Check Nginx client_max_body_size (nginx.conf)
grep client_max_body_size nginx/nginx.conf
```

---

### 4. CORS errors in browser

**Symptoms:** `Access-Control-Allow-Origin` error in browser console

**Fix:**
```bash
# Check CLIENT_URL in backend .env matches frontend URL exactly
# Must include protocol and port if non-standard
CLIENT_URL=http://localhost:3000  # ✅
CLIENT_URL=localhost:3000         # ❌

# If using custom domain:
CLIENT_URL=https://app.cloudhire.com
```

---

### 5. Emails not sending

**Symptoms:** Registration/password reset emails don't arrive

**Fix:**
```bash
# Check SMTP config in .env
grep SMTP backend/.env

# Gmail: ensure "App Password" is used (not account password)
# Enable 2FA first → App Passwords → Generate

# Test email in development
# Add a log in email.ts to confirm the send attempt

# Check spam folder
# Whitelist noreply@cloudhire.com in email client
```

---

### 6. Frontend shows "Failed to fetch" / blank pages

**Symptoms:** API calls fail, browser network tab shows connection refused

**Fix:**
```bash
# Check NEXT_PUBLIC_API_URL in frontend .env.local
cat frontend/.env.local

# Verify backend is accessible from frontend container
docker compose exec frontend curl http://backend:5000/health

# Check if backend is running
docker compose ps backend
docker compose logs backend --tail=50
```

---

### 7. MongoDB disk space issues

**Symptoms:** Writes fail, logs show "no space left on device"

**Fix:**
```bash
# Check disk usage
docker compose exec mongodb du -sh /data/db

# Compact collections (run in mongosh)
docker compose exec mongodb mongosh -u admin -p <password> cloudhire --eval "db.runCommand({ compact: 'jobs' })"

# Delete old audit logs (they're capped but still check)
db.auditlogs.deleteMany({ createdAt: { $lt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) } })
```

---

### 8. High memory usage

**Symptoms:** Container OOM kills, slow responses

**Fix:**
```bash
# Check memory stats
docker stats

# Add memory limits to docker-compose.yml
services:
  backend:
    mem_limit: 512m
  mongodb:
    mem_limit: 1g

# MongoDB WiredTiger cache (default: 50% RAM)
# Add to mongod.conf:
# storage:
#   wiredTiger:
#     engineConfig:
#       cacheSizeGB: 0.5
```

---

## Recovery Procedures

### MongoDB Backup & Restore

```bash
# Backup
docker compose exec mongodb mongodump \
  --uri="mongodb://admin:<password>@localhost:27017/cloudhire?authSource=admin" \
  --out=/data/backup/$(date +%Y%m%d_%H%M%S)

# Copy backup from container
docker cp cloudhire_mongo:/data/backup ./backups/

# Restore
docker cp ./backups/20241201_120000 cloudhire_mongo:/data/restore
docker compose exec mongodb mongorestore \
  --uri="mongodb://admin:<password>@localhost:27017/cloudhire?authSource=admin" \
  /data/restore/20241201_120000/cloudhire

# Scheduled backup script (add to crontab: 0 2 * * *)
#!/bin/bash
BACKUP_DIR=/opt/cloudhire/backups
mkdir -p $BACKUP_DIR
docker compose -f /opt/cloudhire/docker-compose.yml exec -T mongodb \
  mongodump --uri="$MONGO_URI" --archive > $BACKUP_DIR/$(date +%Y%m%d).archive
# Keep only 7 days
find $BACKUP_DIR -name "*.archive" -mtime +7 -delete
```

---

### Full System Recovery

```bash
# 1. Stop everything
docker compose down

# 2. Check volumes are intact
docker volume ls | grep cloudhire

# 3. Restore MongoDB if needed (see above)

# 4. Rebuild and restart
docker compose build --no-cache
docker compose up -d

# 5. Verify health
docker compose ps
curl http://localhost:5000/health
curl http://localhost:3000

# 6. Check logs for errors
docker compose logs --tail=100
```

---

### Reset Admin Password

```bash
docker compose exec mongodb mongosh -u admin -p <password> cloudhire

# In mongosh:
const bcrypt = require('bcryptjs');
const hash = await bcrypt.hash('NewAdminPassword1', 12);
db.users.updateOne(
  { email: 'admin@cloudhire.com' },
  { $set: { password: hash, refreshTokens: [] } }
)
```

---

### Clear Redis Cache (when stale data issues arise)

```bash
docker compose exec redis redis-cli -a <redis_password> FLUSHDB
```

---

## Logging

### Log Locations
| Service | Location |
|---------|----------|
| Backend | `/app/logs/app.log` and `/app/logs/error.log` |
| Nginx | `/var/log/nginx/access.log` and `error.log` |
| MongoDB | Docker logs |

### Access Logs
```bash
# Backend application logs
docker compose exec backend tail -f /app/logs/app.log

# Error logs only
docker compose exec backend tail -f /app/logs/error.log

# All services
docker compose logs -f

# Specific service
docker compose logs -f backend --tail=200
```

---

## Performance Diagnostics

```bash
# Slow MongoDB queries — check logs
docker compose exec mongodb mongosh --eval "db.setProfilingLevel(1, { slowms: 100 })"
docker compose exec mongodb mongosh --eval "db.system.profile.find().limit(5).sort({ ts: -1 }).pretty()"

# Check index usage
docker compose exec mongodb mongosh cloudhire --eval "db.jobs.find({status:'active'}).explain('executionStats')"

# Backend response times — check Nginx logs
docker compose exec nginx grep "POST\|GET" /var/log/nginx/access.log | awk '{print $7, $10}' | sort -k2 -n | tail -20
```
