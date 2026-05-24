import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import productsRouter from "./products";
import experiencesRouter from "./experiences";
import bookingsRouter from "./bookings";
import cartRouter from "./cart";
import ordersRouter from "./orders";
import wishlistRouter from "./wishlist";
import artisansRouter from "./artisans";
import eventsRouter from "./events";
import reviewsRouter from "./reviews";
import notificationsRouter from "./notifications";
import deliveriesRouter from "./deliveries";
import adminRouter from "./admin";
import statsRouter from "./stats";
import uploadRouter from "./upload";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(productsRouter);
router.use(experiencesRouter);
router.use(bookingsRouter);
router.use(cartRouter);
router.use(ordersRouter);
router.use(wishlistRouter);
router.use(artisansRouter);
router.use(eventsRouter);
router.use(reviewsRouter);
router.use(notificationsRouter);
router.use(deliveriesRouter);
router.use(adminRouter);
router.use(statsRouter);
router.use(uploadRouter);

export default router;
