import { z } from "zod";
import bcrypt from "bcryptjs";
import { getSql } from "../_lib/db";
import { issueToken, json } from "../_lib/auth";

const schema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(10).max(128),
  displayName: z.string().trim().min(1).max(80)
});

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return json({ success: false, message: "Invalid input. Password must be at least 10 characters." }, 400);
    const { email, password, displayName } = parsed.data;
    const sql = getSql();
    const existing = await sql`SELECT id FROM users WHERE email = ${email.toLowerCase()} LIMIT 1`;
    if (existing.length) return json({ success: false, message: "An account with this email already exists." }, 409);
    const hash = await bcrypt.hash(password, 12);
    const rows = await sql`
      INSERT INTO users (email, password_hash, display_name)
      VALUES (${email.toLowerCase()}, ${hash}, ${displayName})
      RETURNING id, email, display_name, role
    `;
    const user = rows[0] as { id: string; email: string; role: string; display_name: string };
    const token = await issueToken({ id: user.id, email: user.email, role: user.role });
    return json({ success: true, token, user: { id: user.id, email: user.email, displayName: user.display_name, role: user.role } }, 201);
  } catch {
    return json({ success: false, message: "Registration failed. Check database setup." }, 500);
  }
}