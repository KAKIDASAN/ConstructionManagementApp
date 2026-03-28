import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import { COOKIE_NAME } from "../shared/const";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

// Mock db module
vi.mock("./db", () => ({
  updateUserRole: vi.fn().mockResolvedValue(undefined),
  getUserById: vi.fn().mockResolvedValue({ id: 1, name: "Test User", role: "house_owner" }),
  getProjectsByUser: vi.fn().mockResolvedValue([]),
  getAllProjects: vi.fn().mockResolvedValue([]),
  getProjectById: vi.fn().mockResolvedValue({ id: 1, name: "Test Project" }),
  createProject: vi.fn().mockResolvedValue({ id: 1 }),
  updateProject: vi.fn().mockResolvedValue(undefined),
  deleteProject: vi.fn().mockResolvedValue(undefined),
  getAllWorkerProfiles: vi.fn().mockResolvedValue([]),
  getWorkerProfileByUserId: vi.fn().mockResolvedValue(null),
  upsertWorkerProfile: vi.fn().mockResolvedValue({ success: true }),
  deleteWorkerProfile: vi.fn().mockResolvedValue(undefined),
  getAllSupplierProfiles: vi.fn().mockResolvedValue([]),
  getSupplierProfileByUserId: vi.fn().mockResolvedValue(null),
  upsertSupplierProfile: vi.fn().mockResolvedValue({ success: true }),
  deleteSupplierProfile: vi.fn().mockResolvedValue(undefined),
  getOpenJobs: vi.fn().mockResolvedValue([]),
  getJobsByProject: vi.fn().mockResolvedValue([]),
  getJobsByWorker: vi.fn().mockResolvedValue([]),
  getJobsByPoster: vi.fn().mockResolvedValue([]),
  createJob: vi.fn().mockResolvedValue({ id: 1 }),
  updateJob: vi.fn().mockResolvedValue(undefined),
  deleteJob: vi.fn().mockResolvedValue(undefined),
  getOrdersByUser: vi.fn().mockResolvedValue([]),
  getOrdersBySupplier: vi.fn().mockResolvedValue([]),
  createOrder: vi.fn().mockResolvedValue({ id: 1 }),
  updateOrder: vi.fn().mockResolvedValue(undefined),
  deleteOrder: vi.fn().mockResolvedValue(undefined),
  getConversationPartners: vi.fn().mockResolvedValue([]),
  getConversation: vi.fn().mockResolvedValue([]),
  markMessagesRead: vi.fn().mockResolvedValue(undefined),
  createMessage: vi.fn().mockResolvedValue({ id: 1 }),
  getFilesByUser: vi.fn().mockResolvedValue([]),
  getFilesByProject: vi.fn().mockResolvedValue([]),
  createFile: vi.fn().mockResolvedValue({ id: 1 }),
  deleteFile: vi.fn().mockResolvedValue(undefined),
  createDesign: vi.fn().mockResolvedValue({ id: 1 }),
  getDesignsByUser: vi.fn().mockResolvedValue([]),
  deleteDesign: vi.fn().mockResolvedValue(undefined),
  createCostEstimate: vi.fn().mockResolvedValue({ id: 1 }),
  getCostEstimatesByUser: vi.fn().mockResolvedValue([]),
  deleteCostEstimate: vi.fn().mockResolvedValue(undefined),
  getDashboardStats: vi.fn().mockResolvedValue({ projects: 0, workers: 0, jobs: 0, orders: 0 }),
  getAdminStats: vi.fn().mockResolvedValue({ users: 5, projects: 3, workers: 2, suppliers: 1, jobs: 4, orders: 2 }),
  getAllUsers: vi.fn().mockResolvedValue([{ id: 1, name: "Admin", role: "admin" }]),
}));

// Mock LLM
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn().mockResolvedValue({
    choices: [{ message: { content: JSON.stringify({
      title: "Modern 3BHK House",
      description: "A modern 3-bedroom house design with open floor plan.",
      features: ["Open kitchen", "Large windows", "Balcony"],
      materials: ["Concrete", "Glass", "Steel"],
      estimatedCost: "5000000",
      style: "Modern Minimalist"
    }) } }],
  }),
}));

// Mock image generation
vi.mock("./_core/imageGeneration", () => ({
  generateImage: vi.fn().mockResolvedValue({ url: "https://cdn.example.com/generated.png" }),
}));

// Mock storage
vi.mock("./storage", () => ({
  storagePut: vi.fn().mockResolvedValue({ url: "https://cdn.example.com/file.png", key: "test-key" }),
}));

function createMockContext(overrides?: Partial<AuthenticatedUser>): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user-open-id",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
    ...overrides,
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

// ─── Auth Router Tests ──────────────────────────────────────────────
describe("auth", () => {
  it("me returns null for unauthenticated user", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.me();
    expect(result).toBeNull();
  });

  it("me returns user for authenticated user", async () => {
    const ctx = createMockContext({ name: "John Doe" });
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.me();
    expect(result).toBeDefined();
    expect(result?.name).toBe("John Doe");
  });

  it("logout clears cookie and returns success", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result).toEqual({ success: true });
    expect(ctx.res.clearCookie).toHaveBeenCalledWith(
      COOKIE_NAME,
      expect.objectContaining({ maxAge: -1 })
    );
  });

  it("setRole updates user role", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.setRole({ role: "house_owner" });
    expect(result).toEqual({ success: true });
  });

  it("setRole rejects invalid role", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.auth.setRole({ role: "invalid" as any })).rejects.toThrow();
  });
});

