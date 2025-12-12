# CargoShare Runbook (abridged)

## Connector down
- Symptom: booking rejects, aggregator ingest stalls.
- Actions: check `connector-stub` / real connector health; drain retry queue; raise HPA if backlog high.

## RabbitMQ backlog
- Symptom: rising `rabbitmq_queue_messages_ready`.
- Actions: scale consumers (ledger, settlement/recon if subscribed), purge dead-letter queues cautiously, verify publisher confirms.

## Booking hangs
- Symptom: client waits, Redis locks remain.
- Actions: inspect Redis keys `lock:*`, delete stale locks if TTL expired; verify connector responses; watch booking service logs.

## Capacity/search mismatch
- Run reconciliation ad-hoc: `curl http://reconciliation:3010/reconciliation/run` and inspect `/data/recon/*.csv`.

## Audit export
- Run `services/ledger/scripts/export-audit.sh /data/audit.log` then validate signature.



