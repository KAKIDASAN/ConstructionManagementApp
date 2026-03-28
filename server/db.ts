import { eq, and, or, desc, sql, like } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser, users,
  projects, InsertProject,
  workerProfiles, InsertWorkerProfile,
  jobs, InsertJob,
  supplierProfiles, InsertSupplierProfile,
  orders, InsertOrder,
  messages, InsertMessage,
  designs, InsertDesign,
  files, InsertFile,
  costEstimates, InsertCostEstimate,
  esignUsers, InsertESignUser,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ─── Users ───────────────────────────────────────────────────────────
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;

  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};

  const textFields = ["name", "email", "loginMethod", "phone", "avatarUrl"] as const;
  for (const field of textFields) {
    const value = user[field as keyof InsertUser];
    if (value === undefined) continue;
    (values as any)[field] = value ?? null;
    updateSet[field] = value ?? null;
  }

  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = 'admin';
    updateSet.role = 'admin';
  }

  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateUserRole(userId: number, role: string) {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set({ role: role as any }).where(eq(users.id, userId));
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(users).orderBy(desc(users.createdAt));
}

export async function getUsersByRole(role: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(users).where(eq(users.role, role as any)).orderBy(desc(users.createdAt));
}

// ─── Projects ────────────────────────────────────────────────────────
export async function createProject(data: InsertProject) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const result = await db.insert(projects).values(data);
  return { id: result[0].insertId };
}

export async function getProjectsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(projects).where(eq(projects.userId, userId)).orderBy(desc(projects.createdAt));
}

export async function getProjectById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
  return result[0];
}

export async function updateProject(id: number, data: Partial<InsertProject>) {
  const db = await getDb();
  if (!db) return;
  await db.update(projects).set(data).where(eq(projects.id, id));
}

export async function deleteProject(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(projects).where(eq(projects.id, id));
}

export async function getAllProjects() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(projects).orderBy(desc(projects.createdAt));
}

// ─── Worker Profiles ─────────────────────────────────────────────────
export async function upsertWorkerProfile(data: InsertWorkerProfile) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const existing = await db.select().from(workerProfiles).where(eq(workerProfiles.userId, data.userId)).limit(1);
  if (existing.length > 0) {
    await db.update(workerProfiles).set(data).where(eq(workerProfiles.userId, data.userId));
    return { id: existing[0].id };
  }
  const result = await db.insert(workerProfiles).values(data);
  return { id: result[0].insertId };
}

export async function getWorkerProfileByUserId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(workerProfiles).where(eq(workerProfiles.userId, userId)).limit(1);
  return result[0];
}

export async function getAllWorkerProfiles() {
  const db = await getDb();
  if (!db) return [];
  const profiles = await db.select().from(workerProfiles).orderBy(desc(workerProfiles.rating));
  const enriched = [];
  for (const p of profiles) {
    const user = await getUserById(p.userId);
    enriched.push({ ...p, userName: user?.name ?? "Unknown" });
  }
  return enriched;
}

export async function deleteWorkerProfile(userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(workerProfiles).where(eq(workerProfiles.userId, userId));
}

// ─── Jobs ────────────────────────────────────────────────────────────
export async function createJob(data: InsertJob) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const result = await db.insert(jobs).values(data);
  return { id: result[0].insertId };
}

export async function getJobsByProject(projectId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(jobs).where(eq(jobs.projectId, projectId)).orderBy(desc(jobs.createdAt));
}

export async function getOpenJobs() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(jobs).where(eq(jobs.status, "open")).orderBy(desc(jobs.createdAt));
}

export async function getJobsByWorker(workerId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(jobs).where(eq(jobs.assignedTo, workerId)).orderBy(desc(jobs.createdAt));
}

export async function getJobsByPoster(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(jobs).where(eq(jobs.postedBy, userId)).orderBy(desc(jobs.createdAt));
}

export async function updateJob(id: number, data: Partial<InsertJob>) {
  const db = await getDb();
  if (!db) return;
  await db.update(jobs).set(data).where(eq(jobs.id, id));
}

export async function deleteJob(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(jobs).where(eq(jobs.id, id));
}

