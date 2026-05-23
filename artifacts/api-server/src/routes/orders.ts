import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, ordersTable, cartItemsTable, productsTable, deliveriesTable, usersTable } from "@workspace/db";
import crypto from "crypto";

const router: IRouter = Router();

function getUserId(req: any): number | null {
  const auth = req.headers.authorization;
  if (!auth) return null;
  return (req as any).userId ?? null;
}

function getSessionId(req: any): string {
  const auth = req.headers.authorization;
  if (auth) return "user_" + auth.replace("Bearer ", "").substring(0, 16);
  return "anon_session";
}

async function enrichOrder(order: typeof ordersTable.$inferSelect) {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, order.userId));
  return {
    id: order.id,
    userId: order.userId,
    userName: user?.name ?? null,
    items: (order.items as any[]) ?? [],
    total: parseFloat(order.total as string),
    status: order.status,
    paymentStatus: order.paymentStatus,
    paymentMethod: order.paymentMethod ?? null,
    shippingAddress: order.shippingAddress ?? null,
    trackingNumber: order.trackingNumber ?? null,
    estimatedDelivery: order.estimatedDelivery ?? null,
    notes: order.notes ?? null,
    couponCode: order.couponCode ?? null,
    discountAmount: order.discountAmount ? parseFloat(order.discountAmount as string) : null,
    createdAt: order.createdAt.toISOString(),
  };
}

router.get("/orders", async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const userRole = (req as any).userRole;

  let orders;
  if (userRole === "admin") {
    orders = await db.select().from(ordersTable).orderBy(ordersTable.createdAt);
  } else if (userId) {
    orders = await db.select().from(ordersTable).where(eq(ordersTable.userId, userId));
  } else {
    orders = await db.select().from(ordersTable).orderBy(ordersTable.createdAt);
  }

  const enriched = await Promise.all(orders.map(enrichOrder));
  res.json(enriched);
});

router.post("/orders", async (req, res): Promise<void> => {
  const { paymentMethod, shippingAddress, couponCode, notes } = req.body;
  if (!paymentMethod || !shippingAddress) {
    res.status(400).json({ error: "paymentMethod and shippingAddress are required" });
    return;
  }

  const userId = getUserId(req) ?? 1;
  const sessionId = getSessionId(req);

  const cartItems = await db.select().from(cartItemsTable).where(eq(cartItemsTable.sessionId, sessionId));
  if (cartItems.length === 0) {
    res.status(400).json({ error: "Cart is empty" });
    return;
  }

  const orderItems = await Promise.all(cartItems.map(async item => {
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId));
    return {
      id: item.id,
      productId: item.productId,
      productName: product?.name ?? "Unknown",
      productImage: product?.images?.[0] ?? null,
      price: parseFloat(product?.price as string ?? "0"),
      quantity: item.quantity,
    };
  }));

  const total = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const [order] = await db.insert(ordersTable).values({
    userId,
    items: orderItems,
    total: total.toString(),
    status: "pending",
    paymentStatus: "pending",
    paymentMethod,
    shippingAddress,
    couponCode: couponCode ?? null,
    notes: notes ?? null,
  }).returning();

  // Create delivery record
  const trackingNumber = "GGD-" + crypto.randomBytes(4).toString("hex").toUpperCase();
  const estimatedDelivery = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

  await db.insert(deliveriesTable).values({
    orderId: order.id,
    status: "processing",
    trackingNumber,
    estimatedDelivery,
    timeline: [{
      status: "processing",
      timestamp: new Date().toISOString(),
      description: "Order received and being processed",
      location: "Ruhengeri, Rwanda",
    }],
  });

  // Clear cart
  await db.delete(cartItemsTable).where(eq(cartItemsTable.sessionId, sessionId));

  res.status(201).json(await enrichOrder(order));
});

router.get("/orders/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, id));
  if (!order) { res.status(404).json({ error: "Order not found" }); return; }

  res.json(await enrichOrder(order));
});

router.patch("/orders/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const updateData: Record<string, unknown> = {};
  if (req.body.status !== undefined) updateData.status = req.body.status;
  if (req.body.paymentStatus !== undefined) updateData.paymentStatus = req.body.paymentStatus;
  if (req.body.trackingNumber !== undefined) updateData.trackingNumber = req.body.trackingNumber;
  if (req.body.estimatedDelivery !== undefined) updateData.estimatedDelivery = req.body.estimatedDelivery;

  const [order] = await db.update(ordersTable).set(updateData as any).where(eq(ordersTable.id, id)).returning();
  if (!order) { res.status(404).json({ error: "Order not found" }); return; }

  res.json(await enrichOrder(order));
});

export default router;
