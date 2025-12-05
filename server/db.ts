import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, products, productPhotos, orders, orderItems, reviews, tracking } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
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

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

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

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ PRODUCTS ============
export async function getProducts(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(products).limit(limit).offset(offset);
}

export async function getProductById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createProduct(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(products).values(data);
}

export async function updateProduct(id: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(products).set(data).where(eq(products.id, id));
}

export async function deleteProduct(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(products).where(eq(products.id, id));
}

// ============ PRODUCT PHOTOS ============
export async function addProductPhoto(productId: number, url: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(productPhotos).values({ productId, url });
}

export async function deleteProductPhoto(photoId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(productPhotos).where(eq(productPhotos.id, photoId));
}

export async function getProductPhotos(productId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(productPhotos).where(eq(productPhotos.productId, productId));
}

// ============ ORDERS ============
export async function createOrder(userId: number, total: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(orders).values({ userId, total, status: "pending" });
}

export async function getOrderById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserOrders(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(orders).where(eq(orders.userId, userId));
}

export async function updateOrderStatus(orderId: number, status: "pending" | "processing" | "shipped" | "delivered" | "cancelled") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(orders).set({ status }).where(eq(orders.id, orderId));
}

// ============ ORDER ITEMS ============
export async function addOrderItem(orderId: number, productId: number, quantity: number, unitPrice: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(orderItems).values({ orderId, productId, quantity, unitPrice });
}

export async function getOrderItems(orderId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
}

// ============ REVIEWS ============
export async function createReview(productId: number, userId: number, rating: number, comment?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(reviews).values({ productId, userId, rating, comment, approved: false });
}

export async function getProductReviews(productId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(reviews).where(and(eq(reviews.productId, productId), eq(reviews.approved, true)));
}

export async function getPendingReviews() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(reviews).where(eq(reviews.approved, false));
}

export async function approveReview(reviewId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(reviews).set({ approved: true }).where(eq(reviews.id, reviewId));
}

export async function deleteReview(reviewId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(reviews).where(eq(reviews.id, reviewId));
}

// ============ TRACKING ============
export async function createTracking(orderId: number, status: "pending" | "processing" | "shipped" | "delivered" | "cancelled", trackingNumber?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(tracking).values({ orderId, currentStatus: status, trackingNumber });
}

export async function getOrderTracking(orderId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.select().from(tracking).where(eq(tracking.orderId, orderId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateTracking(orderId: number, status: "pending" | "processing" | "shipped" | "delivered" | "cancelled", trackingNumber?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(tracking).set({ currentStatus: status, trackingNumber }).where(eq(tracking.orderId, orderId));
}
