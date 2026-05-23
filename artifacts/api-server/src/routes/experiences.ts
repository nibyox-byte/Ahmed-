import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, experiencesTable, reviewsTable } from "@workspace/db";

const router: IRouter = Router();

async function enrichExperience(exp: typeof experiencesTable.$inferSelect) {
  const reviews = await db.select().from(reviewsTable).where(eq(reviewsTable.experienceId, exp.id));
  const rating = reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : null;

  return {
    id: exp.id,
    title: exp.title,
    description: exp.description,
    price: parseFloat(exp.price as string),
    duration: exp.duration,
    category: exp.category,
    images: exp.images ?? [],
    maxGuests: exp.maxGuests ?? null,
    location: exp.location ?? null,
    guideInfo: exp.guideInfo ?? null,
    included: exp.included ?? [],
    available: exp.available,
    rating: rating ? Math.round(rating * 10) / 10 : null,
    reviewCount: reviews.length > 0 ? reviews.length : null,
    createdAt: exp.createdAt.toISOString(),
  };
}

router.get("/experiences", async (req, res): Promise<void> => {
  const { category, search } = req.query as Record<string, string>;
  let exps = await db.select().from(experiencesTable);

  if (category) exps = exps.filter(e => e.category.toLowerCase() === category.toLowerCase());
  if (search) exps = exps.filter(e =>
    e.title.toLowerCase().includes(search.toLowerCase()) ||
    e.description.toLowerCase().includes(search.toLowerCase())
  );

  const enriched = await Promise.all(exps.map(enrichExperience));
  res.json(enriched);
});

router.get("/experiences/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [exp] = await db.select().from(experiencesTable).where(eq(experiencesTable.id, id));
  if (!exp) { res.status(404).json({ error: "Experience not found" }); return; }

  res.json(await enrichExperience(exp));
});

router.post("/experiences", async (req, res): Promise<void> => {
  const { title, description, price, duration, category, images, maxGuests, location, guideInfo, included, available } = req.body;
  if (!title || !description || price === undefined || !duration || !category) {
    res.status(400).json({ error: "Required fields missing" });
    return;
  }

  const [exp] = await db.insert(experiencesTable).values({
    title, description, price: price.toString(), duration, category,
    images: images ?? [],
    maxGuests: maxGuests ?? null,
    location: location ?? null,
    guideInfo: guideInfo ?? null,
    included: included ?? [],
    available: available !== undefined ? available : true,
  }).returning();

  res.status(201).json(await enrichExperience(exp));
});

router.patch("/experiences/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const updateData: Record<string, unknown> = {};
  const fields = ["title","description","duration","category","images","maxGuests","location","guideInfo","included","available"];
  for (const f of fields) {
    if (req.body[f] !== undefined) updateData[f === "maxGuests" ? "maxGuests" : f === "guideInfo" ? "guideInfo" : f] = req.body[f];
  }
  if (req.body.price !== undefined) updateData.price = req.body.price.toString();

  const [exp] = await db.update(experiencesTable).set(updateData as any).where(eq(experiencesTable.id, id)).returning();
  if (!exp) { res.status(404).json({ error: "Experience not found" }); return; }

  res.json(await enrichExperience(exp));
});

router.delete("/experiences/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [exp] = await db.delete(experiencesTable).where(eq(experiencesTable.id, id)).returning();
  if (!exp) { res.status(404).json({ error: "Experience not found" }); return; }

  res.sendStatus(204);
});

export default router;
