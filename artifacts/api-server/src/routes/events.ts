import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, eventsTable } from "@workspace/db";

const router: IRouter = Router();

function formatEvent(event: typeof eventsTable.$inferSelect) {
  return {
    id: event.id,
    title: event.title,
    description: event.description,
    date: event.date.toISOString(),
    endDate: event.endDate?.toISOString() ?? null,
    location: event.location,
    image: event.image ?? null,
    category: event.category ?? null,
    capacity: event.capacity ?? null,
    price: event.price ? parseFloat(event.price as string) : null,
    isFree: event.isFree,
    createdAt: event.createdAt.toISOString(),
  };
}

router.get("/events", async (_req, res): Promise<void> => {
  const events = await db.select().from(eventsTable).orderBy(eventsTable.date);
  res.json(events.map(formatEvent));
});

router.get("/events/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [event] = await db.select().from(eventsTable).where(eq(eventsTable.id, id));
  if (!event) { res.status(404).json({ error: "Event not found" }); return; }

  res.json(formatEvent(event));
});

router.post("/events", async (req, res): Promise<void> => {
  const { title, description, date, endDate, location, image, category, capacity, price, isFree } = req.body;
  if (!title || !description || !date || !location) {
    res.status(400).json({ error: "title, description, date, and location are required" });
    return;
  }

  const [event] = await db.insert(eventsTable).values({
    title, description,
    date: new Date(date),
    endDate: endDate ? new Date(endDate) : null,
    location,
    image: image ?? null,
    category: category ?? null,
    capacity: capacity ?? null,
    price: price !== undefined ? price.toString() : null,
    isFree: isFree ?? false,
  }).returning();

  res.status(201).json(formatEvent(event));
});

router.patch("/events/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const updateData: Record<string, unknown> = {};
  const fields = ["title","description","location","image","category","capacity","isFree"];
  for (const f of fields) {
    if (req.body[f] !== undefined) updateData[f] = req.body[f];
  }
  if (req.body.date !== undefined) updateData.date = new Date(req.body.date);
  if (req.body.endDate !== undefined) updateData.endDate = req.body.endDate ? new Date(req.body.endDate) : null;
  if (req.body.price !== undefined) updateData.price = req.body.price?.toString() ?? null;

  const [event] = await db.update(eventsTable).set(updateData as any).where(eq(eventsTable.id, id)).returning();
  if (!event) { res.status(404).json({ error: "Event not found" }); return; }

  res.json(formatEvent(event));
});

router.delete("/events/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [event] = await db.delete(eventsTable).where(eq(eventsTable.id, id)).returning();
  if (!event) { res.status(404).json({ error: "Event not found" }); return; }

  res.sendStatus(204);
});

export default router;
