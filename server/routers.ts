import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, adminProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import * as db from "./db";
import { invokeLLM } from "./_core/llm";
import { generateImage } from "./_core/imageGeneration";
import { storagePut } from "./storage";
import { nanoid } from "nanoid";

// ─── Auth Router ─────────────────────────────────────────────────────
const authRouter = router({
  me: publicProcedure.query(opts => opts.ctx.user),
  logout: publicProcedure.mutation(({ ctx }) => {
    const cookieOptions = getSessionCookieOptions(ctx.req);
    ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
    return { success: true } as const;
  }),
  setRole: protectedProcedure
    .input(z.object({ role: z.enum(["house_owner", "engineer", "worker", "supplier"]) }))
    .mutation(async ({ ctx, input }) => {
      await db.updateUserRole(ctx.user.id, input.role);
      return { success: true };
    }),
  getUser: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return db.getUserById(input.id);
    }),
});

// ─── Projects Router ─────────────────────────────────────────────────
const projectsRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    return db.getProjectsByUser(ctx.user.id);
  }),
  listAll: protectedProcedure.query(async () => {
    return db.getAllProjects();
  }),
  get: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return db.getProjectById(input.id);
    }),
  create: protectedProcedure
    .input(z.object({
      name: z.string().min(1),
      description: z.string().optional(),
      budget: z.string().optional(),
      landArea: z.string().optional(),
      location: z.string().optional(),
      designData: z.any().optional(),
      imageUrl: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      return db.createProject({ ...input, userId: ctx.user.id });
    }),
  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().optional(),
      description: z.string().optional(),
      status: z.enum(["planning", "in_progress", "on_hold", "completed", "cancelled"]).optional(),
      budget: z.string().optional(),
      landArea: z.string().optional(),
      location: z.string().optional(),
      designData: z.any().optional(),
      imageUrl: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      const project = await db.getProjectById(id);
      if (!project || (project.userId !== ctx.user.id && ctx.user.role !== 'admin')) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      await db.updateProject(id, data);
      return { success: true };
    }),
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const project = await db.getProjectById(input.id);
      if (!project || (project.userId !== ctx.user.id && ctx.user.role !== 'admin')) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      await db.deleteProject(input.id);
      return { success: true };
    }),
});

// ─── Workers Router ──────────────────────────────────────────────────
const workersRouter = router({
  listAll: publicProcedure.query(async () => {
    return db.getAllWorkerProfiles();
  }),
  myProfile: protectedProcedure.query(async ({ ctx }) => {
    return db.getWorkerProfileByUserId(ctx.user.id);
  }),
  upsertProfile: protectedProcedure
    .input(z.object({
      skill: z.string().min(1),
      experience: z.number().optional(),
      dailyWage: z.string().optional(),
      availability: z.enum(["available", "busy", "unavailable"]).optional(),
      bio: z.string().optional(),
      location: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      return db.upsertWorkerProfile({ ...input, userId: ctx.user.id });
    }),
  deleteProfile: protectedProcedure.mutation(async ({ ctx }) => {
    await db.deleteWorkerProfile(ctx.user.id);
    return { success: true };
  }),
});

// ─── Jobs Router ─────────────────────────────────────────────────────
const jobsRouter = router({
  listOpen: publicProcedure.query(async () => {
    return db.getOpenJobs();
  }),
  listByProject: protectedProcedure
    .input(z.object({ projectId: z.number() }))
    .query(async ({ input }) => {
      return db.getJobsByProject(input.projectId);
    }),
  listMyJobs: protectedProcedure.query(async ({ ctx }) => {
    return db.getJobsByWorker(ctx.user.id);
  }),
  listPosted: protectedProcedure.query(async ({ ctx }) => {
    return db.getJobsByPoster(ctx.user.id);
  }),
  create: protectedProcedure
    .input(z.object({
      projectId: z.number(),
      title: z.string().min(1),
      description: z.string().optional(),
      skillRequired: z.string().optional(),
      wage: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      return db.createJob({ ...input, postedBy: ctx.user.id });
    }),
  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      title: z.string().optional(),
      description: z.string().optional(),
      status: z.enum(["open", "assigned", "in_progress", "completed", "cancelled"]).optional(),
      assignedTo: z.number().optional(),
      wage: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await db.updateJob(id, data);
      return { success: true };
    }),
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await db.deleteJob(input.id);
      return { success: true };
    }),
});

