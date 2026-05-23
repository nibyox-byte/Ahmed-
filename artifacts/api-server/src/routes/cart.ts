import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, cartItemsTable, productsTable } from "@workspace/db";

const router: IRouter = Router();

function getSessionId(req: any): string {
  const auth = req.headers.authorization;
  if (auth) return "user_" + auth.replace("Bearer ", "").substring(0, 16);
  return req.headers["x-session-id"] as string || "anon_session";
}

async function buildCart(sessionId: string) {
  const items = await db.select().from(cartItemsTable).where(eq(cartItemsTable.sessionId, sessionId));

  const enriched = await Promise.all(items.map(async item => {
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId));
    return {
      id: item.id,
      productId: item.productId,
      productName: product?.name ?? "Unknown",
      productImage: product?.images?.[0] ?? "",
      price: parseFloat(product?.price as string ?? "0"),
      quantity: item.quantity,
      variant: item.variant ?? null,
    };
  }));

  const total = enriched.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const itemCount = enriched.reduce((sum, i) => sum + i.quantity, 0);

  return { items: enriched, total: Math.round(total * 100) / 100, itemCount };
}

router.get("/cart", async (req, res): Promise<void> => {
  const sessionId = getSessionId(req);
  res.json(await buildCart(sessionId));
});

router.delete("/cart", async (req, res): Promise<void> => {
  const sessionId = getSessionId(req);
  await db.delete(cartItemsTable).where(eq(cartItemsTable.sessionId, sessionId));
  res.json({ items: [], total: 0, itemCount: 0 });
});

router.post("/cart/items", async (req, res): Promise<void> => {
  const { productId, quantity, variant } = req.body;
  if (!productId || !quantity) {
    res.status(400).json({ error: "productId and quantity are required" });
    return;
  }

  const sessionId = getSessionId(req);
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, productId));
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }

  const [existing] = await db.select().from(cartItemsTable).where(
    and(eq(cartItemsTable.sessionId, sessionId), eq(cartItemsTable.productId, productId))
  );

  if (existing) {
    await db.update(cartItemsTable)
      .set({ quantity: existing.quantity + quantity })
      .where(eq(cartItemsTable.id, existing.id));
  } else {
    await db.insert(cartItemsTable).values({ sessionId, productId, quantity, variant: variant ?? null });
  }

  res.status(201).json(await buildCart(sessionId));
});

router.patch("/cart/items/:itemId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.itemId) ? req.params.itemId[0] : req.params.itemId;
  const itemId = parseInt(raw, 10);
  if (isNaN(itemId)) { res.status(400).json({ error: "Invalid itemId" }); return; }

  const { quantity } = req.body;
  if (!quantity || quantity < 1) {
    res.status(400).json({ error: "Valid quantity required" });
    return;
  }

  await db.update(cartItemsTable).set({ quantity }).where(eq(cartItemsTable.id, itemId));

  const sessionId = getSessionId(req);
  res.json(await buildCart(sessionId));
});

router.delete("/cart/items/:itemId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.itemId) ? req.params.itemId[0] : req.params.itemId;
  const itemId = parseInt(raw, 10);
  if (isNaN(itemId)) { res.status(400).json({ error: "Invalid itemId" }); return; }

  await db.delete(cartItemsTable).where(eq(cartItemsTable.id, itemId));

  const sessionId = getSessionId(req);
  res.json(await buildCart(sessionId));
});

export default router;
