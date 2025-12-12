# HA guidance

## Postgres
- Use managed HA (Aurora PG, Cloud SQL) or Patroni with etcd/consul.
- Configure primary + read replicas; point reads (search, reports) to replicas via connection string.
- Add PgBouncer in transaction pooling mode for connection surge control.
- Backups: PITR enabled; daily snapshots; test restore monthly.
- Sample PgBouncer entry:
  ```
  [databases]
  cargos = host=postgres-primary port=5432 pool_mode=transaction auth_user=pgbouncer
  ```

## Redis
- Use Redis Cluster or managed (Elasticache/MemoryStore). Enable TLS + AUTH.
- Configure replicas with automatic failover; set eviction policy `allkeys-lru` only if necessary.
- Separate DB index for locks vs cache; set key TTLs.

## Autoscaling
- HPAs included; consider KEDA with RabbitMQ queue length as a custom metric.
- For connector backlog, scale booking/aggregator consumers based on `rabbitmq_queue_messages_ready`.

