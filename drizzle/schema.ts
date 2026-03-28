import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, json } from "drizzle-orm/mysql-core";

// ─── Users ───────────────────────────────────────────────────────────
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "house_owner", "engineer", "worker", "supplier"]).default("user").notNull(),
  avatarUrl: text("avatarUrl"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Projects ────────────────────────────────────────────────────────
export const projects = mysqlTable("projects", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  status: mysqlEnum("status", ["planning", "in_progress", "on_hold", "completed", "cancelled"]).default("planning").notNull(),
  budget: decimal("budget", { precision: 12, scale: 2 }),
  landArea: decimal("landArea", { precision: 10, scale: 2 }),
  location: varchar("location", { length: 500 }),
  designData: json("designData"),
  imageUrl: text("imageUrl"),
  startDate: timestamp("startDate"),
  endDate: timestamp("endDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Project = typeof projects.$inferSelect;
export type InsertProject = typeof projects.$inferInsert;

// ─── Worker Profiles ─────────────────────────────────────────────────
export const workerProfiles = mysqlTable("worker_profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  skill: varchar("skill", { length: 100 }).notNull(),
  experience: int("experience").default(0),
  dailyWage: decimal("dailyWage", { precision: 10, scale: 2 }),
  availability: mysqlEnum("availability", ["available", "busy", "unavailable"]).default("available").notNull(),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  bio: text("bio"),
  location: varchar("location", { length: 500 }),
  completedJobs: int("completedJobs").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type WorkerProfile = typeof workerProfiles.$inferSelect;
export type InsertWorkerProfile = typeof workerProfiles.$inferInsert;

// ─── Jobs ────────────────────────────────────────────────────────────
export const jobs = mysqlTable("jobs", {
  id: int("id").autoincrement().primaryKey(),
  projectId: int("projectId").notNull(),
  postedBy: int("postedBy").notNull(),
  assignedTo: int("assignedTo"),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  skillRequired: varchar("skillRequired", { length: 100 }),
  wage: decimal("wage", { precision: 10, scale: 2 }),
  status: mysqlEnum("status", ["open", "assigned", "in_progress", "completed", "cancelled"]).default("open").notNull(),
  startDate: timestamp("startDate"),
  endDate: timestamp("endDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Job = typeof jobs.$inferSelect;
export type InsertJob = typeof jobs.$inferInsert;

// ─── Supplier Profiles ───────────────────────────────────────────────
export const supplierProfiles = mysqlTable("supplier_profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  shopName: varchar("shopName", { length: 255 }).notNull(),
  materials: json("materials"),
  priceList: json("priceList"),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  location: varchar("location", { length: 500 }),
  description: text("description"),
  completedOrders: int("completedOrders").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SupplierProfile = typeof supplierProfiles.$inferSelect;
export type InsertSupplierProfile = typeof supplierProfiles.$inferInsert;

// ─── Orders ──────────────────────────────────────────────────────────
export const orders = mysqlTable("orders", {
  id: int("id").autoincrement().primaryKey(),
  projectId: int("projectId"),
  orderedBy: int("orderedBy").notNull(),
  supplierId: int("supplierId").notNull(),
  items: json("items").notNull(),
  totalAmount: decimal("totalAmount", { precision: 12, scale: 2 }).notNull(),
  status: mysqlEnum("status", ["pending", "confirmed", "shipped", "delivered", "cancelled"]).default("pending").notNull(),
  notes: text("notes"),
  deliveryAddress: text("deliveryAddress"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

// ─── Messages ────────────────────────────────────────────────────────
export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  senderId: int("senderId").notNull(),
  receiverId: int("receiverId").notNull(),
  content: text("content").notNull(),
  isRead: int("isRead").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

// ─── Designs ─────────────────────────────────────────────────────────
export const designs = mysqlTable("designs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  projectId: int("projectId"),
  prompt: text("prompt"),
  designType: mysqlEnum("designType", ["layout", "elevation", "interior", "3d_model", "modular"]).default("layout").notNull(),
  imageUrl: text("imageUrl"),
  designData: json("designData"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Design = typeof designs.$inferSelect;
export type InsertDesign = typeof designs.$inferInsert;

// ─── Files ───────────────────────────────────────────────────────────
export const files = mysqlTable("files", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  projectId: int("projectId"),
  url: text("url").notNull(),
  fileKey: text("fileKey").notNull(),
  filename: varchar("filename", { length: 500 }),
  mimeType: varchar("mimeType", { length: 100 }),
  size: int("size"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type FileRecord = typeof files.$inferSelect;
export type InsertFile = typeof files.$inferInsert;

// ─── Cost Estimates ──────────────────────────────────────────────────
export const costEstimates = mysqlTable("cost_estimates", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  projectId: int("projectId"),
  area: decimal("area", { precision: 10, scale: 2 }).notNull(),
  floors: int("floors").default(1).notNull(),
  quality: mysqlEnum("quality", ["basic", "standard", "premium", "luxury"]).default("standard").notNull(),
  breakdown: json("breakdown").notNull(),
  totalCost: decimal("totalCost", { precision: 14, scale: 2 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CostEstimate = typeof costEstimates.$inferSelect;
export type InsertCostEstimate = typeof costEstimates.$inferInsert;

// ─── E-Sign Users ────────────────────────────────────────────────────
export const esignUsers = mysqlTable("esign_users", {
  id: int("id").autoincrement().primaryKey(),
  username: varchar("username", { length: 100 }).notNull(),
  password: varchar("password", { length: 255 }).notNull(),
  role: mysqlEnum("esign_role", ["admin", "staff"]).notNull(),
  displayName: varchar("displayName", { length: 255 }),
  department: varchar("department", { length: 255 }),
  isActive: int("isActive").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type ESignUser = typeof esignUsers.$inferSelect;
export type InsertESignUser = typeof esignUsers.$inferInsert;
