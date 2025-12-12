# OpenTelemetry notes

Example Fastify setup snippet:
```ts
import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';

const sdk = new NodeSDK({
  traceExporter: new OTLPTraceExporter({ url: process.env.OTEL_EXPORTER_OTLP_ENDPOINT }),
  instrumentations: [getNodeAutoInstrumentations()]
});
sdk.start();
```

Set OTEL_SERVICE_NAME per service and export to collector endpoint. Ensure sampling tuned (e.g., 10%) in production.



