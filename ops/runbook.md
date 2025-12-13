# SkySync Operations Runbook

This document covers common operational issues and their solutions for the SkySync platform.

## Airline Connector Issues

**Problem**: Bookings are being rejected and the aggregator stops processing new capacity updates.

**Symptoms**:
- Booking requests fail
- New flight capacity doesn't appear in search results
- System logs show connector timeout errors

**Solution**:
1. Check the health of connector services (usually running on ports 3006-3008)
2. Verify network connectivity to airline APIs
3. Check for high error rates in connector logs
4. If there's a backlog, consider scaling up the connector pods
5. Drain and retry failed messages if needed

## Message Queue Backlog

**Problem**: RabbitMQ queues are building up with unprocessed messages.

**Symptoms**:
- `rabbitmq_queue_messages_ready` metric is increasing
- System performance degrades
- New bookings take longer to process

**Solution**:
1. Scale up consumer services (ledger, reconciliation)
2. Check if any consumer pods are failing health checks
3. Monitor publisher confirms to ensure messages are being sent properly
4. Only purge dead-letter queues as a last resort - investigate root cause first

## Stuck Bookings

**Problem**: Booking requests appear to hang and never complete.

**Symptoms**:
- Frontend shows loading indefinitely
- Redis shows lingering lock keys
- No booking confirmation received

**Solution**:
1. Check Redis for keys matching `lock:*` pattern
2. Delete any locks that have exceeded their TTL (usually 5 minutes)
3. Verify airline connector responses are coming back
4. Check booking service logs for errors
5. Restart booking service pods if they're stuck

## Search vs Actual Capacity Mismatch

**Problem**: Search results show different capacity than what's actually available.

**Symptoms**:
- Customers can see flights in search but booking fails
- Reconciliation reports show discrepancies

**Solution**:
1. Run a manual reconciliation: `curl http://reconciliation:3010/reconciliation/run`
2. Check the generated CSV files in `/data/recon/`
3. Compare with actual airline capacity feeds
4. Update the aggregator service configuration if needed

## Audit Log Export

**Problem**: Need to extract audit logs for compliance or debugging.

**Solution**:
1. Run the export script: `services/ledger/scripts/export-audit.sh /data/audit.log`
2. Validate the signature on the exported file
3. Store the export securely according to your compliance requirements

## General Monitoring

Always check these when troubleshooting:
- Service health endpoints (`GET /healthz`)
- Prometheus metrics (`GET /metrics`)
- Container logs via kubectl
- Database connection counts
- Redis memory usage
- Message queue depths



