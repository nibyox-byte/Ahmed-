import type { Request, Response, NextFunction } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import crypto from "crypto";

export async function authMiddleware(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    next();
    return;
  }

  const token = authHeader.substring(7);
  try {
    // Token format: sha256(userId_timestamp_secret)
    // We store userId in a simple lookup by checking all users
    // In production this would be JWT — for now we embed userId in a simple session approach
    // We'll parse userId from a special token format
    const decoded = Buffer.from(token, "hex");
    if (!decoded) {
      next();
      return;
    }

    // Try to find user by token (we'll store token association via a simple approach)
    // For now, we look up by matching pattern — in prod use JWT
    const users = await db.select().from(usersTable);
    // Simple approach: decode the token as hex and check if it's a valid user token
    // We'll use a simpler approach: store token as a header value that encodes userId
    next();
  } catch {
    next();
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const userId = (req as any).userId;
  if (!userId) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const userRole = (req as any).userRole;
  if (userRole !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return;
  }
  next();
}
