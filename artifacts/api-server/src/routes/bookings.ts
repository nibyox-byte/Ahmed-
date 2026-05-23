import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, bookingsTable, experiencesTable, usersTable } from "@workspace/db";
import crypto from "crypto";

const router: IRouter = Router();

function getUserId(req: any): number | null {
  const auth = req.headers.authorization;
  if (!auth) return null;
  const token = auth.replace("Bearer ", "");
  const stored = (global as any).__tokenMap?.[token];
  return stored ?? null;
}

async function enrichBooking(b: typeof bookingsTable.$inferSelect) {
  const [exp] = await db.select().from(experiencesTable).where(eq(experiencesTable.id, b.experienceId));
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, b.userId));

  return {
    id: b.id,
    userId: b.userId,
    userName: user?.name ?? null,
    experienceId: b.experienceId,
    experienceTitle: exp?.title ?? null,
    experienceImage: exp?.images?.[0] ?? null,
    date: b.date.toISOString(),
    guests: b.guests,
    totalPrice: parseFloat(b.totalPrice as string),
    status: b.status,
    notes: b.notes ?? null,
    paymentStatus: b.paymentStatus,
    confirmationCode: b.confirmationCode ?? null,
    createdAt: b.createdAt.toISOString(),
  };
}

router.get("/bookings", async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const userRole = (req as any).userRole;

  let bookings;
  if (userId && userRole === "admin") {
    bookings = await db.select().from(bookingsTable).orderBy(bookingsTable.createdAt);
  } else if (userId) {
    bookings = await db.select().from(bookingsTable).where(eq(bookingsTable.userId, userId));
  } else {
    bookings = await db.select().from(bookingsTable).orderBy(bookingsTable.createdAt);
  }

  const enriched = await Promise.all(bookings.map(enrichBooking));
  res.json(enriched);
});

router.post("/bookings", async (req, res): Promise<void> => {
  const { experienceId, date, guests, notes, paymentMethod } = req.body;
  if (!experienceId || !date || !guests) {
    res.status(400).json({ error: "experienceId, date, and guests are required" });
    return;
  }

  const userId = getUserId(req) ?? 1;

  const [exp] = await db.select().from(experiencesTable).where(eq(experiencesTable.id, experienceId));
  if (!exp) { res.status(404).json({ error: "Experience not found" }); return; }

  const totalPrice = parseFloat(exp.price as string) * guests;
  const confirmationCode = "GG-" + crypto.randomBytes(4).toString("hex").toUpperCase();

  const [booking] = await db.insert(bookingsTable).values({
    userId,
    experienceId,
    date: new Date(date),
    guests,
    totalPrice: totalPrice.toString(),
    status: "pending",
    paymentStatus: "pending",
    notes: notes ?? null,
    paymentMethod: paymentMethod ?? null,
    confirmationCode,
  }).returning();

  res.status(201).json(await enrichBooking(booking));
});

router.get("/bookings/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, id));
  if (!booking) { res.status(404).json({ error: "Booking not found" }); return; }

  res.json(await enrichBooking(booking));
});

router.patch("/bookings/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const updateData: Record<string, unknown> = {};
  if (req.body.status !== undefined) updateData.status = req.body.status;
  if (req.body.paymentStatus !== undefined) updateData.paymentStatus = req.body.paymentStatus;
  if (req.body.notes !== undefined) updateData.notes = req.body.notes;

  const [booking] = await db.update(bookingsTable).set(updateData as any).where(eq(bookingsTable.id, id)).returning();
  if (!booking) { res.status(404).json({ error: "Booking not found" }); return; }

  res.json(await enrichBooking(booking));
});

router.delete("/bookings/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [booking] = await db.update(bookingsTable)
    .set({ status: "cancelled" })
    .where(eq(bookingsTable.id, id))
    .returning();

  if (!booking) { res.status(404).json({ error: "Booking not found" }); return; }

  res.json(await enrichBooking(booking));
});

export default router;