// ─── Suppliers Router ────────────────────────────────────────────────
const suppliersRouter = router({
  listAll: publicProcedure.query(async () => {
    return db.getAllSupplierProfiles();
  }),
  myProfile: protectedProcedure.query(async ({ ctx }) => {
    return db.getSupplierProfileByUserId(ctx.user.id);
  }),
  upsertProfile: protectedProcedure
    .input(z.object({
      shopName: z.string().min(1),
      materials: z.any().optional(),
      priceList: z.any().optional(),
      location: z.string().optional(),
      description: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      return db.upsertSupplierProfile({ ...input, userId: ctx.user.id });
    }),
  deleteProfile: protectedProcedure.mutation(async ({ ctx }) => {
    await db.deleteSupplierProfile(ctx.user.id);
    return { success: true };
  }),
});

// ─── Orders Router ───────────────────────────────────────────────────
const ordersRouter = router({
  listMine: protectedProcedure.query(async ({ ctx }) => {
    return db.getOrdersByUser(ctx.user.id);
  }),
  listAsSupplier: protectedProcedure.query(async ({ ctx }) => {
    const profile = await db.getSupplierProfileByUserId(ctx.user.id);
    if (!profile) return [];
    return db.getOrdersBySupplier(profile.id);
  }),
  create: protectedProcedure
    .input(z.object({
      projectId: z.number().optional(),
      supplierId: z.number(),
      items: z.any(),
      totalAmount: z.string(),
      notes: z.string().optional(),
      deliveryAddress: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      return db.createOrder({ ...input, orderedBy: ctx.user.id });
    }),
  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      status: z.enum(["pending", "confirmed", "shipped", "delivered", "cancelled"]).optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await db.updateOrder(id, data);
      return { success: true };
    }),
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await db.deleteOrder(input.id);
      return { success: true };
    }),
});

// ─── Messages Router ─────────────────────────────────────────────────
const messagesRouter = router({
  partners: protectedProcedure.query(async ({ ctx }) => {
    return db.getConversationPartners(ctx.user.id);
  }),
  conversation: protectedProcedure
    .input(z.object({ partnerId: z.number() }))
    .query(async ({ ctx, input }) => {
      await db.markMessagesRead(input.partnerId, ctx.user.id);
      return db.getConversation(ctx.user.id, input.partnerId);
    }),
  send: protectedProcedure
    .input(z.object({ receiverId: z.number(), content: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      return db.createMessage({ senderId: ctx.user.id, receiverId: input.receiverId, content: input.content });
    }),
});

// ─── Cost Estimation Router ──────────────────────────────────────────
const costRouter = router({
  estimate: protectedProcedure
    .input(z.object({
      area: z.number().min(1),
      floors: z.number().min(1).max(10),
      quality: z.enum(["basic", "standard", "premium", "luxury"]),
      projectId: z.number().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const rates: Record<string, number> = { basic: 1400, standard: 1800, premium: 2400, luxury: 3200 };
      const baseRate = rates[input.quality];
      const totalArea = input.area * input.floors;
      const breakdown = {
        foundation: Math.round(totalArea * baseRate * 0.12),
        structure: Math.round(totalArea * baseRate * 0.28),
        roofing: Math.round(totalArea * baseRate * 0.10),
        electrical: Math.round(totalArea * baseRate * 0.08),
        plumbing: Math.round(totalArea * baseRate * 0.07),
        flooring: Math.round(totalArea * baseRate * 0.10),
        painting: Math.round(totalArea * baseRate * 0.06),
        doors_windows: Math.round(totalArea * baseRate * 0.08),
        kitchen: Math.round(totalArea * baseRate * 0.05),
        bathroom: Math.round(totalArea * baseRate * 0.04),
        miscellaneous: Math.round(totalArea * baseRate * 0.02),
      };
      const totalCost = Object.values(breakdown).reduce((a, b) => a + b, 0);

      await db.createCostEstimate({
        userId: ctx.user.id,
        projectId: input.projectId,
        area: String(input.area),
        floors: input.floors,
        quality: input.quality,
        breakdown,
        totalCost: String(totalCost),
      });

      return { breakdown, totalCost, area: input.area, floors: input.floors, quality: input.quality };
    }),
  history: protectedProcedure.query(async ({ ctx }) => {
    return db.getCostEstimatesByUser(ctx.user.id);
  }),
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await db.deleteCostEstimate(input.id);
      return { success: true };
    }),
});

