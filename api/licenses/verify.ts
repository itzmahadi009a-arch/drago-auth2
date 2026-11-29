import { createHash } from "node:crypto";
import { z } from "zod";
import { getSql } from "../_lib/db";
import { json } from "../_lib/auth";

const schema = z.object({ licenseKey: z.string().min(10).max(100), deviceId: z.string().min(8).max(256) });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return json({ success: false, code: "INVALID_REQUEST", message: "Invalid verification request." }, 400);
  try {
    const sql = getSql();
    const hash = createHash("sha256").update(parsed.data.licenseKey).digest("hex");
    const deviceHash = createHash("sha256").update(parsed.data.deviceId).digest("hex");
    const rows = await sql`
      SELECT l.id, l.status, l.expires_at, l.max_devices
      FROM licenses l WHERE l.key_hash = ${hash} LIMIT 1
    `;
    if (!rows.length) return json({ success: false, code: "INVALID_LICENSE", message: "License not found." }, 404);
    const license = rows[0] as any;
    if (license.status === "BANNED" || license.status === "REVOKED") return json({ success: false, code: "LICENSE_DISABLED", message: "License is disabled." }, 403);
    if (license.expires_at && new Date(license.expires_at).getTime() < Date.now()) {
      await sql`UPDATE licenses SET status = 'EXPIRED' WHERE id = ${license.id}`;
      return json({ success: false, code: "LICENSE_EXPIRED", message: "License has expired." }, 403);
    }
    const device = await sql`SELECT id FROM devices WHERE license_id = ${license.id} AND device_hash = ${deviceHash} LIMIT 1`;
    if (!device.length) {
      const count = await sql`SELECT COUNT(*)::int AS total FROM devices WHERE license_id = ${license.id}`;
      if (Number((count[0] as any).total) >= Number(license.max_devices)) return json({ success: false, code: "DEVICE_LIMIT", message: "Device limit reached." }, 403);
      await sql`INSERT INTO devices (license_id, device_hash) VALUES (${license.id}, ${deviceHash})`;
    }
    await sql`UPDATE licenses SET status = 'ACTIVE' WHERE id = ${license.id} AND status = 'UNUSED'`;
    return json({ success: true, code: "LICENSE_VALID", status: "ACTIVE", expiresAt: license.expires_at });
  } catch {
    return json({ success: false, code: "SERVER_ERROR", message: "Verification service unavailable." }, 500);
  }
}