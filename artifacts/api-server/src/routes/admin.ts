import { Router, type IRouter } from "express";
import { db, ordersTable, bookingsTable, usersTable, productsTable, experiencesTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/admin/stats", async (_req, res): Promise<void> => {
  const orders = await db.select().from(ordersTable);
  const bookings = await db.select().from(bookingsTable);
  const users = await db.select().from(usersTable);
  const products = await db.select().from(productsTable);
  const experiences = await db.select().from(experiencesTable);

  const totalRevenue = orders.reduce((sum, o) => sum + parseFloat(o.total as string), 0);
  const bookingRevenue = bookings.reduce((sum, b) => sum + parseFloat(b.totalPrice as string), 0);
  const pendingOrders = orders.filter(o => o.status === "pending").length;
  const pendingBookings = bookings.filter(b => b.status === "pending").length;

  const recentOrders = orders.slice(-5).reverse().map(o => ({
    id: o.id, userId: o.userId, userName: null,
    items: (o.items as any[]) ?? [],
    total: parseFloat(o.total as string),
    status: o.status, paymentStatus: o.paymentStatus,
    paymentMethod: o.paymentMethod ?? null,
    shippingAddress: o.shippingAddress ?? null,
    trackingNumber: o.trackingNumber ?? null,
    estimatedDelivery: o.estimatedDelivery ?? null,
    notes: o.notes ?? null,
    couponCode: o.couponCode ?? null,
    discountAmount: o.discountAmount ? parseFloat(o.discountAmount as string) : null,
    createdAt: o.createdAt.toISOString(),
  }));

  const recentBookings = bookings.slice(-5).reverse().map(b => ({
    id: b.id, userId: b.userId, userName: null,
    experienceId: b.experienceId, experienceTitle: null, experienceImage: null,
    date: b.date.toISOString(),
    guests: b.guests, totalPrice: parseFloat(b.totalPrice as string),
    status: b.status, notes: b.notes ?? null,
    paymentStatus: b.paymentStatus, confirmationCode: b.confirmationCode ?? null,
    createdAt: b.createdAt.toISOString(),
  }));

  res.json({
    totalRevenue: Math.round((totalRevenue + bookingRevenue) * 100) / 100,
    totalOrders: orders.length,
    totalBookings: bookings.length,
    totalUsers: users.length,
    totalProducts: products.length,
    totalExperiences: experiences.length,
    pendingOrders,
    pendingBookings,
    recentOrders,
    recentBookings,
  });
});

router.get("/admin/revenue", async (_req, res): Promise<void> => {
  const orders = await db.select().from(ordersTable);
  const bookings = await db.select().from(bookingsTable);

  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const now = new Date();
  const data = [];

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const m = d.getMonth();
    const y = d.getFullYear();

    const monthOrders = orders.filter(o => {
      const cd = new Date(o.createdAt);
      return cd.getMonth() === m && cd.getFullYear() === y;
    });
    const monthBookings = bookings.filter(b => {
      const cd = new Date(b.createdAt);
      return cd.getMonth() === m && cd.getFullYear() === y;
    });

    const revenue = monthOrders.reduce((sum, o) => sum + parseFloat(o.total as string), 0) +
                    monthBookings.reduce((sum, b) => sum + parseFloat(b.totalPrice as string), 0);

    data.push({
      month: months[m],
      revenue: Math.round(revenue * 100) / 100,
      orders: monthOrders.length,
      bookings: monthBookings.length,
    });
  }

  res.json(data);
});

router.get("/admin/users", async (_req, res): Promise<void> => {
  const users = await db.select().from(usersTable);
  res.json(users.map(u => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    avatar: u.avatar ?? null,
    createdAt: u.createdAt.toISOString(),
  })));
});

export default router;
