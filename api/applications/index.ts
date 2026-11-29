import { z } from "zod";
import { getSql } from "../_lib/db";
import { json, readUser } from "../_lib/auth";

export async function GET(request: Request) {
  const auth = await readUser(request);
  if (!auth) return json({ success: false, message: "Unauthorized" }, 401);
  const sql = getSql();
  const rows = await sql`SELECT id, name, description, version, status, created_at FROM applications WHERE owner_id = ${auth.id} ORDER BY created_at DESC`;
  return json({ success: true, applications: rows });
}

export async function POST(request: Request) {
  const auth = await readUser(request);
  if (!auth) return json({ success: false, message: "Unauthorized" }, 401);
  const schema = z.object({ name: z.string().trim().min(2).max(80), description: z.string().max(500).optional(), version: z.string().max(30).optional() });
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return json({ success: false, message: "Invalid application details." }, 400);
  const sql = getSql();
  const rows = await sql`INSERT INTO applications (owner_id, name, description, version) VALUES (${auth.id}, ${parsed.data.name}, ${parsed.data.description || ""}, ${parsed.data.version || "1.0.0"}) RETURNING id, name, description, version, status, created_at`;
  return json({ success: true, application: rows[0] }, 201);
}