// ─── Supplier Profiles ───────────────────────────────────────────────
export async function upsertSupplierProfile(data: InsertSupplierProfile) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const existing = await db.select().from(supplierProfiles).where(eq(supplierProfiles.userId, data.userId)).limit(1);
  if (existing.length > 0) {
    await db.update(supplierProfiles).set(data).where(eq(supplierProfiles.userId, data.userId));
    return { id: existing[0].id };
  }
  const result = await db.insert(supplierProfiles).values(data);
  return { id: result[0].insertId };
}

export async function getSupplierProfileByUserId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(supplierProfiles).where(eq(supplierProfiles.userId, userId)).limit(1);
  return result[0];
}

export async function getAllSupplierProfiles() {
  const db = await getDb();
  if (!db) return [];
  const profiles = await db.select().from(supplierProfiles).orderBy(desc(supplierProfiles.rating));
  const enriched = [];
  for (const p of profiles) {
    const user = await getUserById(p.userId);
    enriched.push({ ...p, userName: user?.name ?? "Unknown" });
  }
  return enriched;
}

export async function deleteSupplierProfile(userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(supplierProfiles).where(eq(supplierProfiles.userId, userId));
}

// ─── Orders ──────────────────────────────────────────────────────────
export async function createOrder(data: InsertOrder) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const result = await db.insert(orders).values(data);
  return { id: result[0].insertId };
}

export async function getOrdersByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orders).where(eq(orders.orderedBy, userId)).orderBy(desc(orders.createdAt));
}

export async function getOrdersBySupplier(supplierId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orders).where(eq(orders.supplierId, supplierId)).orderBy(desc(orders.createdAt));
}

export async function updateOrder(id: number, data: Partial<InsertOrder>) {
  const db = await getDb();
  if (!db) return;
  await db.update(orders).set(data).where(eq(orders.id, id));
}

export async function deleteOrder(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(orders).where(eq(orders.id, id));
}

// ─── Messages ────────────────────────────────────────────────────────
export async function createMessage(data: InsertMessage) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const result = await db.insert(messages).values(data);
  return { id: result[0].insertId };
}

export async function getConversation(userId1: number, userId2: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(messages)
    .where(or(
      and(eq(messages.senderId, userId1), eq(messages.receiverId, userId2)),
      and(eq(messages.senderId, userId2), eq(messages.receiverId, userId1))
    ))
    .orderBy(messages.createdAt);
}

export async function getConversationPartners(userId: number) {
  const db = await getDb();
  if (!db) return [];
  const sent = await db.select({ id: messages.receiverId }).from(messages).where(eq(messages.senderId, userId));
  const received = await db.select({ id: messages.senderId }).from(messages).where(eq(messages.receiverId, userId));
  const partnerIds = Array.from(new Set([...sent.map(s => s.id), ...received.map(r => r.id)]));
  const partners = [];
  for (const pid of partnerIds) {
    const user = await getUserById(pid);
    if (user) {
      const unread = await db.select({ count: sql<number>`count(*)` }).from(messages)
        .where(and(eq(messages.senderId, pid), eq(messages.receiverId, userId), eq(messages.isRead, 0)));
      partners.push({ ...user, unreadCount: unread[0]?.count ?? 0 });
    }
  }
  return partners;
}

export async function markMessagesRead(senderId: number, receiverId: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(messages).set({ isRead: 1 })
    .where(and(eq(messages.senderId, senderId), eq(messages.receiverId, receiverId)));
}

// ─── Designs ─────────────────────────────────────────────────────────
export async function createDesign(data: InsertDesign) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const result = await db.insert(designs).values(data);
  return { id: result[0].insertId };
}

export async function getDesignsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(designs).where(eq(designs.userId, userId)).orderBy(desc(designs.createdAt));
}

export async function deleteDesign(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(designs).where(eq(designs.id, id));
}

// ─── Files ───────────────────────────────────────────────────────────
export async function createFile(data: InsertFile) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const result = await db.insert(files).values(data);
  return { id: result[0].insertId };
}

export async function getFilesByProject(projectId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(files).where(eq(files.projectId, projectId)).orderBy(desc(files.createdAt));
}

