import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ============ PRODUCTS ============
  products: router({
    list: publicProcedure.query(async () => {
      return db.getProducts();
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const product = await db.getProductById(input.id);
        if (!product) return null;
        const photos = await db.getProductPhotos(input.id);
        const reviews = await db.getProductReviews(input.id);
        return { ...product, photos, reviews };
      }),
    
    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        price: z.number(),
        description: z.string().optional(),
        deliveryDays: z.number().optional(),
        shippingCost: z.number().optional(),
        warranty: z.string().optional(),
        stock: z.number(),
        category: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") throw new Error("Unauthorized");
        return db.createProduct(input);
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        data: z.any(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") throw new Error("Unauthorized");
        return db.updateProduct(input.id, input.data);
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") throw new Error("Unauthorized");
        return db.deleteProduct(input.id);
      }),

    addPhoto: protectedProcedure
      .input(z.object({ productId: z.number(), url: z.string() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") throw new Error("Unauthorized");
        return db.addProductPhoto(input.productId, input.url);
      }),

    deletePhoto: protectedProcedure
      .input(z.object({ photoId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") throw new Error("Unauthorized");
        return db.deleteProductPhoto(input.photoId);
      }),
  }),

  // ============ ORDERS ============
  orders: router({
    create: protectedProcedure
      .input(z.object({
        items: z.array(z.object({
          productId: z.number(),
          quantity: z.number(),
          unitPrice: z.number(),
        })),
        total: z.number(),
      }))
      .mutation(async ({ input, ctx }) => {
        const orderResult = await db.createOrder(ctx.user!.id, input.total);
        const orderId = (orderResult as any).insertId;
        for (const item of input.items) {
          await db.addOrderItem(orderId, item.productId, item.quantity, item.unitPrice);
        }
        await db.createTracking(orderId, "pending");
        return { orderId };
      }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input, ctx }) => {
        const order = await db.getOrderById(input.id);
        if (!order || order.userId !== ctx.user!.id) throw new Error("Unauthorized");
        const items = await db.getOrderItems(input.id);
        return { ...order, items };
      }),
    
    getUserOrders: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserOrders(ctx.user!.id);
    }),
  }),

  // ============ REVIEWS ============
  reviews: router({
    create: protectedProcedure
      .input(z.object({
        productId: z.number(),
        rating: z.number().min(1).max(5),
        comment: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        return db.createReview(input.productId, ctx.user!.id, input.rating, input.comment);
      }),
    
    getProductReviews: publicProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ input }) => {
        return db.getProductReviews(input.productId);
      }),
    
    getPending: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user?.role !== "admin") throw new Error("Unauthorized");
      return db.getPendingReviews();
    }),
    
    approve: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") throw new Error("Unauthorized");
        return db.approveReview(input.id);
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") throw new Error("Unauthorized");
        return db.deleteReview(input.id);
      }),
  }),

  // ============ TRACKING ============
  tracking: router({
    getOrderTracking: protectedProcedure
      .input(z.object({ orderId: z.number() }))
      .query(async ({ input, ctx }) => {
        const order = await db.getOrderById(input.orderId);
        if (!order || order.userId !== ctx.user!.id) throw new Error("Unauthorized");
        return db.getOrderTracking(input.orderId);
      }),
    
    updateStatus: protectedProcedure
      .input(z.object({
        orderId: z.number(),
        status: z.enum(["pending", "processing", "shipped", "delivered", "cancelled"]),
        trackingNumber: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") throw new Error("Unauthorized");
        await db.updateTracking(input.orderId, input.status, input.trackingNumber);
        await db.updateOrderStatus(input.orderId, input.status);
        return { success: true };
      }),
  }),

  // ============ SUPPORT ============
  support: router({
    getWhatsAppLink: publicProcedure.query(() => ({
      url: "https://wa.me/5517991293260",
      phone: "+55 17 99129-3260",
    })),
  }),
});

export type AppRouter = typeof appRouter;
