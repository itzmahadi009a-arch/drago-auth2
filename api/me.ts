import { getSql } from "./_lib/db";
import { json, readUser } from "./_lib/auth";

export async function GET(request: Request) {
  const auth = await readUser(request);
  if (!auth) return json({ success: false, message: "Unauthorized" }, 401);
  const sql = getSql();
  const rows = await sql`SELECT id, email, display_name, role, status, created_at FROM users WHERE id = ${auth.id} LIMIT 1`;
  if (!rows.length) return json({ success: false, message: "User not found" }, 404);
  const u = rows[0] as any;
  return json({ success: true, user: { id: u.id, email: u.email, displayName: u.display_name, role: u.role, status: u.status, createdAt: u.created_at } });
}