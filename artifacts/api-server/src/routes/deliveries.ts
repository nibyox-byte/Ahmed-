import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, deliveriesTable } from "@workspace/db";

const router: IRouter = Router();

function formatDelivery(d: typeof deliveriesTable.$inferSelect) {
  return {
    id: d.id,
    orderId: d.orderId,
    status: d.status,
    trackingNumber: d.trackingNumber,
    estimatedDelivery: d.estimatedDelivery ?? null,
    currentLocation: d.currentLocation ?? null,
    timeline: (d.timeline as any[]) ?? [],
    createdAt: d.createdAt.toISOString(),
  };
}

router.get("/deliveries/:orderId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.orderId) ? req.params.orderId[0] : req.params.orderId;
  const orderId = parseInt(raw, 10);
  if (isNaN(orderId)) { res.status(400).json({ error: "Invalid orderId" }); return; }

  const [delivery] = await db.select().from(deliveriesTable).where(eq(deliveriesTable.orderId, orderId));
  if (!delivery) { res.status(404).json({ error: "Delivery not found" }); return; }

  res.json(formatDelivery(delivery));
});

router.patch("/deliveries/:orderId/status", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.orderId) ? req.params.orderId[0] : req.params.orderId;
  const orderId = parseInt(raw, 10);
  if (isNaN(orderId)) { res.status(400).json({ error: "Invalid orderId" }); return; }

  const { status, currentLocation, description } = req.body;
  if (!status) { res.status(400).json({ error: "status is required" }); return; }

  const [existing] = await db.select().from(deliveriesTable).where(eq(deliveriesTable.orderId, orderId));
  if (!existing) { res.status(404).json({ error: "Delivery not found" }); return; }

  const newEvent = {
    status,
    timestamp: new Date().toISOString(),
    description: description ?? `Status updated to ${status}`,
    location: currentLocation ?? null,
  };

  const timeline = [...((existing.timeline as any[]) ?? []), newEvent];

  const [delivery] = await db.update(deliveriesTable)
    .set({ status, currentLocation: currentLocation ?? null, timeline })
    .where(eq(deliveriesTable.orderId, orderId))
    .returning();

  res.json(formatDelivery(delivery));
});

export default router;
