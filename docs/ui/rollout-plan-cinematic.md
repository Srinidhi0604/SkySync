# Dark Cinematic UI - Progressive Rollout & Rollback Plan

## Overview
This document outlines the safe, zero-downtime rollout strategy for the new dark cinematic UI while maintaining complete backend compatibility.

## Prerequisites
- ✅ All CI checks pass (lint, unit, contract, E2E)
- ✅ Feature flag `FEATURE_FLAG_NEW_UI` implemented and tested
- ✅ Mock server validated against production API contracts
- ✅ Health checks defined and tested

## Rollout Strategy: Canary Deployment

### Phase 1: Internal Testing (0% → 5%)
**Duration**: 1-2 days

1. Deploy new UI to staging environment
2. Enable `FEATURE_FLAG_NEW_UI=true` for internal team only (via localStorage or user role)
3. Monitor:
   - Error rates (Sentry)
   - Page load times
   - API call success rates
   - User feedback

**Rollback Trigger**: Any critical error or >5% error rate increase

---

### Phase 2: Beta Users (5% → 25%)
**Duration**: 3-5 days

1. Enable feature flag for beta user group (identified by email domain or user role)
2. Monitor same metrics as Phase 1
3. Collect user feedback via in-app surveys

**Rollback Trigger**: 
- Error rate >3%
- User complaints >10%
- Performance degradation >20%

---

### Phase 3: Gradual Rollout (25% → 50% → 100%)
**Duration**: 1-2 weeks

1. Increase traffic percentage weekly:
   - Week 1: 25% → 50%
   - Week 2: 50% → 75%
   - Week 3: 75% → 100%

2. Monitor continuously:
   - Error rates
   - API latency
   - User engagement metrics
   - Conversion rates (bookings)

**Rollback Trigger**: Any metric degradation >10%

---

## Reverse Proxy Configuration (Nginx Example)

```nginx
# Canary routing based on cookie or header
map $cookie_ui_version $ui_backend {
    default "legacy";
    "cinematic" "new";
}

# Or based on percentage (using hash of user IP)
map $remote_addr $ui_backend {
    default "legacy";
    ~^.*$ "new"; # Replace with actual percentage logic
}

server {
    listen 80;
    server_name app.skysync.io;

    location / {
        if ($ui_backend = "new") {
            proxy_pass http://new-ui-backend:8080;
        }
        proxy_pass http://legacy-ui-backend:8080;
    }
}
```

## Feature Flag Implementation

### Runtime Toggle (localStorage)
```javascript
// Enable new UI
localStorage.setItem('FEATURE_FLAG_NEW_UI', 'true');
window.location.reload();

// Disable (rollback)
localStorage.setItem('FEATURE_FLAG_NEW_UI', 'false');
window.location.reload();
```

### Environment Variable (Build-time)
```bash
# .env.production
VITE_API_BASE=https://api.skysync.io
FEATURE_FLAG_NEW_UI=true
```

### User Role-Based (Backend-driven)
```typescript
// In apiClient.getMe(), check user.role
if (user.role === 'platform_admin' || user.role === 'beta_tester') {
  return FEATURE_FLAG_NEW_UI = true;
}
```

---

## Health Checks

### Page Load Health Check
```bash
#!/bin/bash
# health-check-page-load.sh

URL="https://app.skysync.io"
TIMEOUT=5

response=$(curl -s -o /dev/null -w "%{http_code}" --max-time $TIMEOUT "$URL")

if [ "$response" -eq 200 ]; then
  echo "✅ Page load healthy"
  exit 0
else
  echo "❌ Page load failed: HTTP $response"
  exit 1
fi
```

### Search Smoke Test
```bash
#!/bin/bash
# health-check-search.sh

API_BASE="${API_BASE:-http://localhost:8080}"
ORIGIN="BLR"
DEST="LHR"

response=$(curl -s -o /dev/null -w "%{http_code}" \
  --max-time 5 \
  "$API_BASE/api/availability?origin=$ORIGIN&destination=$DEST")

if [ "$response" -eq 200 ]; then
  echo "✅ Search endpoint healthy"
  exit 0
else
  echo "❌ Search endpoint failed: HTTP $response"
  exit 1
fi
```

