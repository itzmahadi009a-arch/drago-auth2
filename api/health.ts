import { getSql } from "./_lib/db";
import { json, methodNotAllowed } from "./_lib/auth";

export async function GET() {
  try {
    const sql = getSql();
    await sql`SELECT 1`;
    return json({ success: true, service: "DRAGO AUTH API", database: "connected", timestamp: new Date().toISOString() });
  } catch {
    return json({ success: false, service: "DRAGO AUTH API", database: "unavailable", message: "Check DATABASE_URL and database schema." }, 503);
  }
}
export async function POST() { return methodNotAllowed(); }