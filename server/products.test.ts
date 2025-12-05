import { describe, it, expect } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(role: "user" | "admin" = "user"): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return { ctx };
}

describe("Products API - Authorization", () => {
  it("should not allow regular users to create products", async () => {
    const { ctx } = createAuthContext("user");
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.products.create({
        name: "Test Product",
        price: 9999,
        description: "A test product",
        stock: 10,
      });
      expect.fail("Should have thrown an error");
    } catch (error) {
      expect((error as Error).message).toContain("Unauthorized");
    }
  });

  it("should not allow regular users to delete products", async () => {
    const { ctx } = createAuthContext("user");
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.products.delete({ id: 1 });
      expect.fail("Should have thrown an error");
    } catch (error) {
      expect((error as Error).message).toContain("Unauthorized");
    }
  });

  it("should not allow regular users to update products", async () => {
    const { ctx } = createAuthContext("user");
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.products.update({
        id: 1,
        data: { name: "Updated" },
      });
      expect.fail("Should have thrown an error");
    } catch (error) {
      expect((error as Error).message).toContain("Unauthorized");
    }
  });
});

describe("Reviews API - Authorization", () => {
  it("should not allow regular users to get pending reviews", async () => {
    const { ctx } = createAuthContext("user");
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.reviews.getPending();
      expect.fail("Should have thrown an error");
    } catch (error) {
      expect((error as Error).message).toContain("Unauthorized");
    }
  });

  it("should not allow regular users to approve reviews", async () => {
    const { ctx } = createAuthContext("user");
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.reviews.approve({ id: 1 });
      expect.fail("Should have thrown an error");
    } catch (error) {
      expect((error as Error).message).toContain("Unauthorized");
    }
  });

  it("should not allow regular users to delete reviews", async () => {
    const { ctx } = createAuthContext("user");
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.reviews.delete({ id: 1 });
      expect.fail("Should have thrown an error");
    } catch (error) {
      expect((error as Error).message).toContain("Unauthorized");
    }
  });
});

describe("Tracking API - Authorization", () => {
  it("should not allow regular users to update tracking status", async () => {
    const { ctx } = createAuthContext("user");
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.tracking.updateStatus({
        orderId: 1,
        status: "shipped",
      });
      expect.fail("Should have thrown an error");
    } catch (error) {
      expect((error as Error).message).toContain("Unauthorized");
    }
  });
});

describe("Support API", () => {
  it("should return WhatsApp link for support", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.support.getWhatsAppLink();

    expect(result).toBeDefined();
    expect(result.url).toContain("wa.me");
    expect(result.phone).toBe("+55 17 99129-3260");
  });

  it("should return correct phone number format", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.support.getWhatsAppLink();

    expect(result.phone).toMatch(/^\+55 \d{2} \d{5}-\d{4}$/);
  });
});

describe("Auth API", () => {
  it("should return current user info", async () => {
    const { ctx } = createAuthContext("user");
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.me();

    expect(result).toBeDefined();
    expect(result?.id).toBe(1);
    expect(result?.email).toBe("test@example.com");
    expect(result?.role).toBe("user");
  });

  it("should return admin user info", async () => {
    const { ctx } = createAuthContext("admin");
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.me();

    expect(result).toBeDefined();
    expect(result?.role).toBe("admin");
  });
});