### Booking Smoke Test
```bash
#!/bin/bash
# health-check-booking.sh

API_BASE="${API_BASE:-http://localhost:8080}"
IDEMPOTENCY_KEY="health-check-$(date +%s)"

response=$(curl -s -o /dev/null -w "%{http_code}" \
  -X POST \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: $IDEMPOTENCY_KEY" \
  --max-time 5 \
  -d '{"flight_id":"test","airline_id":"ALPHA","amount_kg":100}' \
  "$API_BASE/api/bookings")

if [ "$response" -eq 201 ] || [ "$response" -eq 200 ]; then
  echo "✅ Booking endpoint healthy"
  exit 0
else
  echo "❌ Booking endpoint failed: HTTP $response"
  exit 1
fi
```

---

## Rollback Procedures

### Instant Rollback (Feature Flag)
```bash
# Option 1: Disable via environment variable
export FEATURE_FLAG_NEW_UI=false
# Redeploy frontend

# Option 2: Reverse proxy routing
# Update Nginx config to route 100% to legacy
# Reload: nginx -s reload
```

### Full Rollback (Revert Deployment)
```bash
# 1. Revert to previous frontend build
git revert <commit-hash>
npm run frontend:build

# 2. Deploy previous bundle
# (Follow your deployment process)

# 3. Verify rollback
curl -I https://app.skysync.io
```

### Verification Steps
1. ✅ Legacy UI loads at root URL
2. ✅ All API endpoints respond correctly
3. ✅ No console errors in browser
4. ✅ Health checks pass
5. ✅ User can complete booking flow

---

## Monitoring & Alerts

### Key Metrics to Monitor
- **Error Rate**: <1% (alert if >2%)
- **Page Load Time**: <2s (alert if >5s)
- **API Success Rate**: >99% (alert if <95%)
- **Booking Conversion**: Baseline ±10% (alert if outside)

### Sentry Alerts
```javascript
// Example: Alert on error spike
Sentry.init({
  dsn: 'YOUR_DSN',
  environment: 'production',
  beforeSend(event) {
    // Tag with UI version
    event.tags = {
      ...event.tags,
      ui_version: FEATURE_FLAG_NEW_UI ? 'cinematic' : 'legacy',
    };
    return event;
  },
});
```

### Grafana Dashboard Queries
```promql
# Error rate by UI version
sum(rate(http_requests_total{status=~"5..",ui_version="cinematic"}[5m]))
/
sum(rate(http_requests_total{ui_version="cinematic"}[5m]))

# Page load time p95
histogram_quantile(0.95, 
  rate(page_load_duration_bucket{ui_version="cinematic"}[5m])
)
```

---

## Communication Plan

### Internal Team
- **Slack Channel**: `#ui-rollout`
- **Daily Updates**: Progress, metrics, issues

### Beta Users
- **Email**: "You're part of our beta program"
- **In-App Banner**: "New UI experience - give feedback"

### General Users
- **Announcement**: After 50% rollout success
- **Support**: Link to feedback form

---

## Success Criteria

✅ **Phase 1 Complete When:**
- Zero critical errors for 48 hours
- All health checks pass
- Internal team approval

✅ **Phase 2 Complete When:**
- Error rate <1%
- Beta user satisfaction >80%
- Performance metrics within baseline

✅ **Phase 3 Complete When:**
- 100% traffic on new UI
- Error rate <0.5%
- User engagement maintained or improved
- Booking conversion maintained or improved

---

## Emergency Contacts

- **On-Call Engineer**: [Contact Info]
- **Product Owner**: [Contact Info]
- **DevOps Lead**: [Contact Info]

---

## Post-Rollout

1. **Monitor for 1 week** after 100% rollout
2. **Collect user feedback** via surveys
3. **Document learnings** for future rollouts
4. **Deprecate legacy UI** after 30 days (if successful)

