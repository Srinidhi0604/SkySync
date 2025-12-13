import { extractTenantId } from "../../services/api-gateway/src/tenant.middleware";

function mockReq(headers: Record<string, string>) {
  return { headers } as any;
}

describe("tenant.middleware", () => {
  it("prefers header over default", () => {
    const req = mockReq({ "x-tenant-id": "acme" });
    const t = extractTenantId(req);
    expect(t).toBe("acme");
    expect((req as any).tenantId).toBe("acme");
  });

  it("falls back to demo-org", () => {
    const req = mockReq({});
    const t = extractTenantId(req);
    expect(t).toBe("demo-org");
  });
});

