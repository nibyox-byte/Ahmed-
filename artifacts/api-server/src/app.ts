import express, { type Express, type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import crypto from "crypto";
import router from "./routes";
import { logger } from "./lib/logger";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Simple token auth middleware — attaches userId and userRole to req
app.use(async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.substring(7);
    try {
      // Token is sha256(userId_timestamp_secret) — we brute-check against all users
      // by regenerating tokens. In prod, use JWT. Here we use a simpler lookup approach.
      // We store a simple in-memory token->userId map populated at login/register
      const tokenMap = (global as any).__tokenMap ?? {};
      const userId = tokenMap[token];
      if (userId) {
        const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
        if (user) {
          (req as any).userId = user.id;
          (req as any).userRole = user.role;
        }
      }
    } catch {
      // ignore token errors
    }
  }
  next();
});

app.use("/api", router);

export default app;
