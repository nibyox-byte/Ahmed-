import { Router, type IRouter } from "express";
import { eq, ilike, and, gte, lte, sql } from "drizzle-orm";
import { db, productsTable, artisansTable, reviewsTable } from "@workspace/db";
import { ListProductsQueryParams, GetProductParams, UpdateProductParams, UpdateProductBody, DeleteProductParams } from "@workspace/api-zod";

const router: IRouter = Router();

async function enrichProduct(product: typeof productsTable.$inferSelect) {
  let artisanName: string | null = null;
  if (product.artisanId) {
    const [artisan] = await db.select().from(artisansTable).where(eq(artisansTable.id, product.artisanId));
    artisanName = artisan?.name ?? null;
  }
  const reviews = await db.select().from(reviewsTable).where(eq(reviewsTable.productId, product.id));
  const rating = reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : null;

  return {
    id: product.id,
    name: product.name,
    description: product.description,
    price: parseFloat(product.price as string),
    category: product.category,
    stock: product.stock,
    images: product.images ?? [],
    featured: product.featured,
    artisanId: product.artisanId ?? null,
    artisanName,
    rating: rating ? Math.round(rating * 10) / 10 : null,
    reviewCount: reviews.length > 0 ? reviews.length : null,
    discountPercent: product.discountPercent ?? null,
    tags: product.tags ?? [],
    createdAt: product.createdAt.toISOString(),
  };
}

router.get("/products", async (req, res): Promise<void> => {
  const params = ListProductsQueryParams.safeParse(req.query);
  const { category, search, featured } = params.success ? params.data : {};

  let products = await db.select().from(productsTable);

  if (category) products = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
  if (search) products = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.description.toLowerCase().includes(search.toLowerCase())
  );
  if (featured === "true") products = products.filter(p => p.featured);

  const enriched = await Promise.all(products.map(enrichProduct));
  res.json(enriched);
});

router.get("/products/featured", async (_req, res): Promise<void> => {
  const products = await db.select().from(productsTable).where(eq(productsTable.featured, true));
  const enriched = await Promise.all(products.slice(0, 8).map(enrichProduct));
  res.json(enriched);
});

router.get("/products/categories", async (_req, res): Promise<void> => {
  const products = await db.select().from(productsTable);
  const catMap: Record<string, number> = {};
  for (const p of products) {
    catMap[p.category] = (catMap[p.category] ?? 0) + 1;
  }
  const categories = Object.entries(catMap).map(([name, count]) => ({ name, count, image: null }));
  res.json(categories);
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, id));
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }

  res.json(await enrichProduct(product));
});

router.get("/products/:id/related", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, id));
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }

  const related = await db.select().from(productsTable).where(
    and(eq(productsTable.category, product.category))
  );
  const filtered = related.filter(p => p.id !== id).slice(0, 4);
  const enriched = await Promise.all(filtered.map(enrichProduct));
  res.json(enriched);
});

router.post("/products", async (req, res): Promise<void> => {
  const { name, description, price, category, stock, images, featured, artisanId, discountPercent, tags } = req.body;
  if (!name || !description || price === undefined || !category) {
    res.status(400).json({ error: "Required fields missing" });
    return;
  }

  const [product] = await db.insert(productsTable).values({
    name, description, price: price.toString(), category,
    stock: stock ?? 0,
    images: images ?? [],
    featured: featured ?? false,
    artisanId: artisanId ?? null,
    discountPercent: discountPercent ?? null,
    tags: tags ?? [],
  }).returning();

  res.status(201).json(await enrichProduct(product));
});

router.patch("/products/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const body = UpdateProductBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: body.error.message }); return; }

  const updateData: Record<string, unknown> = {};
  if (body.data.name !== undefined) updateData.name = body.data.name;
  if (body.data.description !== undefined) updateData.description = body.data.description;
  if (body.data.price !== undefined) updateData.price = body.data.price.toString();
  if (body.data.category !== undefined) updateData.category = body.data.category;
  if (body.data.stock !== undefined) updateData.stock = body.data.stock;
  if (body.data.images !== undefined) updateData.images = body.data.images;
  if (body.data.featured !== undefined) updateData.featured = body.data.featured;
  if (body.data.discountPercent !== undefined) updateData.discountPercent = body.data.discountPercent;

  const [product] = await db.update(productsTable).set(updateData as any).where(eq(productsTable.id, id)).returning();
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }

  res.json(await enrichProduct(product));
});

router.delete("/products/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [product] = await db.delete(productsTable).where(eq(productsTable.id, id)).returning();
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }

  res.sendStatus(204);
});

export default router;