export async function getFilesByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(files).where(eq(files.userId, userId)).orderBy(desc(files.createdAt));
}

export async function deleteFile(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(files).where(eq(files.id, id));
}

// ─── Cost Estimates ──────────────────────────────────────────────────
export async function createCostEstimate(data: InsertCostEstimate) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const result = await db.insert(costEstimates).values(data);
  return { id: result[0].insertId };
}

export async function getCostEstimatesByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(costEstimates).where(eq(costEstimates.userId, userId)).orderBy(desc(costEstimates.createdAt));
}

export async function deleteCostEstimate(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(costEstimates).where(eq(costEstimates.id, id));
}

// ─── Dashboard Stats ─────────────────────────────────────────────────
export async function getDashboardStats(userId: number, role: string) {
  const db = await getDb();
  if (!db) return { projects: 0, jobs: 0, orders: 0, messages: 0 };

  const [projectCount] = await db.select({ count: sql<number>`count(*)` }).from(projects).where(eq(projects.userId, userId));
  const [jobCount] = role === 'worker'
    ? await db.select({ count: sql<number>`count(*)` }).from(jobs).where(eq(jobs.assignedTo, userId))
    : await db.select({ count: sql<number>`count(*)` }).from(jobs).where(eq(jobs.postedBy, userId));
  const [orderCount] = role === 'supplier'
    ? await db.select({ count: sql<number>`count(*)` }).from(orders).where(eq(orders.supplierId, userId))
    : await db.select({ count: sql<number>`count(*)` }).from(orders).where(eq(orders.orderedBy, userId));
  const [msgCount] = await db.select({ count: sql<number>`count(*)` }).from(messages)
    .where(and(eq(messages.receiverId, userId), eq(messages.isRead, 0)));

  return {
    projects: projectCount?.count ?? 0,
    jobs: jobCount?.count ?? 0,
    orders: orderCount?.count ?? 0,
    messages: msgCount?.count ?? 0,
  };
}

export async function getAdminStats() {
  const db = await getDb();
  if (!db) return { users: 0, projects: 0, workers: 0, suppliers: 0, jobs: 0, orders: 0 };

  const [userCount] = await db.select({ count: sql<number>`count(*)` }).from(users);
  const [projectCount] = await db.select({ count: sql<number>`count(*)` }).from(projects);
  const [workerCount] = await db.select({ count: sql<number>`count(*)` }).from(workerProfiles);
  const [supplierCount] = await db.select({ count: sql<number>`count(*)` }).from(supplierProfiles);
  const [jobCount] = await db.select({ count: sql<number>`count(*)` }).from(jobs);
  const [orderCount] = await db.select({ count: sql<number>`count(*)` }).from(orders);

  return {
    users: userCount?.count ?? 0,
    projects: projectCount?.count ?? 0,
    workers: workerCount?.count ?? 0,
    suppliers: supplierCount?.count ?? 0,
    jobs: jobCount?.count ?? 0,
    orders: orderCount?.count ?? 0,
  };
}

// ─── E-Sign Users ────────────────────────────────────────────────────
export async function getESignUserByCredentials(username: string, password: string, role: "admin" | "staff") {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(esignUsers)
    .where(and(
      eq(esignUsers.username, username),
      eq(esignUsers.password, password),
      eq(esignUsers.role, role),
      eq(esignUsers.isActive, 1),
    ))
    .limit(1);
  return rows[0] ?? null;
}

export async function getAllESignUsers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(esignUsers).orderBy(desc(esignUsers.createdAt));
}

export async function getESignUsersByRole(role: "admin" | "staff") {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(esignUsers).where(eq(esignUsers.role, role));
}

export async function createESignUser(data: Omit<InsertESignUser, "id" | "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(esignUsers).values(data);
  return { id: Number(result[0].insertId) };
}

export async function updateESignUser(id: number, data: Partial<InsertESignUser>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(esignUsers).set(data).where(eq(esignUsers.id, id));
}

export async function deleteESignUser(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(esignUsers).where(eq(esignUsers.id, id));
}
