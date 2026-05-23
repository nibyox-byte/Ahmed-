import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, reviewsTable, usersTable } from "@workspace/db";

const router: IRouter = Router();

async function enrichReview(r: typeof reviewsTable.$inferSelect) {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, r.userId));
  return {
    id: r.id,
    userId: r.userId,
    userName: user?.name ?? null,
    userAvatar: user?.avatar ?? null,
    productId: r.productId ?? null,
    experienceId: r.experienceId ?? null,
    rating: r.rating,
    comment: r.comment,
    createdAt: r.createdAt.toISOString(),
  };
}

router.get("/reviews", async (req, res): Promise<void> => {
  const { productId, experienceId } = req.query as Record<string, string>;
  let reviews = await db.select().from(reviewsTable);

  if (productId) {
    const pid = parseInt(productId, 10);
    reviews = reviews.filter(r => r.productId === pid);
  }
  if (experienceId) {
    const eid = parseInt(experienceId, 10);
    reviews = reviews.filter(r => r.experienceId === eid);
  }

  const enriched = await Promise.all(reviews.map(enrichReview));
  res.json(enriched);
});

router.post("/reviews", async (req, res): Promise<void> => {
  const { productId, experienceId, rating, comment } = req.body;
  if (!rating || !comment) {
    res.status(400).json({ error: "rating and comment are required" });
    return;
  }
  if (!productId && !experienceId) {
    res.status(400).json({ error: "Either productId or experienceId is required" });
    return;
  }

  const userId = (req as any).userId ?? 1;

  const [review] = await db.insert(reviewsTable).values({
    userId,
    productId: productId ?? null,
    experienceId: experienceId ?? null,
    rating,
    comment,
  }).returning();

  res.status(201).json(await enrichReview(review));
});

export default router;
