import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { getSql } from "../_lib/db";
import { json, readUser } from "../_lib/auth";

export async function POST(request: Request) {
  const auth = await readUser(request);
  if (!auth) return json({ success: false, message: "Unauthorized" }, 401);
  const schema = z.object({
    applicationId: z.string().uuid(),
    quantity: z.number().int().min(1).max(50).default(1),
    days: z.number().int().min(1).max(3650).nullable().optional(),
    maxDevices: z.number().int().min(1).max(20).default(1)
  });
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return json({ success: false, message: "Invalid license generation request." }, 400);
  const sql = getSql();
  const owned = await sql`SELECT id FROM applications WHERE id = ${parsed.data.applicationId} AND owner_id = ${auth.id} LIMIT 1`;
  if (!owned.length) return json({ success: false, message: "Application not found." }, 404);
  const keys: string[] = [];
  for (let i = 0; i < parsed.data.quantity; i++) {
    const raw = `DRAGO-${randomBytes(3).toString("hex").toUpperCase()}-${randomBytes(3).toString("hex").toUpperCase()}-${randomBytes(3).toString("hex").toUpperCase()}`;
    const hash = createHash("sha256").update(raw).digest("hex");
    const prefix = raw.slice(0, 10);
    const expiresAt = parsed.data.days ? new Date(Date.now() + parsed.data.days * 86400000).toISOString() : null;
    await sql`INSERT INTO licenses (application_id, key_hash, key_prefix, expires_at, max_devices) VALUES (${parsed.data.applicationId}, ${hash}, ${prefix}, ${expiresAt}, ${parsed.data.maxDevices})`;
    keys.push(raw);
  }
  return json({ success: true, keys, count: keys.length });
}