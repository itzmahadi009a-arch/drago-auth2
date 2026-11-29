import { z } from "zod";
import bcrypt from "bcryptjs";
import { getSql } from "../_lib/db";
import { issueToken, json } from "../_lib/auth";

const schema = z.object({ email: z.string().email(), password: z.string().min(1).max(128) });

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return json({ success: false, message: "Invalid email or password." }, 400);
    const { email, password } = parsed.data;
    const sql = getSql();
    const rows = await sql`SELECT id, email, password_hash, display_name, role, status FROM users WHERE email = ${email.toLowerCase()} LIMIT 1`;
    const user = rows[0] as any;
    if (!user || user.status !== "ACTIVE" || !(await bcrypt.compare(password, user.password_hash))) {
      return json({ success: false, message: "Invalid email or password." }, 401);
    }
    const token = await issueToken({ id: user.id, email: user.email, role: user.role });
    return json({ success: true, token, user: { id: user.id, email: user.email, displayName: user.display_name, role: user.role } });
  } catch {
    return json({ success: false, message: "Login service unavailable." }, 500);
  }
}