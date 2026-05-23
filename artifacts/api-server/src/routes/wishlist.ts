import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, wishlistTable, productsTable } from "@workspace/db";

const router: IRouter = Router();

function getUserId(req: any): number {
  return (req as any).userId ?? 1;
}

router.get("/wishlist", async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const items = await db.select().from(wishlistTable).where(eq(wishlistTable.userId, userId));

  const enriched = await Promise.all(items.map(async item => {
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId));
    return {
      id: item.id,
      userId: item.userId,
      productId: item.productId,
      productName: product?.name ?? null,
      productImage: product?.images?.[0] ?? null,
      productPrice: product ? parseFloat(product.price as string) : null,
      createdAt: item.createdAt.toISOString(),
    };
  }));

  res.json(enriched);
});

router.post("/wishlist", async (req, res): Promise<void> => {
  const { productId } = req.body;
  if (!productId) { res.status(400).json({ error: "productId required" }); return; }

  const userId = getUserId(req);

  const [existing] = await db.select().from(wishlistTable).where(
    and(eq(wishlistTable.userId, userId), eq(wishlistTable.productId, productId))
  );
  if (existing) { res.status(400).json({ error: "Already in wishlist" }); return; }

  const [item] = await db.insert(wishlistTable).values({ userId, productId }).returning();
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, productId));

  res.status(201).json({
    id: item.id,
    userId: item.userId,
    productId: item.productId,
    productName: product?.name ?? null,
    productImage: product?.images?.[0] ?? null,
    productPrice: product ? parseFloat(product.price as string) : null,
    createdAt: item.createdAt.toISOString(),
  });
});

router.delete("/wishlist/:productId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.productId) ? req.params.productId[0] : req.params.productId;
  const productId = parseInt(raw, 10);
  if (isNaN(productId)) { res.status(400).json({ error: "Invalid productId" }); return; }

  const userId = getUserId(req);
  await db.delete(wishlistTable).where(
    and(eq(wishlistTable.userId, userId), eq(wishlistTable.productId, productId))
  );

  res.sendStatus(204);
});

export default router;
