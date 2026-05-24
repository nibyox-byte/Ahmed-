import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, artisansTable, productsTable, reviewsTable } from "@workspace/db";

const router: IRouter = Router();

async function enrichArtisan(artisan: typeof artisansTable.$inferSelect) {
  const products = await db.select().from(productsTable).where(eq(productsTable.artisanId, artisan.id));
  const allReviews = await Promise.all(products.map(p =>
    db.select().from(reviewsTable).where(eq(reviewsTable.productId, p.id))
  ));
  const reviews = allReviews.flat();
  const rating = reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : null;

  return {
    id: artisan.id,
    name: artisan.name,
    specialty: artisan.specialty,
    bio: artisan.bio,
    avatar: artisan.avatar ?? null,
    coverImage: artisan.coverImage ?? null,
    location: artisan.location ?? null,
    yearsActive: artisan.yearsActive ?? null,
    productCount: products.length,
    rating: rating ? Math.round(rating * 10) / 10 : null,
    createdAt: artisan.createdAt.toISOString(),
  };
}

router.get("/artisans", async (_req, res): Promise<void> => {
  const artisans = await db.select().from(artisansTable);
  const enriched = await Promise.all(artisans.map(enrichArtisan));
  res.json(enriched);
});

router.get("/artisans/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [artisan] = await db.select().from(artisansTable).where(eq(artisansTable.id, id));
  if (!artisan) { res.status(404).json({ error: "Artisan not found" }); return; }

  res.json(await enrichArtisan(artisan));
});

router.post("/artisans", async (req, res): Promise<void> => {
  const { name, specialty, bio, avatar, coverImage, location, yearsActive } = req.body;
  if (!name || !specialty || !bio) {
    res.status(400).json({ error: "name, specialty, and bio are required" });
    return;
  }

  const [artisan] = await db.insert(artisansTable).values({
    name, specialty, bio,
    avatar: avatar ?? null,
    coverImage: coverImage ?? null,
    location: location ?? null,
    yearsActive: yearsActive ?? null,
  }).returning();

  res.status(201).json(await enrichArtisan(artisan));
});

router.patch("/artisans/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const updateData: Record<string, unknown> = {};
  const fields = ["name", "specialty", "bio", "avatar", "coverImage", "location", "yearsActive"];
  for (const f of fields) {
    if (req.body[f] !== undefined) updateData[f] = req.body[f];
  }

  if (Object.keys(updateData).length === 0) {
    res.status(400).json({ error: "No fields to update" });
    return;
  }

  const [artisan] = await db.update(artisansTable).set(updateData as any).where(eq(artisansTable.id, id)).returning();
  if (!artisan) { res.status(404).json({ error: "Artisan not found" }); return; }

  res.json(await enrichArtisan(artisan));
});

router.delete("/artisans/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [artisan] = await db.delete(artisansTable).where(eq(artisansTable.id, id)).returning();
  if (!artisan) { res.status(404).json({ error: "Artisan not found" }); return; }

  res.sendStatus(204);
});

export default router;
