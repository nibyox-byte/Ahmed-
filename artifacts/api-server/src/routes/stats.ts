import { Router, type IRouter } from "express";
import { db, ordersTable, bookingsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/stats/conservation", async (_req, res): Promise<void> => {
  const orders = await db.select().from(ordersTable);
  const bookings = await db.select().from(bookingsTable);

  const orderRevenue = orders
    .filter(o => o.status !== "cancelled")
    .reduce((sum, o) => sum + parseFloat(o.total as string), 0);

  const bookingRevenue = bookings
    .filter(b => b.status !== "cancelled")
    .reduce((sum, b) => sum + parseFloat(b.totalPrice as string), 0);

  const totalFundingRaised = Math.round((orderRevenue + bookingRevenue) * 100) / 100;

  const totalBookings = bookings.filter(b => b.status !== "cancelled").length;
  const totalOrders = orders.filter(o => o.status !== "cancelled").length;

  const familiesSupported = Math.max(100, Math.floor(totalFundingRaised / 120) + 100);
  const patrolsFinanced = Math.max(30, Math.floor(totalFundingRaised / 85) + 30);
  const habitatHectares = Math.round((Math.max(500, totalFundingRaised * 0.6 + 500)) * 10) / 10;

  res.json({
    totalFundingRaised,
    totalBookings,
    totalOrders,
    familiesSupported,
    patrolsFinanced,
    habitatHectares,
    lastUpdated: new Date().toISOString(),
  });
});

export default router;