// ─── Projects Router Tests ──────────────────────────────────────────
describe("projects", () => {
  it("list returns user projects", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.projects.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("create requires name", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.projects.create({ name: "" } as any)).rejects.toThrow();
  });

  it("create project with valid data", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.projects.create({
      name: "My House Project",
      description: "A 3BHK house",
      budget: "5000000",
      location: "Mumbai",
    });
    expect(result).toBeDefined();
  });

  it("requires auth for listing", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.projects.list()).rejects.toThrow();
  });
});

// ─── Workers Router Tests ────────────────────────────────────────────
describe("workers", () => {
  it("listAll returns all workers", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.workers.listAll();
    expect(Array.isArray(result)).toBe(true);
  });

  it("upsertProfile requires skill", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.workers.upsertProfile({ skill: "" } as any)).rejects.toThrow();
  });

  it("upsertProfile with valid data", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.workers.upsertProfile({
      skill: "Mason",
      experience: 5,
      dailyWage: "800",
      availability: "available",
    });
    expect(result).toEqual({ success: true });
  });
});

// ─── Suppliers Router Tests ──────────────────────────────────────────
describe("suppliers", () => {
  it("listAll returns all suppliers", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.suppliers.listAll();
    expect(Array.isArray(result)).toBe(true);
  });

  it("upsertProfile requires shopName", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.suppliers.upsertProfile({ shopName: "" } as any)).rejects.toThrow();
  });
});

// ─── Jobs Router Tests ───────────────────────────────────────────────
describe("jobs", () => {
  it("listPosted returns user posted jobs", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.jobs.listPosted();
    expect(Array.isArray(result)).toBe(true);
  });

  it("listOpen returns open jobs", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.jobs.listOpen();
    expect(Array.isArray(result)).toBe(true);
  });

  it("create requires title", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.jobs.create({ projectId: 1, title: "", skillRequired: "Mason", wage: "800" } as any)).rejects.toThrow();
  });

  it("create job with valid data", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.jobs.create({
      projectId: 1,
      title: "Need Mason",
      skillRequired: "Mason",
      wage: "800",
      description: "Need experienced mason",
    });
    expect(result).toBeDefined();
  });
});

// ─── Orders Router Tests ─────────────────────────────────────────────
describe("orders", () => {
  it("listMine returns user orders", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.orders.listMine();
    expect(Array.isArray(result)).toBe(true);
  });

  it("create order with valid data", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.orders.create({
      supplierId: 2,
      items: "Cement x 50 bags",
      totalAmount: "25000",
    });
    expect(result).toBeDefined();
  });
});

// ─── Cost Estimation Tests ───────────────────────────────────────────
describe("cost", () => {
  it("estimate returns cost breakdown", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.cost.estimate({
      area: 1500,
      floors: 2,
      quality: "standard",
    });
    expect(result).toBeDefined();
    expect(result.totalCost).toBeGreaterThan(0);
    expect(result.breakdown).toBeDefined();
    expect(typeof result.breakdown).toBe("object");
  });

  it("estimate with premium quality costs more", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const standard = await caller.cost.estimate({ area: 1000, floors: 1, quality: "standard" });
    const premium = await caller.cost.estimate({ area: 1000, floors: 1, quality: "premium" });
    expect(premium.totalCost).toBeGreaterThan(standard.totalCost);
  });

  it("estimate requires positive area", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.cost.estimate({ area: 0, floors: 1, quality: "standard" })).rejects.toThrow();
  });
});

// ─── Messages Router Tests ───────────────────────────────────────────
describe("messages", () => {
  it("partners returns conversation list", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.messages.partners();
    expect(Array.isArray(result)).toBe(true);
  });

  it("send requires content", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.messages.send({ receiverId: 2, content: "" })).rejects.toThrow();
  });

  it("send message with valid data", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.messages.send({ receiverId: 2, content: "Hello!" });
    expect(result).toBeDefined();
  });
});

// ─── Dashboard Router Tests ──────────────────────────────────────────
describe("dashboard", () => {
  it("stats returns dashboard data", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.dashboard.stats();
    expect(result).toBeDefined();
  });

  it("adminStats requires auth", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.dashboard.adminStats()).rejects.toThrow();
  });

  it("adminStats returns platform stats for admin", async () => {
    const ctx = createMockContext({ role: "admin" });
    const caller = appRouter.createCaller(ctx);
    const result = await caller.dashboard.adminStats();
    expect(result).toBeDefined();
    expect(typeof result.users).toBe("number");
  });
});

// ─── AI Design Router Tests ──────────────────────────────────────────
describe("aiDesign", () => {
  it("generate returns design data with image", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.aiDesign.generate({
      prompt: "Design a modern 3BHK house",
      designType: "layout",
    });
    expect(result).toBeDefined();
    expect(result.id).toBeDefined();
    expect(result.designData).toBeDefined();
  });

  it("list returns user designs", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.aiDesign.list();
    expect(Array.isArray(result)).toBe(true);
  });
});