// ─── AI Design Router ────────────────────────────────────────────────
const aiDesignRouter = router({
  generate: protectedProcedure
    .input(z.object({
      prompt: z.string().min(1),
      designType: z.enum(["layout", "elevation", "interior", "3d_model"]),
      projectId: z.number().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const systemPrompt = `You are an expert architectural designer. Generate a detailed description for a ${input.designType} design based on the user's requirements. Provide specific details about dimensions, materials, colors, and layout. Format as a structured JSON with fields: title, description, features (array), materials (array), estimatedCost, style.`;

      const llmResult = await invokeLLM({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: input.prompt },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "design_output",
            strict: true,
            schema: {
              type: "object",
              properties: {
                title: { type: "string" },
                description: { type: "string" },
                features: { type: "array", items: { type: "string" } },
                materials: { type: "array", items: { type: "string" } },
                estimatedCost: { type: "string" },
                style: { type: "string" },
              },
              required: ["title", "description", "features", "materials", "estimatedCost", "style"],
              additionalProperties: false,
            },
          },
        },
      });

      const designData = JSON.parse(llmResult.choices[0].message.content as string);

      let imageUrl: string | undefined;
      try {
        const imgResult = await generateImage({
          prompt: `Architectural ${input.designType} design: ${input.prompt}. Professional architectural rendering, clean lines, modern style.`,
        });
        imageUrl = imgResult.url;
      } catch (e) {
        console.warn("Image generation failed:", e);
      }

      const design = await db.createDesign({
        userId: ctx.user.id,
        projectId: input.projectId,
        prompt: input.prompt,
        designType: input.designType,
        imageUrl,
        designData,
      });

      return { id: design.id, designData, imageUrl };
    }),
  list: protectedProcedure.query(async ({ ctx }) => {
    return db.getDesignsByUser(ctx.user.id);
  }),
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await db.deleteDesign(input.id);
      return { success: true };
    }),
});

// ─── Files Router ────────────────────────────────────────────────────
const filesRouter = router({
  upload: protectedProcedure
    .input(z.object({
      filename: z.string(),
      mimeType: z.string(),
      base64: z.string(),
      projectId: z.number().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const buffer = Buffer.from(input.base64, "base64");
      const fileKey = `uploads/${ctx.user.id}/${nanoid()}-${input.filename}`;
      const { url } = await storagePut(fileKey, buffer, input.mimeType);

      const file = await db.createFile({
        userId: ctx.user.id,
        projectId: input.projectId,
        url,
        fileKey,
        filename: input.filename,
        mimeType: input.mimeType,
        size: buffer.length,
      });

      return { id: file.id, url, filename: input.filename };
    }),
  listByProject: protectedProcedure
    .input(z.object({ projectId: z.number() }))
    .query(async ({ input }) => {
      return db.getFilesByProject(input.projectId);
    }),
  listMine: protectedProcedure.query(async ({ ctx }) => {
    return db.getFilesByUser(ctx.user.id);
  }),
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await db.deleteFile(input.id);
      return { success: true };
    }),
});

// ─── Dashboard Router ────────────────────────────────────────────────
const dashboardRouter = router({
  stats: protectedProcedure.query(async ({ ctx }) => {
    return db.getDashboardStats(ctx.user.id, ctx.user.role);
  }),
  adminStats: adminProcedure.query(async () => {
    return db.getAdminStats();
  }),
  allUsers: adminProcedure.query(async () => {
    return db.getAllUsers();
  }),
});

// ─── E-Sign Router ──────────────────────────────────────────────────
const esignRouter = router({
  login: publicProcedure
    .input(z.object({
      username: z.string().min(1),
      password: z.string().min(1),
      role: z.enum(["admin", "staff"]),
    }))
    .mutation(async ({ input }) => {
      const user = await db.getESignUserByCredentials(input.username, input.password, input.role);
      if (!user) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid username or password" });
      }
      return {
        id: user.id,
        username: user.username,
        role: user.role,
        displayName: user.displayName,
        department: user.department,
      };
    }),
  listUsers: protectedProcedure.query(async () => {
    return db.getAllESignUsers();
  }),
  createUser: protectedProcedure
    .input(z.object({
      username: z.string().min(1),
      password: z.string().min(1),
      role: z.enum(["admin", "staff"]),
      displayName: z.string().optional(),
      department: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      return db.createESignUser(input);
    }),
  deleteUser: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await db.deleteESignUser(input.id);
      return { success: true };
    }),
});

// ─── App Router ──────────────────────────────────────────────────────
export const appRouter = router({
  system: systemRouter,
  auth: authRouter,
  projects: projectsRouter,
  workers: workersRouter,
  jobs: jobsRouter,
  suppliers: suppliersRouter,
  orders: ordersRouter,
  messages: messagesRouter,
  cost: costRouter,
  aiDesign: aiDesignRouter,
  files: filesRouter,
  dashboard: dashboardRouter,
  esign: esignRouter,
});

export type AppRouter = typeof appRouter;
