import { FastifyRequest } from "fastify";
import jwt from "jsonwebtoken";
import { log } from "../../shared/logger";

export function extractTenantId(req: FastifyRequest): string {
  // Priority: JWT claim -> header -> fallback
  let tenant = "demo-org";

  // From Authorization bearer token (if JWT and contains tenant/org)
  const auth = req.headers["authorization"];
  if (auth && auth.toLowerCase().startsWith("bearer ")) {
    const token = auth.slice(7);
    try {
      const decoded: any = jwt.decode(token);
      tenant = decoded?.org_id || decoded?.tenant_id || tenant;
    } catch (err) {
      log("warn", "tenant: jwt decode failed", { err: (err as Error).message });
    }
  }

  // Header override
  const headerTenant = req.headers["x-tenant-id"];
  if (headerTenant && typeof headerTenant === "string") {
    tenant = headerTenant;
  }

  (req as any).tenantId = tenant;
  return tenant;
}

export function attachTenantHeader(headers: Record<string, string>, tenantId: string) {
  return { ...headers, "X-Tenant-Id": tenantId };
}

